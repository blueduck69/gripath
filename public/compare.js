/* Gripath · Role & Skill Comparison.
   Runs at build time (Astro calls GPC.pairPage) and in the browser
   (currency toggle, theme toggle, hub picker, dynamic pair routes). */
(function (root) {
  var RATE = 95;
  // Demo sponsor cards are off in the dev build. Set true only for layout previews.
  var SHOW_DEMO_SPONSORS = false;

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }
  function norm(s) { return String(s).toLowerCase().replace(/\s+/g, " ").trim(); }
  function inr(v) {
    return v >= 1e7 ? "₹" + +(v / 1e7).toFixed(2) + " Cr" : "₹" + Math.round(v / 1e5) + " lakh";
  }
  function fm(p, cur) {
    if (cur !== "INR") return p;
    return String(p).replace(/\$(\d+)K/g, function (_, k) { return inr(k * 1000 * RATE); });
  }
  function byId(D, id) {
    for (var i = 0; i < D.roadmaps.length; i++) if (D.roadmaps[i].id === id) return D.roadmaps[i];
    return null;
  }
  function num(n) { return Number(n).toLocaleString("en-US"); }
  function lowerFirst(s) { s = String(s); return s.charAt(0).toLowerCase() + s.slice(1); }
  function ic(n, c) { return GPIcons.icon(n, c); }

  function badge(jobs) {
    if (jobs == null || !isFinite(+jobs) || +jobs <= 0) return null;
    if (jobs >= 10000) return { cls: "hi", text: "High demand" };
    if (jobs >= 2000) return { cls: "mid", text: "Steady demand" };
    if (jobs > 0) return { cls: "lo", text: "Niche demand" };
    return null;
  }

  function model(A, B) {
    var sa = {}, sb = {}, shared = [], onlyA = [], onlyB = [];
    A.core = A.core || []; B.core = B.core || [];
    A.core.forEach(function (t) { sa[norm(t)] = t; });
    B.core.forEach(function (t) { sb[norm(t)] = t; });
    A.core.forEach(function (t) { if (sb[norm(t)]) shared.push(t); else onlyA.push(t); });
    B.core.forEach(function (t) { if (!sa[norm(t)]) onlyB.push(t); });
    var union = shared.length + onlyA.length + onlyB.length;
    return {
      shared: shared, onlyA: onlyA, onlyB: onlyB,
      pctA: A.core.length ? Math.round(shared.length / A.core.length * 100) : 0,
      pctB: B.core.length ? Math.round(shared.length / B.core.length * 100) : 0,
      pctUnion: union ? Math.round(shared.length / union * 100) : 0,
    };
  }

  function chips(list, cls) {
    if (!list.length) return '<span class="cmp-none">None</span>';
    return list.map(function (t) { return '<span class="cmp-tag' + (cls ? " " + cls : "") + '">' + esc(t) + "</span>"; }).join("");
  }

  function payNum(p) {
    var m = String(p || "").match(/\$(\d+)K/);
    return m ? +m[1] : 0;
  }
  function weeks(time) {
    var m = String(time || "").match(/(\d+(?:\.\d+)?)\s*(month|week)/i);
    if (!m) return 0;
    return /month/i.test(m[2]) ? +m[1] * 4.33 : +m[1];
  }

  function colHTML(D, rm, side, m, cur) {
    var s = rm.salary, h = rm.hiring, jobs = rm.jobs, b = badge(jobs);
    var pay = s
      ? '<b class="cmp-pay" data-p="' + esc(s.pay) + '">' + esc(fm(s.pay, cur)) + "</b><small>" + esc(s.label) + (s.bls ? " · " + (s.sourceUrl ? '<a class="cmp-srclink" href="' + esc(s.sourceUrl) + '" target="_blank" rel="noopener noreferrer">BLS 2025</a>' : "BLS 2025") : "") + "*</small>"
      : '<b class="cmp-na">No sourced data yet</b><small>salary data for this path</small>';
    var hir = "";
    if (h || s) {
      hir += (jobs != null && isFinite(+jobs) && +jobs > 0)
        ? '<div class="cmp-jobs"><b>' + num(jobs) + "</b> jobs available*" + (b ? ' <span class="cmp-badge ' + b.cls + '">' + b.text + "</span>" : "") + "</div>"
        : '<div class="cmp-jobs"><span class="cmp-na">No sourced job count yet</span><small>No live count for this path</small></div>';
      if (h && h.skills && h.skills.length) {
        hir += '<div class="cmp-ask">' + h.skills.slice(0, 5).map(function (x) {
          return '<span class="cmp-askchip">' + esc(x[0]) + (x[1] ? " " + esc(x[1]) : "") + "</span>";
        }).join("") + "</div><p class=\"cmp-src\">Top skills asked for in job postings</p>";
      }
    } else {
      hir = '<span class="cmp-na">No sourced hiring data yet</span><small>Gripath adds numbers only from real sources</small>';
    }
    return (
      '<article class="cmp-col">' +
        '<div class="cmp-colhead"><span class="chip">' + esc(rm.kind) + "</span>" + (rm.level ? '<span class="chip lvlchip lvl-' + esc(rm.level).toLowerCase() + '">' + esc(rm.level) + "</span>" : "") + "<h2><a href=\"/#" + esc(rm.id) + '">' + esc(rm.name) + "</a></h2><p class=\"cmp-desc\">" + esc(rm.desc) + "</p></div>" +
        '<dl class="cmp-stats">' +
          '<div class="cmp-stat"><dt>Median salary</dt><dd>' + pay + "</dd></div>" +
          '<div class="cmp-stat"><dt>Jobs &amp; demand</dt><dd>' + hir + "</dd></div>" +
          '<div class="cmp-stat cmp-stat2"><div><dt>Time to complete</dt><dd>' + (rm.time ? '<b class="cadence cmp-time">' + ic('cadence') + '<span>' + esc(rm.time) + '</span></b><small>estimated</small>' : '<b class="cmp-na">Not estimated</b><small>no time data yet</small>') + '</dd></div><div><dt>Total topics</dt><dd>' + (rm.total != null && isFinite(+rm.total) ? '<b>' + rm.total + '</b><small>to finish</small>' : '<b class="cmp-na">Not listed</b><small>no topic count yet</small>') + "</dd></div></div>" +
        "</dl>" +
        '<div class="cmp-fit"><h3>Who this path fits best</h3><ul>' + ((rm.fit || []).length ? rm.fit.map(function (f) { return "<li>" + esc(f) + "</li>"; }).join("") : '<li>Fit notes are not written for this path yet.</li>') + "</ul></div>" +
        '<a class="cmp-cta" href="/#' + esc(rm.id) + '">Start ' + esc(rm.name) + " roadmap" + ic('arrowRight') + "</a>" +
      "</article>"
    );
  }

  function faqList(A, B, m) {
    var out = [];
    // 1. pay
    var pa = A.salary ? payNum(A.salary.pay) : 0, pb = B.salary ? payNum(B.salary.pay) : 0;
    if (pa && pb) {
      if (pa === pb) out.push({
        q: "Which pays more: " + A.name + " or " + B.name + "?",
        a: "Both paths show the same US pay figure: " + A.salary.pay + " (" + A.salary.label + ") for " + A.name + " and " + B.salary.pay + " for " + B.name + ". Each roadmap page lists the source of its pay figure."
      });
      else {
        var hi = pa > pb ? A : B, lo = pa > pb ? B : A;
        out.push({
          q: "Which pays more: " + A.name + " or " + B.name + "?",
          a: hi.name + " shows the higher US pay figure: " + hi.salary.pay + " (" + hi.salary.label + ") vs " + lo.salary.pay + " for " + lo.name + ". Each roadmap page lists the source of its pay figure."
        });
      }
    } else {
      var have = pa ? A : pb ? B : null;
      out.push({
        q: "Which pays more: " + A.name + " or " + B.name + "?",
        a: have
          ? "Gripath does not track salary data for " + (have === A ? B : A).name + " yet. " + have.name + " shows " + have.salary.pay + " as " + have.salary.label + " (US pay; the roadmap page lists its source)."
          : "Gripath does not have salary data for " + A.name + " or " + B.name + " yet. Check each roadmap page for hiring data."
      });
    }
    // 2. time
    var wa = weeks(A.time), wb = weeks(B.time);
    var t2 = A.name + " is estimated at " + A.time + " with " + A.total + " topics. " + B.name + " is estimated at " + B.time + " with " + B.total + " topics. ";
    if (wa && wb) {
      if (Math.abs(wa - wb) <= 2) t2 += "Both take about the same time.";
      else t2 += (wa < wb ? A.name : B.name) + " is the shorter path by about " + Math.round(Math.abs(wa - wb) / 4.33) + " month" + (Math.round(Math.abs(wa - wb) / 4.33) === 1 ? "" : "s") + ".";
    }
    t2 += m.shared.length ? " They share " + m.shared.length + " core skill" + (m.shared.length === 1 ? "" : "s") + ", so some progress carries over." : " They share no exact core topics.";
    out.push({ q: "Which is easier to learn: " + A.name + " or " + B.name + "?", a: t2 });
    // 3. shared skills
    var q3 = "Do " + A.name + " and " + B.name + " share core skills?";
    var a3 = m.shared.length
      ? "Yes. They share " + m.shared.length + " core skill" + (m.shared.length === 1 ? "" : "s") + ": " + m.shared.join(", ") + ". " + A.name + " also lists " + m.onlyA.length + " unique core topic" + (m.onlyA.length === 1 ? "" : "s") + " and " + B.name + " lists " + m.onlyB.length + ". That overlap makes switching between the two easier."
      : "Not many. No exact core topic matches between " + A.name + " (" + A.core.length + " core topics) and " + B.name + " (" + B.core.length + " core topics). Switching means learning most skills from scratch.";
    out.push({ q: q3, a: a3 });
    // 4. which to start
    out.push({
      q: "Should I start with " + A.name + " or " + B.name + "?",
      a: "Start with " + A.name + " if " + (A.fit && A.fit[0] ? lowerFirst(A.fit[0]) : "it matches your interests") + ". Pick " + B.name + " if " + (B.fit && B.fit[0] ? lowerFirst(B.fit[0]) : "it matches your interests") + ". " +
        (m.shared.length ? "The paths share " + m.shared.length + " core skill" + (m.shared.length === 1 ? "" : "s") + ", so you can switch later without starting over." : "The paths have little overlap, so pick the one that matches your daily interests first.")
    });
    return out;
  }

  function adsHTML() {
    if (!SHOW_DEMO_SPONSORS) return "";
    var ads = [
      { inst: "Northstar Code Academy", course: "Full-Stack Web Bootcamp", meta: "16 weeks · Live online · Beginner friendly", cta: "View course" },
      { inst: "SkillBridge Institute", course: "Data & AI Career Track", meta: "24 weeks · Part-time · Project based", cta: "View course" },
      { inst: "CloudWorks Learning", course: "Cloud & DevOps Bootcamp", meta: "12 weeks · Self-paced · Mentor support", cta: "View course" }
    ];
    var h = '<section class="cmp-ads" aria-label="Sponsored demo ads"><div class="cmp-adshead"><span class="cmp-adbadge">Sponsored</span><span class="cmp-adnote">10 sponsor slots · 3 demo ads — layout preview only · contact the admin to book</span></div><div class="cmp-adgrid">';
    ads.forEach(function (a) {
      h += '<article class="cmp-ad"><span class="cmp-adlabel">Demo ad</span><b class="cmp-adinst">' + esc(a.inst) + '</b><span class="cmp-adcourse">' + esc(a.course) + '</span><span class="cmp-admeta">' + esc(a.meta) + '</span><span class="cmp-adcta">' + esc(a.cta) + ic('arrowRight') + '</span></article>';
    });
    return h + '</div></section>';
  }

  var PAIR_BACK = '<nav class="detailnav" aria-label="Page navigation"><a class="backlink" href="/tools/compare" data-back rel="prev">' + ic('arrowLeft') + '<span>Back</span></a><a class="homelink" href="/">Home</a></nav>';
  var PAIR_CRUMB = '<nav class="crumb" aria-label="Breadcrumb"><a href="/">Home</a>' + ic('chevronRight', 'ico ico-crumb') + '<a href="/#tools">Free tools</a>' + ic('chevronRight', 'ico ico-crumb') + '<a href="/tools/compare">Compare</a></nav>';
  var NF_CRUMB = '<nav class="crumb" aria-label="Breadcrumb"><a href="/">Home</a>' + ic('chevronRight', 'ico ico-crumb') + '<a href="/tools/compare">Compare</a></nav>';

  function pairPage(D, aId, bId, cur) {
    var A = byId(D, aId), B = byId(D, bId);
    if (!A || !B || A.id === B.id) return null;
    cur = cur === "INR" ? "INR" : "USD";
    var m = model(A, B);
    var h1 = A.name + " vs " + B.name + ": Salary, Jobs & Roadmap (" + D.year + ")";
    var desc = A.name + " vs " + B.name + " in " + D.year + ": compare median salary, open jobs, time to learn, topics and shared skills, and see who each path fits best.";
    var intro = "Compare " + A.name + " and " + B.name + " side by side: pay, demand, time to learn and the skills they share.";
    var lead = A.name + " and " + B.name + " share " + m.shared.length + " core skill" + (m.shared.length === 1 ? "" : "s") + ". " +
      (m.shared.length
        ? m.pctA + "% of " + A.name + " topics and " + m.pctB + "% of " + B.name + " topics overlap."
        : "They have little overlap, so expect to learn most skills from scratch.");
    var faq = faqList(A, B, m);
    var h = "";
    h += PAIR_BACK;
    h += PAIR_CRUMB;
    h += '<header class="cmp-head"><h1>' + esc(h1) + "</h1><p>" + esc(intro) + "</p></header>";
    h += '<div class="cmp-bar"><div class="cmp-cur" role="group" aria-label="Currency"><button type="button" data-cur="USD" class="' + (cur === "USD" ? "on" : "") + '">$ USD</button><button type="button" data-cur="INR" class="' + (cur === "INR" ? "on" : "") + '">₹ INR</button></div><span class="cmp-barnote">US pay from tracked job postings. INR converts at about ₹95 per $1.</span></div>';
    h += '<div class="cmp-grid">' + colHTML(D, A, "a", m, cur) + colHTML(D, B, "b", m, cur) + "</div>";
    h += adsHTML();
    h += '<section class="cmp-share"><h2>Shared vs. unique core skills</h2><p class="cmp-lead">' + esc(lead) + '</p><div class="cmp-overlap" aria-hidden="true"><i style="width:' + m.pctUnion + '%"></i></div><p class="cmp-src">' + m.pctUnion + "% of both paths' core topics are shared</p>";
    h += '<div class="cmp-sharegrid">';
    h += '<div class="cmp-skillbox shared"><h3>' + ic('check') + 'Shared core skills <span class="chip">' + m.shared.length + '</span></h3><div class="cmp-tags">' + chips(m.shared, "hit") + "</div></div>";
    h += '<div class="cmp-skillbox"><h3>Only in ' + esc(A.name) + ' <span class="chip">' + m.onlyA.length + '</span></h3><div class="cmp-tags">' + chips(m.onlyA) + "</div></div>";
    h += '<div class="cmp-skillbox"><h3>Only in ' + esc(B.name) + ' <span class="chip">' + m.onlyB.length + '</span></h3><div class="cmp-tags">' + chips(m.onlyB) + "</div></div>";
    h += "</div>";
    h += '<p class="cmp-note">Shared skills are core topics with the same name in both roadmaps. Interview practice topics appear in every roadmap and are left out of this overlap.</p></section>';
    h += '<section class="cmp-faq"><h2>Frequently asked questions</h2>' + faq.map(function (f) {
      return '<details class="cmp-q"><summary>' + esc(f.q) + "</summary><p>" + esc(f.a) + "</p></details>";
    }).join("") + "</section>";
    h += '<section class="cmp-end"><h2>Ready to pick a path?</h2><p>Track your progress for free. It saves on this device.</p><div class="cmp-ctarow"><a class="cmp-cta" href="/#' + esc(A.id) + '">Start ' + esc(A.name) + ' roadmap' + ic('arrowRight') + '</a><a class="cmp-cta alt" href="/#' + esc(B.id) + '">Start ' + esc(B.name) + ' roadmap' + ic('arrowRight') + '</a></div><p class="cmp-more"><a href="/tools/compare">Compare another pair' + ic('arrowRight') + '</a> · <a href="/#tools">See all free tools</a></p></section>';
    h += '<p class="cmp-footnote">*Job counts and most pay figures come from Gripath\'s tracked job postings (Scoutify, Nov 2026, and other 2026 sources listed on each roadmap). Pay is US pay from postings that state it. Figures marked BLS 2025 are median US annual pay from O*NET OnLine using BLS wage data, checked 1 Jan 2027. For Software Engineer roles the count covers frontend, backend and full stack together. See each roadmap for its full source.</p>';
    return { title: h1 + " · Gripath", desc: desc, h1: h1, html: h, faq: faq };
  }

  function parsePair(slug) {
    var m = String(slug || "").replace(/\/+$/, "").match(/^([a-z0-9-]+)-vs-([a-z0-9-]+)$/);
    return m ? [m[1], m[2]] : null;
  }

  root.GPC = { pairPage: pairPage, parsePair: parsePair, fm: fm, SHOW_DEMO_SPONSORS: SHOW_DEMO_SPONSORS };

  if (typeof document === "undefined") return;

  var D = null;
  var el = document.getElementById("cmpData");
  if (el) { try { D = JSON.parse(el.textContent); } catch (e) {} }
  var CUR = "USD";
  try { CUR = localStorage.getItem("gp-cur") === "INR" ? "INR" : "USD"; } catch (e) {}

  function themeFace(d) { return ic(d ? "sun" : "moon") + "<span>" + (d ? "Light" : "Dark") + "</span>"; }
  function themeLabel(d) { return "Switch to " + (d ? "light" : "dark") + " mode"; }
  function setTheme(t) {
    var d = t === "dark", r = document.documentElement, b = document.getElementById("tt");
    if (d) r.setAttribute("data-theme", "dark"); else r.removeAttribute("data-theme");
    if (b) {
      b.innerHTML = themeFace(d);
      b.setAttribute("aria-pressed", d ? "true" : "false");
      b.setAttribute("aria-label", themeLabel(d));
      b.setAttribute("title", themeLabel(d));
    }
    try { localStorage.setItem("gp-theme", d ? "dark" : "light"); } catch (e) {}
  }
  try { setTheme(localStorage.getItem("gp-theme") === "dark" ? "dark" : "light"); } catch (e) {}

  function applyCur() {
    var pays = document.querySelectorAll(".cmp-pay");
    for (var i = 0; i < pays.length; i++) pays[i].textContent = fm(pays[i].getAttribute("data-p"), CUR);
    var btns = document.querySelectorAll(".cmp-cur button");
    for (var j = 0; j < btns.length; j++) btns[j].classList.toggle("on", btns[j].getAttribute("data-cur") === CUR);
  }

  var adsBox = document.getElementById("cmpAds");
  if (adsBox) { var adH = adsHTML(); adsBox.innerHTML = adH; adsBox.hidden = !adH; }

  var headEl = document.querySelector("#cmpMain .top");
  var symEl = document.querySelector("#cmpMain > svg");
  var headHTML = (symEl ? symEl.outerHTML : "") + (headEl ? headEl.outerHTML : "");

  function renderDynamic(a, b) {
    var page = pairPage(D, a, b, CUR);
    var main = document.getElementById("cmpMain");
    if (!page) return false;
    main.innerHTML = headHTML + page.html;
    enhanceBack();
    document.title = page.title;
    var md = document.querySelector('meta[name="description"]');
    if (md) md.setAttribute("content", page.desc);
    var can = document.querySelector('link[rel="canonical"]');
    if (can) can.setAttribute("href", "https://gripath.freebuff.site/tools/compare/" + a + "-vs-" + b);
    return true;
  }

  function loadD(cb) {
    if (D) return cb();
    fetch("/compare-data.json").then(function (r) { return r.json(); }).then(function (j) { D = j; cb(); }).catch(function () { cb(); });
  }

  function enhanceBack() {
    var links = document.querySelectorAll("[data-back]");
    if (!links.length) return;
    function internal(ref) {
      try {
        var u = new URL(ref);
        if (u.origin === location.origin) return u.pathname + u.search + u.hash;
      } catch (e) {}
      return "";
    }
    function isCompare(p) { return p === "/tools/compare" || p.indexOf("/tools/compare/") === 0; }
    var cur = location.pathname + location.search + location.hash;
    var ref = internal(document.referrer || "");
    if (ref === cur) ref = "";
    var isPair = location.pathname !== "/tools/compare" && location.pathname !== "/tools/compare/" && location.pathname.indexOf("/tools/compare/") === 0;
    var stored = "";
    try { stored = sessionStorage.getItem("gp-cmp-origin") || ""; } catch (e) {}
    var from = "";
    if (isPair) {
      from = ref || "/tools/compare";
    } else {
      if (ref && !isCompare(ref)) {
        stored = ref;
        try { sessionStorage.setItem("gp-cmp-origin", stored); } catch (e) {}
      } else if (!ref || !isCompare(ref)) {
        stored = "";
        try { sessionStorage.removeItem("gp-cmp-origin"); } catch (e) {}
      }
      from = stored;
    }
    for (var i = 0; i < links.length; i++) {
      var a = links[i];
      if (!a.getAttribute("data-fallback")) a.setAttribute("data-fallback", a.getAttribute("href") || "/");
      a.setAttribute("href", from || a.getAttribute("data-fallback"));
    }
  }

  // Dynamic routes: /tools/compare/<a>-vs-<b> that was not pre-rendered.
  var fixed = document.getElementById("cmpPair");
  if (!fixed) {
    var p = location.pathname.replace(/\/+$/, "");
    var rest = p.indexOf("/tools/compare/") === 0 ? p.slice("/tools/compare/".length) : "";
    if (rest) {
      var pair = parsePair(rest);
      if (!pair) {
        var main2 = document.getElementById("cmpMain");
        main2.innerHTML = headHTML + PAIR_BACK + NF_CRUMB + '<div class="cmp-head"><h1>Comparison not found</h1><p>We could not find that pair. Pick any two roadmaps on the comparison hub.</p></div><a class="cmp-cta" href="/tools/compare">Go to Role &amp; Skill Comparison' + ic('arrowRight') + '</a>';
        document.title = "Comparison not found · Gripath";
      } else if (D) {
        if (!renderDynamic(pair[0], pair[1])) {
          var main3 = document.getElementById("cmpMain");
          main3.innerHTML = headHTML + PAIR_BACK + NF_CRUMB + '<div class="cmp-head"><h1>Comparison not found</h1><p>We could not find that pair. Pick any two roadmaps on the comparison hub.</p></div><a class="cmp-cta" href="/tools/compare">Go to Role &amp; Skill Comparison' + ic('arrowRight') + '</a>';
          document.title = "Comparison not found · Gripath";
        }
      } else {
        loadD(function () {
          if (D && pairPage(D, pair[0], pair[1], CUR)) renderDynamic(pair[0], pair[1]);
          else {
            var main4 = document.getElementById("cmpMain");
            main4.innerHTML = headHTML + PAIR_BACK + NF_CRUMB + '<div class="cmp-head"><h1>Comparison not found</h1><p>We could not find that pair. Pick any two roadmaps on the comparison hub.</p></div><a class="cmp-cta" href="/tools/compare">Go to Role &amp; Skill Comparison' + ic('arrowRight') + '</a>';
            document.title = "Comparison not found · Gripath";
          }
        });
      }
    }
  }
  applyCur();
  enhanceBack();

  // Hub pickers (keep picks in the URL so Back from a pair restores them)
  var selA = document.getElementById("cmpA"), selB = document.getElementById("cmpB");
  if (selA && selB) {
    var sw = document.getElementById("cmpSwap"), go = document.getElementById("cmpGo"), msg = document.getElementById("cmpMsg");
    function hasOpt(sel, v) { for (var i = 0; i < sel.options.length; i++) if (sel.options[i].value === v) return true; return false; }
    function syncHub() {
      var u = location.pathname;
      if (selA.value && selB.value) u += "?a=" + encodeURIComponent(selA.value) + "&b=" + encodeURIComponent(selB.value);
      try { history.replaceState(history.state, "", u); } catch (e) {}
    }
    try {
      var hp = new URLSearchParams(location.search), ha = hp.get("a"), hb = hp.get("b");
      if (ha && hb && ha !== hb && hasOpt(selA, ha) && hasOpt(selB, hb)) { selA.value = ha; selB.value = hb; }
    } catch (e) {}
    selA.addEventListener("change", syncHub);
    selB.addEventListener("change", syncHub);
    if (sw) sw.addEventListener("click", function () { var t = selA.value; selA.value = selB.value; selB.value = t; syncHub(); if (msg) msg.textContent = ""; });
    if (go) go.addEventListener("click", function () {
      var a = selA.value, b = selB.value;
      if (!a || !b || a === b) { if (msg) msg.textContent = "Pick two different roadmaps to compare."; return; }
      syncHub();
      location.href = "/tools/compare/" + a + "-vs-" + b;
    });
  }

  document.addEventListener("click", function (e) {
    var tt = e.target.closest && e.target.closest("[data-tt]");
    if (tt) { setTheme(document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark"); return; }
    var cb = e.target.closest && e.target.closest(".cmp-cur button[data-cur]");
    if (cb) {
      CUR = cb.getAttribute("data-cur") === "INR" ? "INR" : "USD";
      try { localStorage.setItem("gp-cur", CUR); } catch (x) {}
      if (fixed) applyCur();
      else {
        var p = location.pathname.replace(/\/+$/, ""), rest = p.indexOf("/tools/compare/") === 0 ? p.slice("/tools/compare/".length) : "";
        var pair = parsePair(rest);
        if (pair && D && pairPage(D, pair[0], pair[1], CUR)) renderDynamic(pair[0], pair[1]);
        else if (pair && !D) loadD(function () { if (D && pairPage(D, pair[0], pair[1], CUR)) renderDynamic(pair[0], pair[1]); else applyCur(); });
        else applyCur();
      }
    }
  });
})(typeof window !== "undefined" ? window : globalThis);
