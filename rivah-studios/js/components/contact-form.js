/* components/contact-form.js: three enquiry forms (Brand Growth, Real Estate, Personal Branding).
   Each form builds a ready WhatsApp message to the number in core/config.js.
   Edit the FORMS list below to change titles, intro text or questions.
   Deep links: contact.html#brand-growth, #real-estate, #personal-branding */
(function () {
  "use strict";
  var C = window.RIVAH_CONFIG, box = document.getElementById("forms");
  if (!box) return;

  var INTRO = "Rivah Studios is a sales-driven creative agency working with founders and brands across India. We take on a limited number of partners each month. Engagements start at ₹80,000/month. Please fill this in thoughtfully.";
  var BUDGET = { n: "budget", l: "Are you comfortable with engagements starting at ₹80,000/month?", t: "select", r: 1, o: ["Yes, that works for us", "Yes, and we can invest more", "We would like to discuss first"] };
  var START = { n: "start", l: "When would you like to start?", t: "select", r: 1, o: ["Immediately", "Within 2 weeks", "Within a month", "Just exploring for now"] };
  var BASIC = [
    { n: "name", l: "Your full name", r: 1, a: "name" },
    { n: "phone", l: "WhatsApp number", t: "tel", r: 1, a: "tel" },
    { n: "email", l: "Email", t: "email", r: 1, a: "email" }
  ];

  var FORMS = [
    { id: "brand-growth", title: "Rivah Studios – Complete Brand Growth", fields: BASIC.concat([
      { n: "brand", l: "Brand / company name", r: 1, a: "organization" },
      { n: "role", l: "Your role in the business", ph: "Founder, co-founder, marketing head…" },
      { n: "link", l: "Website or Instagram link", ph: "https://" },
      { n: "industry", l: "Industry", r: 1, ph: "Fashion, food, interiors, healthcare…" },
      { n: "stage", l: "How long has the brand been running?", t: "select", r: 1, o: ["Launching soon", "Less than 1 year", "1–3 years", "3+ years"] },
      { n: "revenue", l: "Current monthly revenue", t: "select", o: ["Under ₹5 lakh", "₹5–20 lakh", "₹20 lakh – ₹1 crore", "Above ₹1 crore", "Prefer not to say"] },
      { n: "goal", l: "Main goal for the next 6 months", t: "select", r: 1, o: ["More sales and leads", "Stronger brand presence", "Launch a new product or brand", "Rebrand", "Scale to new cities"] },
      { n: "now", l: "What are you doing for marketing right now, and what is not working?", t: "textarea", r: 1, f: 1 },
      BUDGET, START
    ]) },
    { id: "real-estate", title: "Rivah Studios – Real Estate Sales", fields: BASIC.concat([
      { n: "company", l: "Developer / company name", r: 1, a: "organization" },
      { n: "role", l: "Your role", ph: "Director, sales head, marketing manager…" },
      { n: "project", l: "Project name and location", r: 1, ph: "Project name, area, city" },
      { n: "type", l: "Project type", t: "select", r: 1, o: ["Residential plots", "Apartments", "Villas / row houses", "Township", "Commercial", "Mixed use"] },
      { n: "phase", l: "Project stage", t: "select", r: 1, o: ["Pre-launch", "Just launched", "Under construction", "Ready possession"] },
      { n: "units", l: "Inventory left to sell", ph: "e.g. 120 plots, 40 flats" },
      { n: "price", l: "Price range per unit", ph: "e.g. ₹35–60 lakh" },
      { n: "now", l: "Where do your leads come from today, and what is the biggest challenge in closing sales?", t: "textarea", r: 1, f: 1 },
      BUDGET, START
    ]) },
    { id: "personal-branding", title: "Rivah Studios – Personal Branding", fields: BASIC.concat([
      { n: "work", l: "What do you do?", r: 1, ph: "Doctor, lawyer, founder, coach, architect…" },
      { n: "handle", l: "Instagram / LinkedIn link", ph: "https://" },
      { n: "followers", l: "Current audience size", t: "select", o: ["Just starting", "Under 5K", "5K–50K", "50K+"] },
      { n: "goal", l: "What should personal branding do for you?", t: "select", r: 1, o: ["Bring clients or leads to my business", "Build authority in my field", "Grow an audience", "Launch a course, book or product", "Speaking and media opportunities"] },
      { n: "camera", l: "How comfortable are you on camera?", t: "select", r: 1, o: ["Very comfortable", "Okay with some guidance", "Not yet, need help"] },
      { n: "time", l: "Time you can give for shoots each month", t: "select", r: 1, o: ["Half a day", "1 full day", "2+ days"] },
      { n: "known", l: "What do you want people to know you for, and who should notice you?", t: "textarea", r: 1, f: 1 },
      BUDGET, START
    ]) }
  ];

  function esc(x) { return String(x).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  function field(F, x) {
    var id = F.id + "-" + x.n, req = x.r ? " required" : "", star = x.r ? " <span aria-hidden=\"true\">*</span>" : "";
    var full = x.f || x.t === "select" && x.l.length > 46 ? " full" : "", ctl;
    if (x.t === "select") ctl = "<select id=\"" + id + "\" name=\"" + x.n + "\"" + req + "><option value=\"\">Select</option>" + x.o.map(function (o) { return "<option>" + esc(o) + "</option>"; }).join("") + "</select>";
    else if (x.t === "textarea") ctl = "<textarea id=\"" + id + "\" name=\"" + x.n + "\" rows=\"4\"" + req + "></textarea>";
    else ctl = "<input id=\"" + id + "\" name=\"" + x.n + "\" type=\"" + (x.t || "text") + "\"" + (x.a ? " autocomplete=\"" + x.a + "\"" : "") + (x.ph ? " placeholder=\"" + esc(x.ph) + "\"" : "") + req + ">";
    return "<div class=\"fld" + full + "\"><label for=\"" + id + "\">" + esc(x.l) + star + "</label>" + ctl + "</div>";
  }

  box.innerHTML = FORMS.map(function (F, i) {
    return "<form class=\"enq\" id=\"" + F.id + "\" role=\"tabpanel\" aria-labelledby=\"t-" + F.id + "\" novalidate" + (i ? " hidden" : "") + ">" +
      "<div class=\"full lead-h\"><h3>" + esc(F.title) + "</h3><p>" + esc(INTRO) + "</p></div>" +
      "<label class=\"hp\" aria-hidden=\"true\">Company site<input name=\"hpot\" tabindex=\"-1\" autocomplete=\"off\"></label>" +
      F.fields.map(function (x) { return field(F, x); }).join("") +
      "<div class=\"full\"><button class=\"btn\" type=\"submit\">Send on WhatsApp</button><span class=\"st\" role=\"status\" aria-live=\"polite\"></span></div>" +
      "<p class=\"full note\">Fields marked * are required. Sending opens WhatsApp with your answers ready, so you reach us directly.</p></form>";
  }).join("");

  /* tabs */
  var tabs = [].slice.call(document.querySelectorAll(".ftabs [role=tab]"));
  function show(id, focus) {
    tabs.forEach(function (t) {
      var on = t.getAttribute("aria-controls") === id;
      t.classList.toggle("on", on); t.setAttribute("aria-selected", on); t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute("aria-controls")).hidden = !on;
      if (on && focus) t.focus();
    });
  }
  tabs.forEach(function (t, i) {
    t.addEventListener("click", function () { show(t.getAttribute("aria-controls")); history.replaceState(null, "", "#" + t.getAttribute("aria-controls")); });
    t.addEventListener("keydown", function (e) {
      var k = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (k) { e.preventDefault(); var n = tabs[(i + k + tabs.length) % tabs.length]; show(n.getAttribute("aria-controls"), true); }
    });
  });
  function fromHash() {
    var h = location.hash.slice(1);
    if (FORMS.some(function (F) { return F.id === h; })) {
      show(h);
      var sec = document.getElementById("contact");
      if (sec) setTimeout(function () { sec.scrollIntoView({ behavior: "smooth" }); }, 300);
    }
  }
  fromHash(); window.addEventListener("hashchange", fromHash);

  /* submit */
  FORMS.forEach(function (F) {
    var f = document.getElementById(F.id), st = f.querySelector(".st");
    function say(t, good) { st.textContent = t; st.className = "st " + (good ? "ok" : "err"); }
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      if ((f.elements.hpot.value || "").trim()) return; /* honeypot */
      for (var i = 0; i < F.fields.length; i++) {
        var x = F.fields[i], el = f.elements[x.n], v = (el.value || "").trim();
        if (x.r && !v) { say("Please answer: " + x.l, false); el.focus(); return; }
        if (x.t === "email" && v && !/^\S+@\S+\.\S+$/.test(v)) { say("That email does not look right.", false); el.focus(); return; }
        if (x.t === "tel" && v && v.replace(/\D/g, "").length < 10) { say("Please enter a valid WhatsApp number.", false); el.focus(); return; }
      }
      var lines = ["*" + F.title + "*", ""];
      F.fields.forEach(function (x) {
        var v = (f.elements[x.n].value || "").trim();
        if (v) lines.push(x.t === "textarea" ? "\n" + x.l + "\n" + v : x.l + ": " + v);
      });
      var url = "https://wa.me/" + C.whatsapp + "?text=" + encodeURIComponent(lines.join("\n"));
      var w = window.open(url, "_blank", "noopener");
      if (!w) location.href = url;
      say("Opening WhatsApp… press send there to reach us.", true);
    });
  });
})();
