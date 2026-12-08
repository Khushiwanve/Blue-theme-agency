/* components/whatsapp.js: points every [data-wa] button ("Book Free Call", etc.) at the number in core/config.js,
   and turns the floating WhatsApp icon into a chat popup with a close (×) button. Copy lives in core/config.js. */
(function () {
  "use strict";
  var C = window.RIVAH_CONFIG;

  function link(key) {
    var text = C.messages[key] || C.messages.chat;
    return "https://wa.me/" + C.whatsapp + "?text=" + encodeURIComponent(text);
  }

  RV.$$("[data-wa]").forEach(function (a) { a.href = link(a.getAttribute("data-wa")); });

  var fab = document.getElementById("wa");
  if (!fab) return;
  var P = C.popup;

  var icon = fab.querySelector("svg").outerHTML;
  var pop = document.createElement("div");
  pop.className = "wa-pop";
  pop.id = "wa-pop";
  pop.setAttribute("role", "dialog");
  pop.setAttribute("aria-label", "Chat on WhatsApp");
  pop.innerHTML =
    '<div class="wa-hd">' + icon +
      '<div><b></b><span></span></div>' +
      '<button type="button" class="wa-x" aria-label="Close chat">\u00d7</button>' +
    '</div>' +
    '<div class="wa-bd"><p class="wa-msg"></p>' +
      '<a class="wa-go" target="_blank" rel="noopener">' + icon + '<span></span></a></div>';
  pop.querySelector("b").textContent = P.title;
  pop.querySelector(".wa-hd span").textContent = P.sub;
  pop.querySelector(".wa-msg").textContent = P.msg;
  pop.querySelector(".wa-go span").textContent = P.cta;
  pop.querySelector(".wa-go").href = link("chat");
  document.body.appendChild(pop);

  var closeBtn = pop.querySelector(".wa-x");
  fab.setAttribute("aria-controls", "wa-pop");
  fab.setAttribute("aria-expanded", "false");

  function setOpen(open) {
    pop.classList.toggle("open", open);
    fab.setAttribute("aria-expanded", open ? "true" : "false");
    if (open) closeBtn.focus(); else if (pop.contains(document.activeElement)) fab.focus();
  }

  fab.addEventListener("click", function (e) { e.preventDefault(); setOpen(!pop.classList.contains("open")); });
  closeBtn.addEventListener("click", function () { setOpen(false); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && pop.classList.contains("open")) setOpen(false); });
  document.addEventListener("click", function (e) {
    if (pop.classList.contains("open") && !pop.contains(e.target) && !fab.contains(e.target)) setOpen(false);
  });
})();
