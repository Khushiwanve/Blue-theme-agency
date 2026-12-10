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
// /* river-shader.js
//    Big S-shaped slow-flowing river shader (light teal water, sandy riverbed, soft caustics, wet banks)
//    Desktop + Tablet + Mobile
// */

// window.RIVER_FRAG = `#ifdef GL_FRAGMENT_PRECISION_HIGH
// precision highp float;
// #else
// precision mediump float;
// #endif

// uniform vec2 R,ms;
// uniform float dpr,sy,t,H,Wd,N,mv;

// float hash(vec2 p){
//     vec3 q=fract(vec3(p.xyx)*.1031);
//     q+=dot(q,q.yzx+33.33);
//     return fract((q.x+q.y)*q.z);
// }

// vec2 hash22(vec2 p){
//     return vec2(hash(p),hash(p+37.7));
// }

// float noise(vec2 p){
//     vec2 i=floor(p),f=fract(p);
//     f=f*f*(3.-2.*f);

//     return mix(
//         mix(hash(i),hash(i+vec2(1.,0.)),f.x),
//         mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),
//         f.y
//     );
// }

// float fbm(vec2 p,int o){
//     float v=0.,a=.5;

//     for(int i=0;i<5;i++){
//         if(i>=o)break;
//         v+=a*noise(p);
//         p=p*2.03+17.1;
//         a*=.5;
//     }

//     return v;
// }

// vec2 vor(vec2 p){
//     vec2 g=floor(p),f=fract(p);
//     float md=8.,id=0.;

//     for(int j=-1;j<=1;j++){
//         for(int i=-1;i<=1;i++){
//             vec2 o=vec2(float(i),float(j));
//             vec2 r=o+hash22(g+o)-f;
//             float d=dot(r,r);

//             if(d<md){
//                 md=d;
//                 id=hash(g+o);
//             }
//         }
//     }

//     return vec2(sqrt(md),id);
// }

// /* Smooth S-shaped river path: one clean sine sweep, plus a very gentle low-frequency drift */
// float cx(float y){
//     float u=y/H*N;
//     float A=Wd*(Wd<700. ? .26 : .27);

//     return Wd*.58
//         +A*sin(3.14159*1.3*u+.5)
//         +Wd*.02*sin(u*3.1+1.);
// }

// /* Responsive river width (bigger) */
// float hw(float y){
//     float u=y/H*N;

//     float b=Wd<480.
//         ? clamp(Wd*.17,84.,124.)
//         : Wd<700.
//         ? clamp(Wd*.15,90.,130.)
//         : clamp(Wd*.085,86.,128.);

//     /* slightly narrower at the bends */
//     float middle=1.0-
//         0.06*pow(abs(sin(3.14159*1.3*u+.5)),2.0);

//     /* gentle width breathing */
//     float elastic=
//         .94
//         +.07*sin(u*2.6+.5)
//         +.025*sin(u*6.0+2.);

//     return b*middle*elastic;
// }

// /* Slow, smooth water movement */
// float rip(vec2 w){
//     float a=fbm(
//         vec2(w.x*.05,(w.y-t*6.)*.02),
//         4
//     );

//     float b=fbm(
//         vec2(w.x*.09+5.,(w.y-t*10.)*.04),
//         3
//     );

//     return a*.8+b*.2;
// }

// void main(){

//     vec2 p=vec2(
//         gl_FragCoord.x/dpr,
//         R.y-gl_FragCoord.y/dpr+sy
//     );

//     float c=cx(p.y);
//     float h=hw(p.y);

//     float sl=(cx(p.y+3.)-cx(p.y-3.))/6.;
//     float off=(p.x-c)*inversesqrt(1.+sl*sl);

//     float wob=
//         (fbm(vec2(p.y*.015,sign(off)*3.+off*.01),3)-.5)*11.
//         +(fbm(p*.04,2)-.5)*2.5;

//     float sd=abs(off)-h+wob;

//     vec3 cream=vec3(.949,.969,.980);

//     /* bank: pearl base, faint aqua halo and a warm wet-sand band hugging the shore */
//     vec3 bank=cream*(.975+.05*noise(p*.7));
//     float sdp=max(sd,0.);
//     bank=mix(bank,vec3(.66,.82,.88),exp(-sdp/42.)*.12);
//     bank=mix(bank,vec3(.87,.84,.75),exp(-sdp/13.)*.42);
//     bank*=1.-.07*exp(-sdp/9.);
//     vec3 col=bank;

//     if(sd<2.){

//         float sw=min(sd,0.);

//         float dn=clamp(
//             -sw/h+(fbm(p*.02,3)-.5)*.35,
//             0.,
//             1.
//         );

//         vec2 w=vec2(off,p.y);
//         float r0=rip(w);

//         vec2 g=vec2(
//             rip(w+vec2(1.5,0.))-r0,
//             rip(w+vec2(0.,1.5))-r0
//         )/1.5;

//         vec3 n=normalize(vec3(-g*6.5,1.));

//         vec2 md=p-ms;
//         float dm=length(md);

//         n.xy+=md/(dm+.001)
//             *sin(dm*.4-t*3.)
//             *exp(-dm*.025)
//             *mv*.25;

//         n=normalize(n);

//         /* water body: light aqua at the shore to soft teal mid-stream */
//         vec3 shallow=vec3(.72,.86,.82);
//         vec3 mid=vec3(.38,.66,.71);
//         vec3 deep=vec3(.20,.48,.60);
//         vec3 wc=mix(
//             mix(shallow,mid,smoothstep(0.,.45,dn)),
//             deep,
//             smoothstep(.45,1.,dn)
//         );

//         /* riverbed: fine sandy pebbles seen through the shallows */
//         vec2 pv=vor((w+g*24.)*.11);
//         vec3 bed=mix(
//             vec3(.80,.77,.66)*(.88+.22*pv.y),
//             vec3(.60,.62,.56),
//             smoothstep(.15,.85,pv.x)*.55
//         );

//         float vis=1.-smoothstep(
//             .0,.9,dn+(r0-.5)*.25
//         );

//         col=mix(wc,mix(bed,wc,.30),vis*.9);

//         /* soft sunlight caustics over the bed */
//         vec2 cv=vor((w+g*20.+vec2(0.,-t*3.))*.045);
//         float ca=pow(max(0.,1.-cv.x*1.55),3.);
//         col+=vec3(.85,.98,1.)*ca*vis*.20;

//         /* gentle sky reflection */
//         vec3 Rf=reflect(vec3(0.,0.,-1.),n);

//         float cl=smoothstep(
//             .45,.75,
//             fbm(Rf.xy*3.+vec2(t*.02,0.)+p*.0008,3)
//         );

//         col=mix(
//             col,
//             mix(vec3(.74,.88,.95),vec3(.95,.98,1.),cl),
//             clamp(.10+(1.-n.z)*4.,0.,.34)
//         );

//         float sp=pow(
//             max(
//                 dot(
//                     n,
//                     normalize(
//                         normalize(vec3(-.45,-.35,.8))
//                         +vec3(0.,0.,1.)
//                     )
//                 ),
//                 0.
//             ),
//             90.
//         );

//         col+=vec3(.95,.99,1.)*sp*.2;

//         /* soft shoreline foam */
//         float fm=
//             (1.-smoothstep(0.,9.,-sw))
//             *(.35+.65*fbm(
//                 vec2(off*.12,(p.y-t*6.)*.06),
//                 3
//             ));

//         col=mix(
//             col,
//             vec3(.97,.98,.97),
//             clamp(fm*.95,0.,.6)
//         );

//         col*=mix(.93,1.,smoothstep(0.,18.,-sw));

//         /* antialiased shore line */
//         col=mix(bank,col,smoothstep(1.6,-1.6,sd));

//     }

//     col*=1.-.04*smoothstep(
//         .45,.7,
//         fbm(p*.0015+vec2(t*.01,0.),3)
//     );

//     float pr=clamp(sy/max(H-R.y,1.),0.,1.);

//     vec3 tn=mix(
//         vec3(.97,.99,1.03),
//         vec3(.99,.99,1.),
//         smoothstep(0.,.5,pr)
//     );

//     tn=mix(
//         tn,
//         vec3(.94,.97,1.06),
//         smoothstep(.6,1.,pr)
//     );

//     gl_FragColor=vec4(
//         col*mix(vec3(1.),tn,.06),
//         1.
//     );
// }`;
// /* river.js: WebGL setup for the river background. The shader itself lives in river-shader.js.
//    Smoothness: the page height is eased (never jumps), the canvas keeps a fixed size, and the render
//    resolution lowers itself automatically on a slow device and rises again when there is room. */
// (function () {
//   "use strict";
//   var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
//   var cv = document.getElementById("c");
//   var gl = cv.getContext("webgl", { antialias: false, alpha: false, powerPreference: "high-performance" });
//   if (!gl || !window.RIVER_FRAG) return; /* page still works on the plain cream background */

//   function compile(type, src) {
//     var s = gl.createShader(type);
//     gl.shaderSource(s, src);
//     gl.compileShader(s);
//     if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.error(gl.getShaderInfoLog(s)); return null; }
//     return s;
//   }
//   var vs = compile(gl.VERTEX_SHADER, "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}");
//   /* "lite" = phones, tablets and weak devices: fewer shader octaves, lower resolution, 30 fps cap.
//      Desktops keep the full-quality shader exactly as before. */
//   var lite = innerWidth < 900 || (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 4;
//   var fs = compile(gl.FRAGMENT_SHADER, (lite ? "#define OCT 2\n" : "") + window.RIVER_FRAG);
//   if (!vs || !fs) return;

//   var prog = gl.createProgram();
//   gl.attachShader(prog, vs); gl.attachShader(prog, fs);
//   gl.linkProgram(prog); gl.useProgram(prog);

//   gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
//   gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
//   var loc = gl.getAttribLocation(prog, "a");
//   gl.enableVertexAttribArray(loc);
//   gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

//   var U = {};
//   ["R", "dpr", "sy", "t", "H", "Wd", "N", "ms", "mv"].forEach(function (n) { U[n] = gl.getUniformLocation(prog, n); });
//   var M = window.RIVAH_MOUSE || { x: -999, y: -999, v: 0 };

//   var q = lite ? 0.55 : 0.85, qMin = lite ? 0.35 : 0.45;   /* render scale, adjusts itself */
//   var minDt = lite ? 33 : 0, lastDraw = 0, still = false, tStill = 0;
//   var cur = { H: 0, N: 3 }, tgt = { H: 0, N: 3 }, first = true;

//   function targets() {
//     var H = document.documentElement.scrollHeight, vh = cv.clientHeight || innerHeight;
//     tgt.H = H; tgt.N = Math.max(3, H / (vh * 1.15));   /* number of bends, continuous so it never jumps */
//     if (first) { cur.H = tgt.H; cur.N = tgt.N; first = false; }
//   }
//   function size() {
//     var W = cv.clientWidth || innerWidth, vh = cv.clientHeight || innerHeight;
//     var d = Math.min(devicePixelRatio || 1, lite ? 1 : 1.5) * q;
//     var cw = Math.round(W * d), ch = Math.round(vh * d);
//     if (cv.width !== cw || cv.height !== ch) { cv.width = cw; cv.height = ch; gl.viewport(0, 0, cw, ch); }
//     gl.uniform2f(U.R, W, vh);
//     gl.uniform1f(U.dpr, cw / W);
//     gl.uniform1f(U.Wd, W);
//   }

//   var last = 0, acc = 0, frames = 0, good = 0, warm = 0;
//   function adapt(dt) {
//     if (dt > 250 || ++warm < 30) return;                /* ignore the first frames and tab switches */
//     acc += dt; frames++;
//     if (frames < 40) return;
//     var avg = acc / frames; acc = 0; frames = 0;
//     var slow = lite ? 40 : 24, fast = lite ? -1 : 17.5;   /* lite: only ever goes down, never back up */
//     if (avg > slow && q > qMin) { q = Math.max(qMin, q - 0.1); good = 0; size(); }
//     else if (avg > (lite ? 48 : 1e9) && q <= qMin) { still = true; }   /* even the lowest quality is too slow: freeze the water, redraw only on scroll */
//     else if (avg < fast && q < 1) { if (++good >= 4) { q = Math.min(1, q + 0.05); good = 0; size(); } }
//     else good = 0;
//   }

//   function draw(ms) {
//     if (minDt && !still && lastDraw && ms - lastDraw < minDt - 3) { requestAnimationFrame(draw); return; }   /* 30 fps cap on lite */
//     lastDraw = ms;
//     var dt = last ? ms - last : 16; last = ms;
//     if (reduce) { cur.H = tgt.H; cur.N = tgt.N; }
//     else {
//       cur.H += (tgt.H - cur.H) * 0.12; cur.N += (tgt.N - cur.N) * 0.12;
//       if (Math.abs(tgt.H - cur.H) < 0.5) cur.H = tgt.H;
//       if (Math.abs(tgt.N - cur.N) < 0.002) cur.N = tgt.N;
//       adapt(dt);
//     }
//     M.v *= 0.975;
//     gl.uniform1f(U.H, cur.H);
//     gl.uniform1f(U.N, cur.N);
//     gl.uniform2f(U.ms, M.x, M.y + scrollY);
//     gl.uniform1f(U.mv, M.v);
//     gl.uniform1f(U.sy, scrollY);
//     if (!still) tStill = ms / 1000;
//     gl.uniform1f(U.t, reduce ? 0 : (still ? tStill : ms / 1000));
//     gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
//     if (!reduce && !document.hidden && !still) requestAnimationFrame(draw);
//   }

//   function onResize() { size(); targets(); if (reduce) draw(0); }
//   document.addEventListener("visibilitychange", function () { if (!document.hidden && !reduce) { last = 0; requestAnimationFrame(draw); } });
//   addEventListener("resize", onResize);
//   addEventListener("load", onResize);
//   if (window.ResizeObserver) new ResizeObserver(targets).observe(document.body);   /* content grew or shrank: ease, do not jump */
//   if (reduce) addEventListener("scroll", function () { draw(0); }, { passive: true });
//   /* frozen (still) mode: the river is drawn again only while the page scrolls */
//   var pend = false;
//   addEventListener("scroll", function () {
//     if (!still || reduce || pend) return;
//     pend = true; requestAnimationFrame(function (t) { pend = false; draw(t); });
//   }, { passive: true });
//   size(); targets();
//   if (reduce) draw(0); else requestAnimationFrame(draw);
// })();