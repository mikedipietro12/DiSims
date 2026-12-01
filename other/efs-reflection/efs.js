/* EFS Reflection: a three-step reflection (check, choose a level, reflect) for each of the two EFS areas,
   then a printable summary. Everything stays in this browser (localStorage); nothing is sent anywhere. */
(function () {
  "use strict";

  var STORAGE_KEY = "efs-reflection-v1";

  // Terms a student can choose. "next" is used in the intention prompt.
  var TERMS = [
    { id: "t1", label: "Term 1", next: "Term 2" },
    { id: "t2", label: "Term 2", next: "Term 3" },
    { id: "t3", label: "Term 3", next: "next year" }
  ];
  var GRADES = ["8", "9", "10", "11", "12"];
  var LEVEL_NAMES = ["Supported", "Partial Support", "Independent"];

  // Statements from the PDF. **bold**, ***bold italic***. sub: true = lettered sub-point.
  var AREAS = [
    {
      id: "po",
      title: "Planning and Organization",
      levels: [
        [
          { id: "po1-1", num: "1.", text: "I can bring and use an **agenda book** to keep track of school work and due dates. I can write **tests** on a scheduled day." },
          { id: "po1-2", num: "2.", text: "I can use **executive functioning time** in class to organize and plan school work." },
          { id: "po1-3", num: "3.", text: "I can subscribe to or access **school calendars** that will assist me in organizing my time." },
          { id: "po1-4", num: "4.", text: "I have the **tools** to plan my daily schedule and my “week at a glance”." },
          { id: "po1-5", num: "5.", text: "I can bring required **supplies** (uniform, computer, pencil) to my activities." },
          { id: "po1-6", num: "6.", text: "I can make **SMARTER** Goals." }
        ],
        [
          { id: "po2-1", num: "1.", text: "I can use one tool (hard copy agenda or electronic platform) to **organize** all things that fill my schedule (school, sports, clubs, social time, self time)." },
          { id: "po2-2", num: "2.", text: "I can create **manageable** and **achievable** to do lists that are helpful in prioritization of tasks." },
          { id: "po2-3", num: "3.", text: "I regularly create my own **schedule** week by week, that allows time for all personal needs and home/school/community commitments:" },
          { id: "po2-3a", num: "a.", sub: true, text: "I can **prepare** for classes prior to class without specific direction." },
          { id: "po2-3b", num: "b.", sub: true, text: "I can accurately **estimate** how long a task will take me." }
        ],
        [
          { id: "po3-1", num: "1.", text: "I take initiative to create my own relevant **SMARTER** goals to help plan future endeavors." },
          { id: "po3-2", num: "2.", text: "I can **independently** organize my life." },
          { id: "po3-3", num: "3.", text: "I have the ability to **adapt** and **adjust** my planning for unexpected events and setbacks." },
          { id: "po3-4", num: "4.", text: "I can **help** and **mentor** others in their EF skills." }
        ]
      ]
    },
    {
      id: "ps",
      title: "Prioritization and Self Awareness",
      levels: [
        [
          { id: "ps1-1", num: "1.", text: "I understand the importance of **balance** between completing school work and taking breaks at the appropriate time." },
          { id: "ps1-2", num: "2.", text: "I am aware of my **learning preferences** and use different learning and studying strategies." },
          { id: "ps1-3", num: "3.", text: "I am able to **estimate** the time of completing tasks over the short term to make effective choices. (Use AAR cycle)" },
          { id: "ps1-4", num: "4.", text: "I can **accept** the support the teacher suggests." }
        ],
        [
          { id: "ps2-1", num: "1.", text: "I know when to ask for **support** and **advocate** for my needs." },
          { id: "ps2-2", num: "2.", text: "I can **prioritize, and initiate** my tasks on my own without being directed by parents or teachers and accept support in this area from adults in my life." },
          { id: "ps2-3", num: "3.", text: "I recognize **patterns** in my work habits and can **adjust** my environment or strategies to improve my performance." },
          { id: "ps2-4", num: "4.", text: "For my own **mental and emotional well-being**, I recognize that I might not be able to do all things to a high level and will have to balance my activities." },
          { id: "ps2-5", num: "5.", text: "As I value **some** activities and assign my time and effort to them, others will be sacrificed by receiving less attention and possibly less success, and ***I am OK with that.***" }
        ],
        [
          { id: "ps3-1", num: "1.", text: "I try to live a **balanced** life and have the strategies to deal with academic, social and emotional issues that I may face." },
          { id: "ps3-2", num: "2.", text: "I can **persevere** or **adapt** my priorities when necessary." },
          { id: "ps3-3", num: "3.", text: "I feel **confident** in my skills to support and lead my peers in EFS." }
        ]
      ]
    }
  ];

  var STEPS = ["start"];
  AREAS.forEach(function (a) { STEPS.push(a.id + "-a", a.id + "-b", a.id + "-c"); });
  STEPS.push("summary");

  var app = document.getElementById("app");
  var stepper = document.getElementById("stepper");

  /* ---------- state ---------- */

  function blank() {
    var areas = {};
    AREAS.forEach(function (a) { areas[a.id] = { checked: [], level: null, reason: "", intention: "" }; });
    return { name: "", grade: "", term: "", step: "start", maxStep: 0, areas: areas };
  }

  function load() {
    var s = blank();
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return s;
      var d = JSON.parse(raw);
      if (typeof d.name === "string") s.name = d.name;
      if (GRADES.indexOf(d.grade) !== -1) s.grade = d.grade;
      if (TERMS.some(function (t) { return t.id === d.term; })) s.term = d.term;
      if (STEPS.indexOf(d.step) !== -1) s.step = d.step;
      if (typeof d.maxStep === "number") s.maxStep = Math.min(Math.max(0, d.maxStep), STEPS.length - 1);
      AREAS.forEach(function (a) {
        var src = d.areas && d.areas[a.id];
        if (!src) return;
        var dst = s.areas[a.id];
        if (Array.isArray(src.checked)) dst.checked = src.checked.filter(function (x) { return typeof x === "string"; });
        if ([1, 2, 3].indexOf(src.level) !== -1) dst.level = src.level;
        if (typeof src.reason === "string") dst.reason = src.reason;
        if (typeof src.intention === "string") dst.intention = src.intention;
      });
    } catch (e) { /* storage blocked or corrupt: start fresh */ }
    return s;
  }

  var state = load();

  function save() {
    try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) { /* ignore */ }
  }

  /* ---------- helpers ---------- */

  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function rich(s) {
    return esc(s)
      .replace(/\*\*\*(.+?)\*\*\*/g, "<strong><em>$1</em></strong>")
      .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
  }
  function term() {
    for (var i = 0; i < TERMS.length; i++) if (TERMS[i].id === state.term) return TERMS[i];
    return TERMS[0];
  }
  function areaById(id) {
    for (var i = 0; i < AREAS.length; i++) if (AREAS[i].id === id) return AREAS[i];
    return null;
  }
  function countChecked(area, li) {
    var picked = state.areas[area.id].checked;
    return area.levels[li].filter(function (it) { return picked.indexOf(it.id) !== -1; }).length;
  }
  // White card -> deep green as more of the level's statements are checked.
  function shade(n, total) {
    var f = total ? n / total : 0;
    if (f <= 0) return { bg: "#ffffff", dark: false };
    var light = 90 - f * 60;          // 90% -> 30%
    var sat = 42 + f * 18;            // 42% -> 60%
    return { bg: "hsl(142, " + sat.toFixed(0) + "%, " + light.toFixed(0) + "%)", dark: light < 56 };
  }
  function paint(card, n, total) {
    var s = shade(n, total);
    card.style.setProperty("--fill", s.bg);
    card.classList.toggle("is-dark", s.dark);
  }
  // The statements a student checked in one area, grouped by level ("" if none).
  function checkedGroups(area) {
    var st = state.areas[area.id];
    return area.levels.map(function (items, li) {
      var picked = items.filter(function (it) { return st.checked.indexOf(it.id) !== -1; });
      if (!picked.length) return "";
      return (
        '<div class="sum-group"><div class="sum-group-title">' + (li + 1) + " · " + LEVEL_NAMES[li] +
        " (" + picked.length + " of " + items.length + ")</div><ul>" +
        picked.map(function (it) { return "<li>" + rich(it.text) + "</li>"; }).join("") +
        "</ul></div>"
      );
    }).join("");
  }
  // Up to 3 unchecked statements from levels 2 and 3, starting with the student's own level (or 2 if they chose 1).
  function suggestionItems(area) {
    var st = state.areas[area.id];
    var order = (st.level === 3) ? [2, 1] : [1, 2];
    var out = [];
    order.forEach(function (li) {
      area.levels[li].forEach(function (it) {
        if (st.checked.indexOf(it.id) === -1 && out.length < 3) out.push(it);
      });
    });
    return out;
  }
  function plain(s) { return s.replace(/\*/g, "").replace(/:\s*$/, "."); }
  function suggestions(area) {
    var items = suggestionItems(area);
    if (!items.length) return "";
    return (
      '<span class="ideas"><span class="ideas-title">Some ideas from what you didn’t check (click one to add it):</span>' +
      items.map(function (it) {
        return '<button type="button" class="idea" data-idea="' + it.id + '">' + rich(it.text.replace(/:\s*$/, ".")) + "</button>";
      }).join("") +
      "</span>"
    );
  }
  function itemById(area, id) {
    for (var li = 0; li < area.levels.length; li++)
      for (var i = 0; i < area.levels[li].length; i++) if (area.levels[li][i].id === id) return area.levels[li][i];
    return null;
  }
  function badge(n) { return '<span class="badge" aria-hidden="true">' + n + "</span>"; }

  /* ---------- views ---------- */

  function viewStart() {
    var termOpts = TERMS.map(function (t) {
      return '<option value="' + t.id + '"' + (state.term === t.id ? " selected" : "") + ">" + t.label + "</option>";
    }).join("");
    var gradeOpts = GRADES.map(function (g) {
      return '<option value="' + g + '"' + (state.grade === g ? " selected" : "") + ">Grade " + g + "</option>";
    }).join("");
    return (
      '<section class="panel">' +
        '<p class="instructions">This reflection has two parts: <strong>Planning and Organization</strong>, then ' +
        "<strong>Prioritization and Self Awareness</strong>.<br>For each part, you will check the statements you identify with, " +
        "choose your level, and write a quick reflection. At the end, you will save a summary as a PDF.</p>" +
        '<div class="fields-row">' +
          '<label class="field"><span>Your name</span><input id="f-name" type="text" autocomplete="name" value="' + esc(state.name) + '"></label>' +
          '<label class="field"><span>Grade</span><select id="f-grade"><option value="">Choose…</option>' + gradeOpts + "</select></label>" +
          '<label class="field"><span>Term</span><select id="f-term"><option value="">Choose…</option>' + termOpts + "</select></label>" +
        "</div>" +
        '<p class="error" id="err" hidden></p>' +
        '<div class="actions center"><button type="button" class="btn primary" data-go="next">Start</button></div>' +
      "</section>"
    );
  }

  function viewCheck(area) {
    var cards = area.levels.map(function (items, li) {
      var n = countChecked(area, li);
      var picked = state.areas[area.id].checked;
      var rows = items.map(function (it) {
        var on = picked.indexOf(it.id) !== -1;
        return (
          '<li class="stmt' + (it.sub ? " sub" : "") + '"><label>' +
            '<input type="checkbox" data-item="' + it.id + '"' + (on ? " checked" : "") + ">" +
            '<span class="num">' + it.num + "</span>" +
            '<span class="txt">' + rich(it.text) + "</span>" +
          "</label></li>"
        );
      }).join("");
      return (
        '<section class="level-card" data-level="' + (li + 1) + '" data-total="' + items.length + '">' +
          badge(li + 1) +
          '<div class="level-head"><h2>' + LEVEL_NAMES[li] + '</h2><span class="count">' + n + " of " + items.length + " checked</span></div>" +
          '<ul class="stmts">' + rows + "</ul>" +
        "</section>"
      );
    }).join("");
    return (
      '<p class="pill area">' + area.title + "</p>" +
      '<p class="instructions">Look at the list, broken up between the 3 levels, and <strong>check all the boxes you identify with</strong>.<br>' +
      "Each level turns a darker green as you check more of its boxes.</p>" +
      cards +
      '<p class="error" id="err" hidden></p>' +
      '<div class="actions"><button type="button" class="btn" data-go="back">Back</button>' +
      '<button type="button" class="btn primary" data-go="next">Submit</button></div>'
    );
  }

  function viewLevel(area) {
    var st = state.areas[area.id];
    var counts = area.levels.map(function (_, li) { return countChecked(area, li); });
    var most = Math.max.apply(null, counts);
    var cards = area.levels.map(function (items, li) {
      var n = counts[li];
      var s = shade(n, items.length);
      var mine = st.level === li + 1;
      var list = items.filter(function (it) { return st.checked.indexOf(it.id) !== -1; })
        .map(function (it) { return '<span class="li">' + rich(it.text) + "</span>"; }).join("");
      var tags = '<span class="tags">' +
        (most > 0 && n === most ? '<span class="tag">Most checked</span>' : "") +
        (mine ? '<span class="tag mine">My level</span>' : "") +
        '<span class="count">' + n + " of " + items.length + "</span></span>";
      return (
        '<button type="button" class="level-card pick' + (s.dark ? " is-dark" : "") + '" style="--fill:' + s.bg + '" ' +
          'data-pick="' + (li + 1) + '" aria-pressed="' + (mine ? "true" : "false") + '">' +
          badge(li + 1) +
          '<span class="level-head"><span class="h2">' + LEVEL_NAMES[li] + "</span>" + tags + "</span>" +
          (list ? '<span class="picked-list">' + list + "</span>" : '<span class="picked-none">Nothing checked in this level.</span>') +
        "</button>"
      );
    }).join("");
    return (
      '<p class="pill area">' + area.title + "</p>" +
      '<p class="instructions"><strong class="must">CHOOSE ONE LEVEL.</strong><br>Now, seeing where you have the most things checked, click the level (1, 2 or 3) you believe you are at in ' +
      esc(term().label) + ".</p>" +
      cards +
      '<div class="actions"><button type="button" class="btn" data-go="back">Back</button>' +
      '<button type="button" class="btn primary" data-go="next"' + (st.level ? "" : " disabled") + ">Next</button></div>"
    );
  }

  function viewReflect(area) {
    var st = state.areas[area.id];
    var idx = AREAS.indexOf(area);
    var last = idx === AREAS.length - 1;
    var t = term();
    return (
      '<p class="pill area">' + area.title + "</p>" +
      '<section class="panel">' +
        '<p class="chosen">' + badge(st.level) + "<span>My level in " + esc(t.label) + ": <strong>" + LEVEL_NAMES[st.level - 1] + "</strong></span></p>" +
        '<div class="carry"><h3>Statements I identify with</h3>' + checkedGroups(area) + "</div>" +
        '<label class="field"><span>Explain the reasons for your current level.</span>' +
          '<span class="hint">Which statements fit you best, and why?</span>' +
          '<textarea id="f-reason" data-field="reason">' + esc(st.reason) + "</textarea></label>" +
        '<div class="field"><label for="f-intention"><span>Choose one intention for ' + esc(t.next) + ".</span>" +
          '<span class="hint">What is one thing you will work on?</span></label>' +
          suggestions(area) +
          '<textarea id="f-intention" data-field="intention">' + esc(st.intention) + "</textarea></div>" +
        '<p class="error" id="err" hidden></p>' +
        '<div class="actions"><button type="button" class="btn" data-go="back">Back</button>' +
        '<button type="button" class="btn primary" data-go="next">' + (last ? "Submit" : "Next: " + AREAS[idx + 1].title) + "</button></div>" +
      "</section>"
    );
  }

  function viewSummary() {
    var t = term();
    var date = new Date().toLocaleDateString("en-CA", { year: "numeric", month: "long", day: "numeric" });
    var areas = AREAS.map(function (area) {
      var st = state.areas[area.id];
      var groups = checkedGroups(area);
      return (
        '<section class="sum-area panel">' +
          '<p class="pill area">' + area.title + "</p>" +
          '<p class="sum-level">' + badge(st.level) + "<span>My level in " + esc(t.label) + ": <strong>" + LEVEL_NAMES[st.level - 1] + "</strong></span></p>" +
          "<h3>Statements I identify with</h3>" + (groups || "<p class=\"sum-text\">None checked.</p>") +
          "<h3>Reasons for my current level</h3><p class=\"sum-text\">" + esc(st.reason.trim()) + "</p>" +
          "<h3>My intention for " + esc(t.next) + "</h3><p class=\"sum-text\">" + esc(st.intention.trim()) + "</p>" +
        "</section>"
      );
    }).join("");
    return (
      '<div class="reminder" role="note">UPLOAD THIS PDF TO MYBLUEPRINT ASAP</div>' +
      '<div class="actions center"><button type="button" class="btn primary" data-print>Save as PDF</button>' +
      '<button type="button" class="btn" data-go="back">Edit my answers</button></div>' +
      '<p class="print-tip">In the print window, set the destination to “Save as PDF”, then save it and upload it to myBlueprint.</p>' +
      '<article class="summary">' +
        '<header class="panel sum-head"><h2>My EFS Reflection</h2><dl class="sum-meta">' +
          "<div><dt>Name</dt><dd>" + esc(state.name.trim()) + "</dd></div>" +
          "<div><dt>Grade</dt><dd>" + esc(state.grade) + "</dd></div>" +
          "<div><dt>Term</dt><dd>" + esc(t.label) + "</dd></div>" +
          "<div><dt>Date</dt><dd>" + esc(date) + "</dd></div>" +
        "</dl></header>" +
        areas +
      "</article>"
    );
  }

  function renderStepper() {
    var cur = STEPS.indexOf(state.step);
    if (state.step === "start") { stepper.hidden = true; stepper.innerHTML = ""; return; }
    stepper.hidden = false;
    var labels = { a: "Check", b: "Level", c: "Reflect" };
    function btn(i, text, title) {
      var cls = "step-btn" + (i === cur ? " is-current" : "") + (i < state.maxStep || i < cur ? " is-done" : "");
      return '<button type="button" class="' + cls + '" data-jump="' + i + '" title="' + esc(title) + '"' +
        (i > state.maxStep ? " disabled" : "") + (i === cur ? ' aria-current="step"' : "") + ">" + text + "</button>";
    }
    var html = "<ol>";
    AREAS.forEach(function (a, ai) {
      html += '<li class="grp"><span class="grp-name">' + a.title + '</span><span class="dots">';
      ["a", "b", "c"].forEach(function (k) {
        var i = STEPS.indexOf(a.id + "-" + k);
        html += btn(i, (ai + 1) + k, labels[k]);
      });
      html += "</span></li>";
    });
    var si = STEPS.indexOf("summary");
    html += '<li class="grp"><span class="grp-name">Done</span><span class="dots">' + btn(si, "Summary", "Summary") + "</span></li></ol>";
    stepper.innerHTML = html;
  }

  function render(scroll) {
    var step = state.step;
    var html;
    if (step === "start") html = viewStart();
    else if (step === "summary") html = viewSummary();
    else {
      var area = areaById(step.split("-")[0]);
      var k = step.split("-")[1];
      html = k === "a" ? viewCheck(area) : k === "b" ? viewLevel(area) : viewReflect(area);
    }
    app.innerHTML = html;
    app.querySelectorAll(".level-card[data-total]").forEach(function (card) {
      var n = card.querySelectorAll("input:checked").length;
      paint(card, n, +card.getAttribute("data-total"));
    });
    renderStepper();
    if (scroll) window.scrollTo(0, 0);
  }

  /* ---------- navigation ---------- */

  function showError(msg) {
    var el = document.getElementById("err");
    if (!el) return;
    el.textContent = msg;
    el.hidden = false;
  }

  function validate() {
    var step = state.step;
    if (step === "start") {
      if (!state.name.trim()) return "Please type your name.";
      if (!state.grade) return "Please choose your grade.";
      if (!state.term) return "Please choose the term.";
      return "";
    }
    if (step === "summary") return "";
    var parts = step.split("-");
    var st = state.areas[parts[0]];
    if (parts[1] === "a" && !st.checked.length) return "Check at least one box you identify with.";
    if (parts[1] === "b" && !st.level) return "Click the level you believe you are at.";
    if (parts[1] === "c") {
      if (!st.reason.trim()) return "Explain the reasons for your current level.";
      if (!st.intention.trim()) return "Write one intention for " + term().next + ".";
    }
    return "";
  }

  function go(i) {
    i = Math.max(0, Math.min(STEPS.length - 1, i));
    state.step = STEPS[i];
    if (i > state.maxStep) state.maxStep = i;
    save();
    render(true);
  }

  /* ---------- events ---------- */

  document.addEventListener("click", function (e) {
    var t = e.target.closest("[data-go],[data-pick],[data-jump],[data-print],[data-reset],[data-idea]");
    if (!t) return;
    var cur = STEPS.indexOf(state.step);

    if (t.hasAttribute("data-idea")) {
      var area = areaById(state.step.split("-")[0]);
      var it = itemById(area, t.getAttribute("data-idea"));
      var box = document.getElementById("f-intention");
      if (!it || !box) return;
      var cur2 = box.value.replace(/\s+$/, "");
      box.value = (cur2 ? cur2 + "\n" : "") + plain(it.text) + " ";
      state.areas[area.id].intention = box.value;
      save();
      box.focus();
      box.setSelectionRange(box.value.length, box.value.length);
    } else if (t.hasAttribute("data-go")) {
      if (t.getAttribute("data-go") === "back") { go(cur - 1); return; }
      var msg = validate();
      if (msg) { showError(msg); return; }
      go(cur + 1);
    } else if (t.hasAttribute("data-pick")) {
      state.areas[state.step.split("-")[0]].level = +t.getAttribute("data-pick");
      save();
      render(false);
      var again = app.querySelector('[data-pick="' + t.getAttribute("data-pick") + '"]');
      if (again) again.focus();
    } else if (t.hasAttribute("data-jump")) {
      var j = +t.getAttribute("data-jump");
      if (j <= state.maxStep) go(j);
    } else if (t.hasAttribute("data-print")) {
      var old = document.title;
      document.title = "EFS Reflection - " + state.name.trim() + " - " + term().label;
      window.addEventListener("afterprint", function restore() {
        document.title = old;
        window.removeEventListener("afterprint", restore);
      });
      window.print();
    } else if (t.hasAttribute("data-reset")) {
      if (window.confirm("Start over? This clears everything you have entered on this device.")) {
        state = blank();
        try { window.localStorage.removeItem(STORAGE_KEY); } catch (err) { /* ignore */ }
        render(true);
      }
    }
  });

  app.addEventListener("change", function (e) {
    var el = e.target;
    if (el.matches('input[type="checkbox"][data-item]')) {
      var st = state.areas[state.step.split("-")[0]];
      var id = el.getAttribute("data-item");
      var at = st.checked.indexOf(id);
      if (el.checked && at === -1) st.checked.push(id);
      if (!el.checked && at !== -1) st.checked.splice(at, 1);
      save();
      var card = el.closest(".level-card");
      var total = +card.getAttribute("data-total");
      var n = card.querySelectorAll("input:checked").length;
      paint(card, n, total);
      card.querySelector(".count").textContent = n + " of " + total + " checked";
      var err = document.getElementById("err");
      if (err) err.hidden = true;
    } else if (el.id === "f-grade") { state.grade = el.value; save(); }
    else if (el.id === "f-term") { state.term = el.value; save(); }
  });

  app.addEventListener("input", function (e) {
    var el = e.target;
    if (el.id === "f-name") state.name = el.value;
    else if (el.hasAttribute("data-field")) state.areas[state.step.split("-")[0]][el.getAttribute("data-field")] = el.value;
    else return;
    save();
  });

  // A saved step past the start needs its earlier answers; if they are missing, go back to the start.
  if (state.step !== "start" && (!state.name.trim() || !state.grade || !state.term)) state.step = "start";
  AREAS.forEach(function (a) {
    var s = state.areas[a.id];
    var bIdx = STEPS.indexOf(a.id + "-c");
    if (STEPS.indexOf(state.step) >= bIdx && !s.level) state.step = a.id + "-b";
  });
  render(false);
})();
