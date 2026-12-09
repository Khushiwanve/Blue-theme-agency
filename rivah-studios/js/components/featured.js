// /* components/featured.js: featured partner cards at the top of "Creators we grow". Content comes from data.js (featured).
//    "View case study" opens a full dialog; the Instagram button opens the partner's Instagram. */
// (function () {
//   "use strict";
//   var mount = RV.$("#featured"); if (!mount) return;
//   var D = window.RIVAH, list = D.featured, lim = +mount.dataset.limit || list.length;
//   var IG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".6" fill="currentColor"/></svg>';
//   var BG = ["linear-gradient(150deg,#2C7DA0,#013A63)", "linear-gradient(150deg,#61A5C2,#013A63)", "linear-gradient(150deg,#013A63,#2C7DA0)"];

//   mount.innerHTML = list.slice(0, lim).map(function (f, i) {
//     var stats = f.stats.slice(0, 3).map(function (s) { return "<div><b>" + s.v + "</b><span>" + s.l + "</span></div>"; }).join("");
//     var cardBackground = f.image
//   ? 'linear-gradient(rgba(1,42,74,.25),rgba(1,42,74,.45)),url("' + f.image + '") center/cover no-repeat'
//   : BG[i % 3];
//    return '<article class="fc"><div class="fh" style="background:' + cardBackground + '"><small>' + f.industry + "</small><h3>" + f.name + "</h3>" + (f.role ? "<em>" + f.role + "</em>" : "") + "</div>" +
//       '<div class="fb"><p>' + f.summary + '</p><div class="fs">' + stats + '</div><div class="fa"><button class="btn" type="button" data-i="' + i + '">View case study</button>' +
//       (f.instagram ? '<a class="fi" href="' + f.instagram + '" target="_blank" rel="noopener" aria-label="' + f.name + ' on Instagram">' + IG + "</a>" : "") + "</div></div></article>";
//   }).join("");

//   /* one shared dialog for the whole site */
//   var dlg = document.getElementById("fd");
//   if (!dlg) {
//     dlg = document.createElement("dialog");
//     dlg.id = "fd"; dlg.setAttribute("aria-labelledby", "fd-t");
//     dlg.innerHTML = '<button class="x" type="button" aria-label="Close">✕</button><div id="fd-b"></div>';
//     document.body.appendChild(dlg);
//     dlg.querySelector(".x").addEventListener("click", function () { dlg.close(); });
//     dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });
//     dlg.addEventListener("close", function () { document.documentElement.style.overflow = ""; });
//   }

//   function open(i) {
//     var f = list[i], h = '<span class="tag">' + f.industry + '</span><h2 id="fd-t">' + f.name + "</h2>";
//     if (f.role) h += "<p><b>" + f.role + "</b></p>";
//     if (f.summary !== f.approachIntro && f.summary !== f.challenge) h += "<p>" + f.summary + "</p>";
//     if (f.challenge) h += "<h4>" + (f.challengeTitle || "The challenge") + "</h4><p>" + f.challenge + "</p>";
//     if (f.approachIntro || f.approach.length) {
//       h += "<h4>" + (f.approachTitle || "Our approach") + "</h4>";
//       if (f.approachIntro) h += "<p>" + f.approachIntro + "</p>";
//       if (f.approach.length) h += "<ul>" + f.approach.map(function (a) { return "<li>" + a + "</li>"; }).join("") + "</ul>";
//     }
//     if (f.stats.length) {
//       h += "<h4>" + (f.statsTitle || "Highlights") + '</h4><div class="kp">' + f.stats.map(function (s) { return "<div><b>" + s.v + "</b><span>" + s.l + "</span></div>"; }).join("") + "</div>";
//     }
//     if (f.results && f.results.length) h += "<h4>" + (f.resultsTitle || "Results") + "</h4><ul>" + f.results.map(function (r) { return "<li>" + r + "</li>"; }).join("") + "</ul>";
//     if (f.note) h += "<p>" + f.note + "</p>";
//     if (f.instagram) h += '<p><a class="btn o" href="' + f.instagram + '" target="_blank" rel="noopener">View on Instagram</a></p>';
//     document.getElementById("fd-b").innerHTML = h;
//     if (dlg.showModal) dlg.showModal(); else dlg.setAttribute("open", "");
//     document.documentElement.style.overflow = "hidden";
//   }
//   mount.addEventListener("click", function (e) { var b = e.target.closest("button[data-i]"); if (b) open(+b.dataset.i); });
// })();

/* RIVAH STUDIOS — Featured Creator Cards */
(function () {
  "use strict";

  var mount = RV.$("#featured");
  if (!mount) return;

  var D = window.RIVAH;
  var list = D && Array.isArray(D.featured) ? D.featured : [];

  if (!list.length) {
    console.warn("Featured data not found.");
    return;
  }

  var lim = Number(mount.dataset.limit) || list.length;

  var IG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".6" fill="currentColor"/></svg>';

  var BG = [
    "linear-gradient(150deg,#2C7DA0,#013A63)",
    "linear-gradient(150deg,#61A5C2,#013A63)",
    "linear-gradient(150deg,#013A63,#2C7DA0)"
  ];

  function esc(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, function (c) {
      return {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
      }[c];
    });
  }

  function getImage(path) {
    if (typeof path !== "string" || !path.trim()) return "";

    path = path.trim();

    if (/^(https?:\/\/|data:|\/)/i.test(path)) {
      return path;
    }

    return "/" + path.replace(/^\.?\//, "");
  }

  function getStats(stats) {
    if (!Array.isArray(stats)) return [];

    return stats.slice(0, 3).map(function (s) {
      return '<div><b>' + esc(s.v) +
        '</b><span>' + esc(s.l) + '</span></div>';
    }).join("");
  }

  /* Render featured cards */
  mount.innerHTML = list.slice(0, lim).map(function (f, i) {
    var image = (f.image || "").trim().replace(/^\//, "");
    var cardClass = "fh" + (image ? " has-img" : "");


        var background = image
      ? "background:linear-gradient(rgba(1,42,74,.25),rgba(1,42,74,.45)),url('" +
        esc(image) +
        "') center/cover no-repeat !important;"
      : "background:" + BG[i % BG.length] + ";";

    console.log(
      "FEATURED IMAGE:",
      f.name,
      image || "No image - using gradient"
    );

       return (
      '<article class="fc">' +
        '<div class="' + cardClass + '" style="position:relative;overflow:hidden;">' +
          (image
            ? '<img src="' + esc(image) + '" alt="' + esc(f.name) + '" loading="lazy" decoding="async" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:0;">' +
              '<div style="position:absolute;inset:0;background:linear-gradient(rgba(1,42,74,.2),rgba(1,42,74,.65));z-index:1;"></div>'
            : '') +
          '<div style="position:relative;z-index:2;">' +
            '<small>' + esc(f.industry) + '</small>' +
            '<h3>' + esc(f.name) + '</h3>' +
            (f.role ? '<em>' + esc(f.role) + '</em>' : '') +
          '</div>' +
        '</div>' +


        '<div class="fb">' +
          '<p>' + esc(f.summary) + '</p>' +

          '<div class="fs">' +
            getStats(f.stats) +
          '</div>' +

          '<div class="fa">' +
            '<button class="btn" type="button" data-i="' + i + '">' +
              'View case study' +
            '</button>' +

            (f.instagram
              ? '<a class="fi" href="' + esc(f.instagram) +
                '" target="_blank" rel="noopener" aria-label="' +
                esc(f.name) + ' on Instagram">' + IG + '</a>'
              : '') +

          '</div>' +
        '</div>' +
      '</article>'
    );

  }).join("");


  /* Shared case study dialog */
  var dlg = document.getElementById("fd");

  if (!dlg) {
    dlg = document.createElement("dialog");
    dlg.id = "fd";
    dlg.setAttribute("aria-labelledby", "fd-t");

    dlg.innerHTML =
      '<button class="x" type="button" aria-label="Close">✕</button>' +
      '<div id="fd-b"></div>';

    document.body.appendChild(dlg);

    dlg.querySelector(".x").addEventListener("click", function () {
      dlg.close();
    });

    dlg.addEventListener("click", function (e) {
      if (e.target === dlg) dlg.close();
    });

    dlg.addEventListener("close", function () {
      document.documentElement.style.overflow = "";
    });
  }


  /* Open case study */
  function open(i) {

    var f = list[i];
    if (!f) return;

    var approach = Array.isArray(f.approach) ? f.approach : [];
    var stats = Array.isArray(f.stats) ? f.stats : [];
    var results = Array.isArray(f.results) ? f.results : [];

    var h =
      '<span class="tag">' + esc(f.industry) + '</span>' +
      '<h2 id="fd-t">' + esc(f.name) + '</h2>';

    if (f.role) {
      h += '<p><b>' + esc(f.role) + '</b></p>';
    }

    if (f.summary !== f.approachIntro &&
        f.summary !== f.challenge) {
      h += '<p>' + esc(f.summary) + '</p>';
    }

    if (f.challenge) {
      h += '<h4>' + esc(f.challengeTitle || "The challenge") +
        '</h4><p>' + esc(f.challenge) + '</p>';
    }

    if (f.approachIntro || approach.length) {
      h += '<h4>' + esc(f.approachTitle || "Our approach") + '</h4>';

      if (f.approachIntro) {
        h += '<p>' + esc(f.approachIntro) + '</p>';
      }

      if (approach.length) {
        h += '<ul>' + approach.map(function (a) {
          return '<li>' + esc(a) + '</li>';
        }).join("") + '</ul>';
      }
    }

    if (stats.length) {
      h += '<h4>' + esc(f.statsTitle || "Highlights") +
        '</h4><div class="kp">' +
        stats.map(function (s) {
          return '<div><b>' + esc(s.v) +
            '</b><span>' + esc(s.l) + '</span></div>';
        }).join("") +
        '</div>';
    }

    if (results.length) {
      h += '<h4>' + esc(f.resultsTitle || "Results") + '</h4><ul>' +
        results.map(function (r) {
          return '<li>' + esc(r) + '</li>';
        }).join("") +
        '</ul>';
    }

    if (f.note) {
      h += '<p>' + esc(f.note) + '</p>';
    }

    if (f.instagram) {
      h += '<p><a class="btn o" href="' + esc(f.instagram) +
        '" target="_blank" rel="noopener">View on Instagram</a></p>';
    }

    document.getElementById("fd-b").innerHTML = h;

    if (dlg.showModal) {
      dlg.showModal();
    } else {
      dlg.setAttribute("open", "");
    }

    document.documentElement.style.overflow = "hidden";
  }


  /* Card click event */
  mount.addEventListener("click", function (e) {

    var button = e.target.closest("button[data-i]");

    if (button && mount.contains(button)) {
      open(Number(button.dataset.i));
    }

  });

})();