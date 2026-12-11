/* river.js: WebGL setup for the river background. The shader itself lives in river-shader.js.
   Smoothness: the page height is eased (never jumps), the canvas keeps a fixed size, and the render
   resolution lowers itself automatically on a slow device and rises again when there is room. */
(function () {
  "use strict";
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var cv = document.getElementById("c");
  var gl = cv.getContext("webgl", { antialias: false, alpha: false, powerPreference: "high-performance" });
  if (!gl || !window.RIVER_FRAG) return; /* page still works on the plain cream background */

  /* NATIVE-SCROLL CANVAS: the canvas is no longer pinned to the screen. It sits inside the page (position:absolute)
     and scrolls together with the content, exactly like the text does. JS only moves it a little further down every
     frame to keep it under the screen, and draws the river for exactly that spot. So between two frames the river is
     glued to the content by the browser itself and can never lag behind or swim while you scroll. */
  var MARGIN = 96;                  /* extra px above and below the screen, hides the gap of one fast frame */
  var lvh = innerHeight, probe = document.createElement("div");
  probe.style.cssText = "position:fixed;top:0;left:0;width:0;height:100lvh;visibility:hidden;pointer-events:none";
  document.body.appendChild(probe);
  function measureLvh() { lvh = Math.max(probe.offsetHeight || 0, innerHeight); }
  measureLvh();
  cv.style.cssText += ";position:absolute;left:0;top:0;right:auto;bottom:auto;width:100%;will-change:transform";

  function compile(type, src) {
    var s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.error(gl.getShaderInfoLog(s)); return null; }
    return s;
  }
  var vs = compile(gl.VERTEX_SHADER, "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}");
  /* "lite" = phones, tablets and weak devices: fewer shader octaves, lower resolution, 30 fps cap.
     Desktops keep the full-quality shader exactly as before. */
  var lite = innerWidth < 900 || (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 4;
  var fs = compile(gl.FRAGMENT_SHADER, window.RIVER_FRAG)   /* full 5-octave water texture on EVERY device, same as laptop */;
  if (!vs || !fs) return;

  var prog = gl.createProgram();
  gl.attachShader(prog, vs); gl.attachShader(prog, fs);
  gl.linkProgram(prog); gl.useProgram(prog);

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  var loc = gl.getAttribLocation(prog, "a");
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

  var U = {};
  ["R", "dpr", "sy", "t", "H", "Wd", "N", "ms", "mv", "P"].forEach(function (n) { U[n] = gl.getUniformLocation(prog, n); });
  var M = window.RIVAH_MOUSE || { x: -999, y: -999, v: 0 };

  var q = 0.85, qMin = lite ? 0.5 : 0.45;   /* render scale, adjusts itself */
  var FLOW = 2;   /* water speed multiplier: 1 = old (almost still), 2 = calm flow, 3 = faster */
  var minDt = 0, lastDraw = 0, lastSY = -1, still = false, tStill = 0;
  var cur = { H: 0, N: 3 }, tgt = { H: 0, N: 3 }, first = true;
  /* P = length of one river bend in px. Same value the old code ended up with (page height / bends), but it is
     LOCKED: set once at load and only again when the screen WIDTH changes. Content growing, reels loading or the
     phone address bar hiding no longer move the river. */
  var per = 1000, lastW = 0;
  function lockPer() {
    per = Math.min(document.documentElement.scrollHeight / 3, 1.15 * lvh);
    lastW = document.documentElement.clientWidth || innerWidth;
  }

  function targets() {
    var H = document.documentElement.scrollHeight, vh = lvh;
    tgt.H = H; tgt.N = Math.max(3, H / (vh * 1.15));   /* number of bends, continuous so it never jumps */
    if (first) { cur.H = tgt.H; cur.N = tgt.N; first = false; }
  }
  function size() {
    var W = document.documentElement.clientWidth || innerWidth, vh = lvh + 2 * MARGIN;
    cv.style.height = vh + "px";
    var d = Math.min(devicePixelRatio || 1, W < 900 ? 2 : 1.5) * q;   /* phones are 2-3x dense screens: render sharper there so the river is not blurry (auto-lowers if the phone is slow) */
    var cw = Math.round(W * d), ch = Math.round(vh * d);
    if (cv.width !== cw || cv.height !== ch) { cv.width = cw; cv.height = ch; gl.viewport(0, 0, cw, ch); }
    gl.uniform2f(U.R, W, vh);
    gl.uniform1f(U.dpr, cw / W);
    gl.uniform1f(U.Wd, W);
  }

  var last = 0, acc = 0, frames = 0, good = 0, warm = 0;
  function adapt(dt) {
    if (dt > 250 || ++warm < 30) return;                /* ignore the first frames and tab switches */
    acc += dt; frames++;
    if (frames < 40) return;
    var avg = acc / frames; acc = 0; frames = 0;
    var slow = 24, fast = lite ? -1 : 17.5;   /* lite: only ever goes down, never back up */
    if (avg > slow && q > qMin) { q = Math.max(qMin, q - 0.1); good = 0; size(); }
    else if (avg > (lite ? 48 : 1e9) && q <= qMin) { still = true; }   /* even the lowest quality is too slow: freeze the water, redraw only on scroll */
    else if (avg < fast && q < 1) { if (++good >= 4) { q = Math.min(1, q + 0.05); good = 0; size(); } }
    else good = 0;
  }

  function draw(ms) {
    if (minDt && !still && lastDraw && scrollY === lastSY && ms - lastDraw < minDt - 3) { requestAnimationFrame(draw); return; }   /* 30 fps cap on lite, but never while scrolling */
    lastDraw = ms; lastSY = scrollY;
    var dt = last ? ms - last : 16; last = ms;
    if (reduce) { cur.H = tgt.H; cur.N = tgt.N; }
    else {
      cur.H += (tgt.H - cur.H) * 0.12; cur.N = tgt.N;
      if (Math.abs(tgt.H - cur.H) < 0.5) cur.H = tgt.H;
      if (Math.abs(tgt.N - cur.N) < 0.002) cur.N = tgt.N;
      adapt(dt);
    }
    M.v *= 0.975;
    gl.uniform1f(U.H, cur.H);
    gl.uniform1f(U.P, per);
    gl.uniform1f(U.N, cur.N);
    gl.uniform2f(U.ms, M.x, M.y + scrollY);
    gl.uniform1f(U.mv, M.v);
    var chH = lvh + 2 * MARGIN, docH = Math.max(tgt.H, chH);
    var top = Math.round(Math.max(0, Math.min(scrollY - MARGIN, docH - chH)));   /* page y of the canvas top edge */
    cv.style.transform = "translate3d(0," + top + "px,0)";
    gl.uniform1f(U.sy, top);
    if (!still) tStill = ms / 1000;
    gl.uniform1f(U.t, reduce ? 0 : (still ? tStill : ms / 1000) * FLOW);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    if (!reduce && !document.hidden && !still) requestAnimationFrame(draw);
  }

  function onResize() {
    var w = document.documentElement.clientWidth || innerWidth;
    if (w !== lastW) { lvh = innerHeight; }
    measureLvh(); size(); targets();
    if (w !== lastW) lockPer();
    if (reduce) draw(0);
  }
  document.addEventListener("visibilitychange", function () { if (!document.hidden && !reduce) { last = 0; requestAnimationFrame(draw); } });
  addEventListener("resize", onResize);
  addEventListener("load", function () { lockPer(); onResize(); });
  if (window.ResizeObserver) new ResizeObserver(targets).observe(document.body);   /* content grew or shrank: ease, do not jump */
  if (reduce) addEventListener("scroll", function () { draw(0); }, { passive: true });
  /* frozen (still) mode: the river is drawn again only while the page scrolls */
  var pend = false;
  addEventListener("scroll", function () {
    if (!still || reduce || pend) return;
    pend = true; requestAnimationFrame(function (t) { pend = false; draw(t); });
  }, { passive: true });
  size(); targets(); lockPer();
  if (reduce) draw(0); else requestAnimationFrame(draw);
})();
