/* components/loader.js: logo reveal on the home page, shown once per visit.
   Shows the logo for at least 0.9 s, hides as soon as the page has loaded, and never waits longer than 1.6 s. */
(function () {
  "use strict";
  var ld = RV.$("#ld");
  if (!ld) return;
  var seen = false;
  try { seen = !!sessionStorage.getItem("rv-loaded"); sessionStorage.setItem("rv-loaded", "1"); } catch (e) {}
  if (seen) { ld.remove(); return; }
  RV.loaderActive = true;
  if (RV.reduce) { setTimeout(function () { ld.classList.add("x"); }, 0); return; }
  var t0 = Date.now(), done = false;
  function hide() { if (done) return; done = true; ld.classList.add("x"); }
  function ready() { setTimeout(hide, Math.max(0, 900 - (Date.now() - t0))); }
  if (document.readyState === "complete") ready(); else addEventListener("load", ready);
  setTimeout(hide, 1600);
})();
// /* components/loader.js: logo reveal on the home page, shown once per visit. */
// (function () {
//   "use strict";
//   var ld = RV.$("#ld");
//   if (!ld) return;
//   var seen = false;
//   try { seen = !!sessionStorage.getItem("rv-loaded"); sessionStorage.setItem("rv-loaded", "1"); } catch (e) {}
//   if (seen) { ld.remove(); return; }
//   RV.loaderActive = true;
//   setTimeout(function () { ld.classList.add("x"); }, RV.reduce ? 0 : 1900);
// })();
