/* =========================================================
   Simple Present — Offline (1–10) & Online (up to 10)
   5 Selectable Parts · Question → single Short Answer flow
   ========================================================= */
(function () {
  "use strict";

  var SERVER_URL =
    location.hostname === "localhost" ||
    location.hostname === "127.0.0.1" ||
    location.hostname.endsWith(".run.app")
      ? location.origin
      : "https://mrsheyhaki-multiplayer.onrender.com";

  var MAX_PLAYERS = 10;
  var BEST_KEY = "sp-best-solo";
  var ROSTER_KEY = "sp-offline-roster";
  var PARTS_KEY = "sp-selected-parts";
  var SPELLING_SEEN_KEY = "sp-spelling-seen";
  var THEME_KEY = "mrsheyhaki-theme";

  var POINTS_BASE = 100;
  var POINTS_SPEED_MAX = 50;
  var POINTS_STREAK_STEP = 10;
  var POINTS_STREAK_CAP = 50;
  var TYPE_TIME_BONUS = 10;
  var TYPE_FOLLOWUP_BONUS = 5;
  var MAX_TYPE_TIME_LIMIT = 45;

  var AVATAR_COLORS = [
    "#4f46e5", "#0ea5e9", "#059669", "#d97706", "#e11d48",
    "#7c3aed", "#0891b2", "#65a30d", "#db2777", "#ea580c",
  ];

  // Exact sentences matching multiplayer-server/src/games/simplePresent.js
  var STAGES = [
    {
      id: "positive",
      part: 1,
      mode: "chips",
      title: "Positive Sentences",
      shortTitle: "Positive",
      instruction: "Choose the base or third-person verb to complete the sentence.",
      items: [
        { before: "I ", after: " at 6:45 and have breakfast.", options: ["get up", "gets up"], answer: "get up", form: "base" },
        { before: "My mother ", after: " in a hospital.", options: ["work", "works"], answer: "works", form: "third-person" },
        { before: "The factory worker ", after: " to work by bus.", options: ["go", "goes"], answer: "goes", form: "third-person" },
        { before: "We ", after: " lunch at 1:00.", options: ["have", "has"], answer: "have", form: "base" },
        { before: "The receptionist ", after: " economics in college.", options: ["study", "studies"], answer: "studies", form: "third-person" },
        { before: "They ", after: " TV in the evening.", options: ["watch", "watches"], answer: "watch", form: "base" },
        { before: "The salesperson ", after: " shopping after work.", options: ["go", "goes"], answer: "goes", form: "third-person" },
        { before: "You ", after: " a shower in the morning.", options: ["take", "takes"], answer: "take", form: "base" },
        { before: "My father ", after: " dinner at home.", options: ["make", "makes"], answer: "makes", form: "third-person" },
        { before: "The nurse ", after: " in a hospital.", options: ["work", "works"], answer: "works", form: "third-person" },
      ],
    },
    {
      id: "negative",
      part: 2,
      mode: "chips",
      title: "Negative Sentences",
      shortTitle: "Negative",
      instruction: "Choose don't or doesn't with the verb to complete the sentence.",
      items: [
        { before: "I ", after: " at 6:45.", options: ["don't get up", "doesn't get up"], answer: "don't get up", form: "base" },
        { before: "My brother ", after: " in a store.", options: ["don't work", "doesn't work"], answer: "doesn't work", form: "third-person" },
        { before: "They ", after: " breakfast at home.", options: ["don't have", "doesn't have"], answer: "don't have", form: "base" },
        { before: "The journalist ", after: " to work by train.", options: ["don't go", "doesn't go"], answer: "doesn't go", form: "third-person" },
        { before: "We ", after: " in the morning.", options: ["don't study", "doesn't study"], answer: "don't study", form: "base" },
        { before: "The policewoman ", after: " TV in the afternoon.", options: ["don't watch", "doesn't watch"], answer: "doesn't watch", form: "third-person" },
        { before: "You ", after: " to the gym in the evening.", options: ["don't go", "doesn't go"], answer: "don't go", form: "base" },
        { before: "The taxi driver ", after: " a bath at night.", options: ["don't take", "doesn't take"], answer: "doesn't take", form: "third-person" },
        { before: "They ", after: " dinner at home.", options: ["don't make", "doesn't make"], answer: "don't make", form: "base" },
        { before: "The waiter ", after: " on the street.", options: ["don't work", "doesn't work"], answer: "doesn't work", form: "third-person" },
      ],
    },
    {
      id: "questions",
      part: 3,
      mode: "chips",
      title: "Questions & Short Answers",
      shortTitle: "Questions",
      instruction: "Complete the question first, then complete its short answer.",
      items: [
        { before: "", after: " you get up at 6:45?", options: ["Do", "Does"], answer: "Do", form: "base", followUp: { subject: "I", form: "base" } },
        { before: "", after: " the doctor work in a hospital?", options: ["Do", "Does"], answer: "Does", form: "third-person", followUp: { subject: "she", form: "third-person" } },
        { before: "", after: " they have breakfast in the morning?", options: ["Do", "Does"], answer: "Do", form: "base", followUp: { subject: "they", form: "base" } },
        { before: "", after: " the salesman go to work by car?", options: ["Do", "Does"], answer: "Does", form: "third-person", followUp: { subject: "he", form: "third-person" } },
        { before: "", after: " you study economics?", options: ["Do", "Does"], answer: "Do", form: "base", followUp: { subject: "I", form: "base" } },
        { before: "", after: " the taxi driver watch TV in the evening?", options: ["Do", "Does"], answer: "Does", form: "third-person", followUp: { subject: "he", form: "third-person" } },
        { before: "", after: " they go shopping in the afternoon?", options: ["Do", "Does"], answer: "Do", form: "base", followUp: { subject: "they", form: "base" } },
        { before: "", after: " the factory worker take a shower in the morning?", options: ["Do", "Does"], answer: "Does", form: "third-person", followUp: { subject: "he", form: "third-person" } },
        { before: "", after: " you make dinner at home?", options: ["Do", "Does"], answer: "Do", form: "base", followUp: { subject: "I", form: "base" } },
        { before: "", after: " the receptionist work in an office?", options: ["Do", "Does"], answer: "Does", form: "third-person", followUp: { subject: "she", form: "third-person" } },
      ],
    },
    {
      id: "write-verbs",
      part: 4,
      mode: "type",
      title: "Write the Verb",
      shortTitle: "Write Verb",
      instruction: "Type the verb in parentheses. Questions follow with one short answer.",
      items: [
        {
          label: "Positive · Base",
          segments: ["I ", " at 6:45 and ", " breakfast."],
          blanks: [
            { hint: "get up", answer: "get up", accept: ["get up"] },
            { hint: "have", answer: "have", accept: ["have"] },
          ],
        },
        {
          label: "Positive · Third-person",
          segments: ["My sister ", " in a hospital."],
          blanks: [
            { hint: "work", answer: "works", accept: ["works"] },
          ],
        },
        {
          label: "Negative · Base",
          segments: ["They ", " to work by bus."],
          blanks: [
            { hint: "not go", answer: "don't go", accept: ["don't go", "do not go"] },
          ],
        },
        {
          label: "Negative · Third-person",
          segments: ["The factory worker ", " lunch at 1:00."],
          blanks: [
            { hint: "not have", answer: "doesn't have", accept: ["doesn't have", "does not have"] },
          ],
        },
        {
          label: "Question · Base",
          segments: ["", " you ", " a shower in the morning?"],
          blanks: [
            { hint: "do", answer: "Do", accept: ["do"] },
            { hint: "take", answer: "take", accept: ["take"] },
          ],
          followUp: { subject: "I", form: "base" },
        },
        {
          label: "Question · Third-person",
          segments: ["", " the receptionist ", " in an office?"],
          blanks: [
            { hint: "do", answer: "Does", accept: ["does"] },
            { hint: "work", answer: "work", accept: ["work"] },
          ],
          followUp: { subject: "she", form: "third-person" },
        },
        {
          label: "Positive · Third-person",
          segments: ["The taxi driver ", " to work by car and ", " TV in the evening."],
          blanks: [
            { hint: "go", answer: "goes", accept: ["goes"] },
            { hint: "watch", answer: "watches", accept: ["watches"] },
          ],
        },
        {
          label: "Negative · Base",
          segments: ["We ", " in the afternoon."],
          blanks: [
            { hint: "not study", answer: "don't study", accept: ["don't study", "do not study"] },
          ],
        },
        {
          label: "Negative · Third-person",
          segments: ["My father ", " dinner at home."],
          blanks: [
            { hint: "not make", answer: "doesn't make", accept: ["doesn't make", "does not make"] },
          ],
        },
        {
          label: "Question · Base",
          segments: ["", " they ", " shopping after work?"],
          blanks: [
            { hint: "do", answer: "Do", accept: ["do"] },
            { hint: "go", answer: "go", accept: ["go"] },
          ],
          followUp: { subject: "they", form: "base" },
        },
        {
          label: "Question · Third-person",
          segments: ["", " the nurse ", " a bath at night?"],
          blanks: [
            { hint: "do", answer: "Does", accept: ["does"] },
            { hint: "take", answer: "take", accept: ["take"] },
          ],
          followUp: { subject: "she", form: "third-person" },
        },
        {
          label: "Positive · Base",
          segments: ["You ", " in a store and ", " a coffee in the morning."],
          blanks: [
            { hint: "work", answer: "work", accept: ["work"] },
            { hint: "have", answer: "have", accept: ["have"] },
          ],
        },
      ],
    },
    {
      id: "spelling",
      part: 5,
      mode: "chips",
      variant: "spell",
      shuffleItems: true,
      itemsPerGame: 20,
      title: "Third-Person Spelling",
      shortTitle: "Spelling",
      instruction: "20 random verbs from a 40-verb pool. Pick the correct he / she / it form.",
      items: [
        // Regular -s (11)
        { base: "work", options: ["works", "workes", "work"], answer: "works", rule: "Regular verb → add -s" },
        { base: "take", options: ["takes", "takies", "takees"], answer: "takes", rule: "Regular verb → add -s" },
        { base: "make", options: ["makes", "makies", "makees"], answer: "makes", rule: "Regular verb → add -s" },
        { base: "live", options: ["lives", "livies", "livees"], answer: "lives", rule: "Regular verb → add -s" },
        { base: "like", options: ["likes", "likies", "likees"], answer: "likes", rule: "Regular verb → add -s" },
        { base: "read", options: ["reads", "reades", "readies"], answer: "reads", rule: "Regular verb → add -s" },
        { base: "sleep", options: ["sleeps", "sleepes", "sleep"], answer: "sleeps", rule: "Regular verb → add -s" },
        { base: "speak", options: ["speaks", "speakes", "speak"], answer: "speaks", rule: "Regular verb → add -s" },
        { base: "start", options: ["starts", "startes", "start"], answer: "starts", rule: "Regular verb → add -s" },
        { base: "stop", options: ["stops", "stopes", "stopps"], answer: "stops", rule: "Regular verb → just add -s" },
        { base: "visit", options: ["visits", "visites", "visitts"], answer: "visits", rule: "Regular verb → just add -s" },
        // -o → -es (2)
        { base: "go", options: ["goes", "gos", "goies"], answer: "goes", rule: "Ends in -o → add -es" },
        { base: "do", options: ["does", "dos", "doies"], answer: "does", rule: "Ends in -o → add -es" },
        // Consonant + y → -ies (6)
        { base: "study", options: ["studies", "studys", "studyes"], answer: "studies", rule: "Consonant + y → -ies" },
        { base: "try", options: ["tries", "trys", "tryes"], answer: "tries", rule: "Consonant + y → -ies" },
        { base: "carry", options: ["carries", "carrys", "carryes"], answer: "carries", rule: "Consonant + y → -ies" },
        { base: "fly", options: ["flies", "flys", "flyes"], answer: "flies", rule: "Consonant + y → -ies" },
        { base: "cry", options: ["cries", "crys", "cryes"], answer: "cries", rule: "Consonant + y → -ies" },
        { base: "hurry", options: ["hurries", "hurrys", "hurryes"], answer: "hurries", rule: "Consonant + y → -ies" },
        // -ch / -sh / -x / -ss → -es (11)
        { base: "watch", options: ["watches", "watchs", "watchies"], answer: "watches", rule: "Ends in -ch → add -es" },
        { base: "teach", options: ["teaches", "teachs", "teachies"], answer: "teaches", rule: "Ends in -ch → add -es" },
        { base: "wash", options: ["washes", "washs", "washies"], answer: "washes", rule: "Ends in -sh → add -es" },
        { base: "finish", options: ["finishes", "finishs", "finishies"], answer: "finishes", rule: "Ends in -sh → add -es" },
        { base: "fix", options: ["fixes", "fixs", "fixies"], answer: "fixes", rule: "Ends in -x → add -es" },
        { base: "relax", options: ["relaxes", "relaxs", "relaxxes"], answer: "relaxes", rule: "Ends in -x → add -es" },
        { base: "pass", options: ["passes", "passs", "passies"], answer: "passes", rule: "Ends in -ss → add -es" },
        { base: "miss", options: ["misses", "misss", "missies"], answer: "misses", rule: "Ends in -ss → add -es" },
        { base: "kiss", options: ["kisses", "kisss", "kissies"], answer: "kisses", rule: "Ends in -ss → add -es" },
        { base: "dress", options: ["dresses", "dresss", "dressies"], answer: "dresses", rule: "Ends in -ss → add -es" },
        { base: "mix", options: ["mixes", "mixs", "mixxes"], answer: "mixes", rule: "Ends in -x → add -es" },
        // -w → -s (4)
        { base: "know", options: ["knows", "knowes", "knowies"], answer: "knows", rule: "Ends in -w → just add -s" },
        { base: "show", options: ["shows", "showes", "showies"], answer: "shows", rule: "Ends in -w → just add -s" },
        { base: "draw", options: ["draws", "drawes", "drawies"], answer: "draws", rule: "Ends in -w → just add -s" },
        { base: "blow", options: ["blows", "blowes", "blowies"], answer: "blows", rule: "Ends in -w → just add -s" },
        // Vowel + y → -ys (4)
        { base: "play", options: ["plays", "plaies", "playes"], answer: "plays", rule: "Vowel + y → just add -s" },
        { base: "buy", options: ["buys", "buies", "buyes"], answer: "buys", rule: "Vowel + y → just add -s" },
        { base: "say", options: ["says", "saies", "sayes"], answer: "says", rule: "Vowel + y → just add -s" },
        { base: "enjoy", options: ["enjoys", "enjoies", "enjoyes"], answer: "enjoys", rule: "Vowel + y → just add -s" },
        // Irregular (2)
        { base: "be", options: ["is", "be", "bes"], answer: "is", rule: "Irregular verb (be → is)" },
        { base: "have", options: ["has", "have", "haves"], answer: "has", rule: "Irregular verb (have → has)" },
      ],
    },
  ];

  var ALL_STAGE_IDS = STAGES.map(function (s) { return s.id; });

  // ── Helpers ─────────────────────────────────────────────────
  function $(id) { return document.getElementById(id); }

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function initials(name) {
    var parts = String(name || "P").trim().split(/\s+/);
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    return String(parts[0] || "P").slice(0, 2).toUpperCase();
  }

  function colorFor(seed) {
    var str = String(seed || "P");
    var sum = 0;
    for (var i = 0; i < str.length; i++) sum += str.charCodeAt(i);
    return AVATAR_COLORS[sum % AVATAR_COLORS.length];
  }

  function shuffle(arr) {
    var copy = arr.slice();
    for (var i = copy.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  function shufflePair(pair) {
    return Math.random() < 0.5 ? [pair[0], pair[1]] : [pair[1], pair[0]];
  }

  function buildPolarities(count) {
    var list = [];
    for (var i = 0; i < count; i++) list.push(i % 2 === 0 ? "yes" : "no");
    return shuffle(list);
  }

  function buildChipFollowUp(spec, polarity) {
    var isYes = polarity === "yes";
    var prefix = isYes ? "Yes, " + spec.subject + " " : "No, " + spec.subject + " ";
    var options = isYes ? shufflePair(["do", "does"]) : shufflePair(["don't", "doesn't"]);
    var answer = isYes
      ? (spec.form === "third-person" ? "does" : "do")
      : (spec.form === "third-person" ? "doesn't" : "don't");
    return {
      mode: "chips",
      polarity: polarity,
      before: prefix,
      after: ".",
      options: options,
      answer: answer,
      correctIndex: options.indexOf(answer),
      form: spec.form,
    };
  }

  function buildTypeFollowUp(spec, polarity) {
    var isYes = polarity === "yes";
    var prefix = isYes ? "Yes, " + spec.subject + " " : "No, " + spec.subject + " ";
    var hint = isYes ? "do" : "not do";
    var answer = isYes
      ? (spec.form === "third-person" ? "does" : "do")
      : (spec.form === "third-person" ? "doesn't" : "don't");
    var accept = isYes
      ? [answer]
      : (spec.form === "third-person" ? ["doesn't", "does not"] : ["don't", "do not"]);
    return {
      mode: "type",
      polarity: polarity,
      label: "Short Answer · " + (spec.form === "third-person" ? "Third-person" : "Base"),
      segments: [prefix, "."],
      blanks: [{ hint: hint, answer: answer, accept: accept.map(normalizeTyped) }],
    };
  }

  function completedQuestionText(q) {
    if (!q) return "";
    if (q.mode === "type") {
      var out = "";
      for (var i = 0; i < q.segments.length; i++) {
        out += q.segments[i];
        if (i < q.blanks.length) out += q.blanks[i].answer;
      }
      return out;
    }
    return (q.before || "") + q.answer + (q.after || "");
  }

  function normalizeTyped(raw) {
    return String(raw == null ? "" : raw)
      .replace(/[\u2018\u2019\u02BC`]/g, "'")
      .replace(/\s+/g, " ")
      .trim()
      .replace(/[.!?]+$/, "")
      .toLowerCase();
  }

  function normalizeStageIds(raw) {
    if (!Array.isArray(raw)) return ALL_STAGE_IDS.slice();
    var set = {};
    raw.forEach(function (id) { set[String(id || "").trim()] = true; });
    var out = ALL_STAGE_IDS.filter(function (id) { return !!set[id]; });
    return out.length > 0 ? out : ALL_STAGE_IDS.slice();
  }

  function effectiveTimeLimit(baseSec, stageMode, step) {
    if (!baseSec || baseSec <= 0) return 0;
    if (stageMode === "type") {
      var bonus = step === "followup" ? TYPE_FOLLOWUP_BONUS : TYPE_TIME_BONUS;
      return Math.min(MAX_TYPE_TIME_LIMIT, baseSec + bonus);
    }
    return baseSec;
  }

  function inputWidthClass(hint) {
    var h = String(hint || "");
    if (h === "do" || h === "go" || h === "have" || h === "take") return "is-short";
    if (h.indexOf("not ") === 0 && h.length > 6) return "is-long";
    return "";
  }

  function partsSummaryText(selectedIds) {
    var ids = normalizeStageIds(selectedIds);
    var totalQ = STAGES.reduce(function (acc, st) {
      return acc + (ids.indexOf(st.id) > -1 ? (st.itemsPerGame || st.items.length) : 0);
    }, 0);
    return ids.length + (ids.length === 1 ? " part" : " parts") + " · " + totalQ + " items";
  }

  function loadSeenSpellingBases() {
    try {
      var raw = localStorage.getItem(SPELLING_SEEN_KEY);
      if (raw) {
        var arr = JSON.parse(raw);
        if (Array.isArray(arr)) return arr.map(String);
      }
    } catch (e) {}
    return [];
  }

  function saveSeenSpellingBases(bases) {
    try { localStorage.setItem(SPELLING_SEEN_KEY, JSON.stringify(bases)); } catch (e) {}
  }

  function pickOfflineStageItems(st) {
    var pool = st.items;
    var count = st.itemsPerGame ? Math.min(st.itemsPerGame, pool.length) : pool.length;
    if (!st.shuffleItems && count === pool.length) return pool;
    if (st.variant !== "spell") return shuffle(pool).slice(0, count);
    var seenArr = loadSeenSpellingBases();
    var seenMap = {};
    seenArr.forEach(function (b) { seenMap[b] = true; });
    var unseen = [];
    var seen = [];
    pool.forEach(function (it) {
      if (seenMap[it.base]) seen.push(it);
      else unseen.push(it);
    });
    var picked = shuffle(unseen);
    if (picked.length < count) {
      picked = picked.concat(shuffle(seen).slice(0, count - picked.length));
    }
    var result = shuffle(picked.slice(0, count));
    saveSeenSpellingBases(result.map(function (it) { return it.base; }));
    return result;
  }

  var toastTimer = null;
  function showToast(msg, isErr) {
    var el = $("spToast");
    if (!el) return;
    el.textContent = msg;
    el.classList.toggle("is-err", !!isErr);
    el.classList.add("show");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      el.classList.remove("show");
    }, 2600);
  }

  // ── Confetti Burst ──────────────────────────────────────────
  function burstConfetti(intensity) {
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    var canvas = $("spConfetti");
    if (!canvas) return;
    var c = canvas.getContext("2d");
    var w = (canvas.width = window.innerWidth);
    var h = (canvas.height = window.innerHeight);
    var colors = ["#4f46e5", "#0ea5e9", "#10b981", "#f59e0b", "#f43f5e", "#818cf8"];
    var count = intensity || 95;
    var parts = [];
    for (var i = 0; i < count; i++) {
      parts.push({
        x: w * (0.25 + Math.random() * 0.5),
        y: h * 0.25 + Math.random() * 40,
        vx: (Math.random() - 0.5) * 14,
        vy: -Math.random() * 11 - 4,
        size: 5 + Math.random() * 6,
        rot: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 0.26,
        color: colors[i % colors.length],
        life: 1,
      });
    }
    var frame = 0;
    function step() {
      frame += 1;
      c.clearRect(0, 0, w, h);
      var alive = false;
      for (var i = 0; i < parts.length; i++) {
        var p = parts[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.28;
        p.vx *= 0.99;
        p.rot += p.vr;
        p.life -= 0.011;
        if (p.life > 0 && p.y < h + 20) {
          alive = true;
          c.save();
          c.globalAlpha = Math.max(0, p.life);
          c.translate(p.x, p.y);
          c.rotate(p.rot);
          c.fillStyle = p.color;
          c.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.66);
          c.restore();
        }
      }
      if (alive && frame < 180) {
        requestAnimationFrame(step);
      } else {
        c.clearRect(0, 0, w, h);
      }
    }
    requestAnimationFrame(step);
  }

  // ── Theme & Audio Controls ──────────────────────────────────
  function syncThemeIcon() {
    var dark = document.documentElement.getAttribute("data-theme") === "dark";
    var btn = $("spThemeBtn");
    if (!btn) return;
    btn.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
    btn.setAttribute("aria-pressed", dark ? "true" : "false");
    btn.innerHTML = dark
      ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>'
      : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3a7 7 0 0 0 9.79 9.79z"/></svg>';
  }

  function toggleTheme() {
    var cur = document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
    var next = cur === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    try { localStorage.setItem(THEME_KEY, next); } catch (e) {}
    syncThemeIcon();
    if (window.SpAudio) window.SpAudio.click();
  }

  function syncMuteBtn() {
    var btn = $("spMuteBtn");
    if (!btn || !window.SpAudio) return;
    var isMuted = window.SpAudio.isMuted();
    btn.classList.toggle("is-muted", isMuted);
    btn.classList.toggle("is-active", !isMuted);
    btn.setAttribute("aria-pressed", isMuted ? "true" : "false");
    btn.setAttribute("aria-label", isMuted ? "Unmute sound and music" : "Mute sound and music");
    var lbl = btn.querySelector(".btn-lbl");
    if (lbl) lbl.textContent = isMuted ? "Muted" : "Sound";
  }

  // ── App State ───────────────────────────────────────────────
  var SCREENS = [
    "screenMode",
    "screenOfflineSetup",
    "screenOnlineGate",
    "screenOnlineHome",
    "screenLobby",
    "screenPartIntro",
    "screenGame",
    "screenRankings",
  ];
  var currentScreen = "screenMode";
  var mode = "menu"; // menu | offline | online

  // Offline state
  var offSubMode = "solo"; // solo | party
  var offTimeLimit = 15; // 0 = unlimited
  var offRoster = loadSavedRoster();
  var offStageIds = loadSavedStageIds();
  var offGame = null;
  var offAdvanceTimer = null;

  // Online state
  var socket = null;
  var accessToken = null;
  var authRetried = false;
  var myId = null;
  var room = null;
  var onLastStageIntro = -1;
  var onLastQKey = "";
  var onMyResult = null;
  var onPickedIdx = null;
  var onTypedInputs = null;
  var onDotHistory = [];
  var onDotStage = -1;
  var onIntroActive = false;
  var onIntroTimer = null;
  var onVictoryFired = false;

  // Timer RAF loop
  var timerRaf = null;
  var lastTickSec = -1;

  function loadSavedRoster() {
    try {
      var raw = localStorage.getItem(ROSTER_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length) return parsed.slice(0, MAX_PLAYERS);
      }
    } catch (e) {}
    return ["Player 1", "Player 2"];
  }

  function saveRoster() {
    try { localStorage.setItem(ROSTER_KEY, JSON.stringify(offRoster)); } catch (e) {}
  }

  function loadSavedStageIds() {
    try {
      var raw = localStorage.getItem(PARTS_KEY);
      if (raw) return normalizeStageIds(JSON.parse(raw));
    } catch (e) {}
    return ALL_STAGE_IDS.slice();
  }

  function saveStageIds() {
    try { localStorage.setItem(PARTS_KEY, JSON.stringify(offStageIds)); } catch (e) {}
  }

  function getBestSolo() {
    try { return parseInt(localStorage.getItem(BEST_KEY) || "0", 10) || 0; } catch (e) { return 0; }
  }

  function setBestSolo(pts) {
    if (pts > getBestSolo()) {
      try { localStorage.setItem(BEST_KEY, String(pts)); } catch (e) {}
    }
  }

  function showScreen(id) {
    currentScreen = id;
    SCREENS.forEach(function (s) {
      var el = $(s);
      if (!el) return;
      if (s === id) {
        el.classList.remove("hidden");
        void el.offsetWidth;
      } else {
        el.classList.add("hidden");
      }
    });
    updateAudioMood();
  }

  function updateAudioMood() {
    if (!window.SpAudio) return;
    if (currentScreen === "screenMode" || currentScreen === "screenOfflineSetup" || currentScreen === "screenOnlineGate") {
      window.SpAudio.setMood("idle");
    } else if (currentScreen === "screenOnlineHome" || currentScreen === "screenLobby") {
      window.SpAudio.setMood("lobby");
    } else if (currentScreen === "screenPartIntro" || currentScreen === "screenGame") {
      window.SpAudio.setMood("play");
    } else if (currentScreen === "screenRankings") {
      var isFinal = false;
      if (mode === "offline" && offGame && offGame.phase === "finished") isFinal = true;
      if (mode === "online" && room && room.game && room.game.phase === "finished") isFinal = true;
      window.SpAudio.setMood(isFinal ? "victory" : "rankings");
    }
  }

  function setTopMeta(text, dotClass) {
    var dot = $("spConnDot");
    var txt = $("spTopStatus");
    if (dot) {
      dot.className = "sp-conn-dot" + (dotClass ? " " + dotClass : "");
      dot.classList.toggle("hidden", !dotClass);
    }
    if (txt) txt.textContent = text || "";
  }

  // ── Part Picker Renderer ────────────────────────────────────
  function renderPartPicker(containerEl, metaEl, selectedIds, editable, onToggle) {
    if (!containerEl) return;
    var active = normalizeStageIds(selectedIds);
    if (metaEl) metaEl.textContent = partsSummaryText(active);
    containerEl.innerHTML = STAGES.map(function (st) {
      var isOn = active.indexOf(st.id) > -1;
      var typeLabel = st.mode === "type" ? "type" : (st.variant === "spell" ? "3 chips" : "chips");
      return (
        '<button type="button" class="sp-part-opt' + (isOn ? " is-on" : "") + '" data-part-id="' + st.id + '"' +
          (editable ? "" : " disabled") +
          ' aria-pressed="' + (isOn ? "true" : "false") + '">' +
          '<div class="sp-part-opt-top">' +
            "<span>Part " + st.part + "</span>" +
            '<span class="sp-part-check">✓</span>' +
          "</div>" +
          '<div class="sp-part-opt-name">' + esc(st.shortTitle) + "</div>" +
          '<div class="sp-part-opt-meta">' + (st.itemsPerGame || st.items.length) + " · " + typeLabel + "</div>" +
        "</button>"
      );
    }).join("");

    if (editable) {
      containerEl.querySelectorAll(".sp-part-opt").forEach(function (btn) {
        btn.addEventListener("click", function () {
          var id = btn.dataset.partId;
          var next = active.slice();
          var pos = next.indexOf(id);
          if (pos > -1) {
            if (next.length <= 1) {
              showToast("Keep at least 1 part selected", true);
              return;
            }
            next.splice(pos, 1);
          } else {
            next.push(id);
          }
          if (window.SpAudio) window.SpAudio.click();
          onToggle(normalizeStageIds(next));
        });
      });
    }
  }

  // ── Shared Sentence / Typing / Dots Rendering ───────────────
  function renderParentQuestion(text) {
    var box = $("spParentQ");
    var txt = $("spParentQTxt");
    if (!box || !txt) return;
    if (text) {
      txt.textContent = text;
      box.classList.remove("hidden");
    } else {
      box.classList.add("hidden");
      txt.textContent = "";
    }
  }

  function renderSentenceHtml(before, after, blankText, blankState) {
    var cls = "sp-blank";
    if (!blankText) cls += " is-empty";
    else {
      cls += " is-filled";
      if (blankState === "good") cls += " is-good";
      else if (blankState === "bad") cls += " is-bad";
    }
    var safeVal = blankText ? esc(blankText) : "";
    return esc(before || "") + '<span class="' + cls + '">' + safeVal + "</span>" + esc(after || "");
  }

  function renderSpellHtml(base, ansText, ansState) {
    var ansCls = "sp-spell-ans" + (ansState === "bad" ? " is-bad" : "");
    return (
      '<div class="sp-spell-verb">' +
        '<span class="sp-spell-cue">he / she / it →</span>' +
        '<span class="sp-spell-base">' + esc(base || "") + "</span>" +
        '<span class="' + ansCls + '">' + (ansText ? esc(ansText) : "") + "</span>" +
      "</div>"
    );
  }

  function renderTypingSentence(container, q, values, results, disabled, onSubmit) {
    var html = "";
    for (var i = 0; i < q.segments.length; i++) {
      html += esc(q.segments[i]);
      if (i < q.blanks.length) {
        var b = q.blanks[i];
        var val = values && values[i] != null ? values[i] : "";
        var cls = "sp-blank-input " + inputWidthClass(b.hint);
        if (results) {
          cls += results[i] ? " is-good" : " is-bad";
        }
        html +=
          '<span class="sp-blank-group">' +
            '<input type="text" class="' + cls + '" data-blank-idx="' + i + '" value="' + esc(val) + '"' +
              ' autocomplete="off" autocorrect="off" autocapitalize="none" spellcheck="false"' +
              ' placeholder="…" aria-label="Blank ' + (i + 1) + ' (' + esc(b.hint) + ')"' +
              (disabled ? " disabled" : "") + " />" +
            '<span class="sp-verb-hint">(' + esc(b.hint) + ")</span>" +
          "</span>";
      }
    }
    container.innerHTML = html;

    if (!disabled) {
      var inputs = Array.from(container.querySelectorAll(".sp-blank-input"));
      inputs.forEach(function (inp, idx) {
        inp.addEventListener("keydown", function (e) {
          if (e.key === "Enter") {
            e.preventDefault();
            if (idx + 1 < inputs.length) {
              inputs[idx + 1].focus({ preventScroll: true });
            } else if (typeof onSubmit === "function") {
              onSubmit();
            }
          }
        });
      });
      if (inputs.length && window.innerWidth > 640) {
        setTimeout(function () {
          try { inputs[0].focus({ preventScroll: true }); } catch (e) {}
        }, 120);
      }
    }
  }

  function collectTypedValues() {
    return Array.from(document.querySelectorAll("#spSentenceText .sp-blank-input")).map(function (inp) {
      return inp.value;
    });
  }

  function renderDots(el, total, currentIdx, history) {
    if (!el) return;
    if (total > 15) {
      el.style.display = "block";
      var doneCount = 0;
      for (var d = 0; d < total; d++) {
        if (history[d] === "done" || history[d] === "wrong") doneCount += 1;
      }
      var pct = Math.min(1, Math.max(doneCount, currentIdx) / Math.max(1, total));
      el.innerHTML =
        '<div class="sp-long-prog"><span style="transform:scaleX(' + pct.toFixed(4) + ')"></span></div>';
      return;
    }
    el.style.display = "";
    var html = "";
    for (var i = 0; i < total; i++) {
      var cls = "sp-q-dot";
      if (history[i] === "done") cls += " done";
      else if (history[i] === "wrong") cls += " wrong";
      else if (i === currentIdx) cls += " current";
      html += '<span class="' + cls + '"></span>';
    }
    el.innerHTML = html;
  }

  function spawnFloatPts(points) {
    var card = $("spSentenceCard");
    if (!card || !points) return;
    var old = card.querySelector(".sp-float-pts");
    if (old) old.remove();
    var div = document.createElement("div");
    div.className = "sp-float-pts";
    div.textContent = "+" + points;
    card.appendChild(div);
    setTimeout(function () { if (div.parentNode) div.remove(); }, 1000);
  }

  function showPartIntro(stageObj, stepIdx, totalSteps, onDone) {
    if (onIntroTimer) {
      clearTimeout(onIntroTimer);
      onIntroTimer = null;
    }
    onIntroActive = true;
    $("spIntroNum").textContent =
      totalSteps > 1
        ? "Part " + stageObj.part + " · Round " + (stepIdx + 1) + " of " + totalSteps
        : "Part " + stageObj.part;
    $("spIntroTitle").textContent = stageObj.title;
    $("spIntroDesc").textContent = stageObj.instruction;
    var bar = $("spIntroBarFill");
    if (bar) {
      bar.style.animation = "none";
      void bar.offsetWidth;
      bar.style.animation = "";
    }
    showScreen("screenPartIntro");
    setTopMeta("Part " + stageObj.part + " · " + stageObj.shortTitle, mode === "online" ? "live" : "");
    if (window.SpAudio) window.SpAudio.stageIntro();

    onIntroTimer = setTimeout(function () {
      onIntroTimer = null;
      onIntroActive = false;
      if (typeof onDone === "function") onDone();
    }, 1450);
  }

  // ── Timer Bar Animation ─────────────────────────────────────
  function stopTimerLoop() {
    if (timerRaf) {
      cancelAnimationFrame(timerRaf);
      timerRaf = null;
    }
    lastTickSec = -1;
  }

  function startTimerLoop(endsAtMs, totalSec, onExpire) {
    stopTimerLoop();
    var fill = $("spTimerFill");
    var read = $("spTimerText");
    if (!totalSec || totalSec <= 0) {
      if (fill) {
        fill.style.transform = "scaleX(1)";
        fill.classList.remove("low");
      }
      if (read) {
        read.textContent = "∞";
        read.classList.remove("low");
      }
      return;
    }
    function frame() {
      var now = Date.now();
      var remMs = Math.max(0, endsAtMs - now);
      var ratio = Math.min(1, remMs / (totalSec * 1000));
      var remSec = Math.ceil(remMs / 1000);
      if (fill) {
        fill.style.transform = "scaleX(" + ratio.toFixed(4) + ")";
        fill.classList.toggle("low", remSec <= 3 && remMs > 0);
      }
      if (read) {
        read.textContent = remSec + "s";
        read.classList.toggle("low", remSec <= 3 && remMs > 0);
      }
      if (remSec <= 3 && remSec > 0 && remSec !== lastTickSec) {
        lastTickSec = remSec;
        if (window.SpAudio) window.SpAudio.tick(remSec === 1);
      }
      if (remMs <= 0) {
        stopTimerLoop();
        if (typeof onExpire === "function") onExpire();
        return;
      }
      timerRaf = requestAnimationFrame(frame);
    }
    timerRaf = requestAnimationFrame(frame);
  }

  // ── Offline Setup ───────────────────────────────────────────
  function renderOfflineSetup() {
    var segSolo = $("offModeSolo");
    var segParty = $("offModeParty");
    if (segSolo) segSolo.classList.toggle("active", offSubMode === "solo");
    if (segParty) segParty.classList.toggle("active", offSubMode === "party");

    var partyWrap = $("offRosterWrap");
    if (partyWrap) partyWrap.classList.toggle("hidden", offSubMode !== "party");

    var best = getBestSolo();
    var bestEl = $("offBestNote");
    if (bestEl) {
      bestEl.textContent = best > 0 ? "Best solo: " + best + " pts" : partsSummaryText(offStageIds);
    }

    renderPartPicker(
      $("offPartPicker"),
      $("offPartsMeta"),
      offStageIds,
      true,
      function (nextIds) {
        offStageIds = nextIds;
        saveStageIds();
        renderOfflineSetup();
      }
    );

    var timerSeg = $("offTimerSeg");
    if (timerSeg) {
      timerSeg.querySelectorAll("button").forEach(function (b) {
        b.classList.toggle("active", Number(b.dataset.sec) === offTimeLimit);
      });
    }

    $("offPlayerCount").textContent = offRoster.length + " / " + MAX_PLAYERS;
    var list = $("offRosterList");
    if (list) {
      list.innerHTML = offRoster
        .map(function (name, idx) {
          return (
            '<div class="sp-roster-item">' +
              '<span class="sp-avatar" style="background:' + colorFor(name + idx) + '">' + esc(initials(name)) + "</span>" +
              '<span class="sp-roster-name">' + esc(name) + "</span>" +
              (offRoster.length > 2
                ? '<button type="button" class="sp-roster-del" data-del="' + idx + '" aria-label="Remove ' + esc(name) + '">×</button>'
                : "") +
            "</div>"
          );
        })
        .join("");
      list.querySelectorAll("[data-del]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          var i = Number(btn.dataset.del);
          if (offRoster.length > 2) {
            offRoster.splice(i, 1);
            saveRoster();
            renderOfflineSetup();
            if (window.SpAudio) window.SpAudio.click();
          }
        });
      });
    }
    var addBtn = $("offAddPlayerBtn");
    if (addBtn) addBtn.disabled = offRoster.length >= MAX_PLAYERS;
  }

  function addOfflinePlayer() {
    var inp = $("offPlayerInput");
    if (!inp) return;
    if (offRoster.length >= MAX_PLAYERS) {
      showToast("Maximum 10 players reached", true);
      return;
    }
    var raw = inp.value.trim();
    var name = raw || "Player " + (offRoster.length + 1);
    offRoster.push(name.slice(0, 18));
    inp.value = "";
    saveRoster();
    renderOfflineSetup();
    if (window.SpAudio) window.SpAudio.join();
  }

  // ── Offline Game Engine ─────────────────────────────────────
  function createOfflineGame() {
    var selectedIds = normalizeStageIds(offStageIds);
    var chosenStages = STAGES.filter(function (st) { return selectedIds.indexOf(st.id) > -1; });
    var names = offSubMode === "solo" ? ["You"] : offRoster.slice(0, MAX_PLAYERS);
    var players = names.map(function (name, i) {
      return {
        id: "p" + i,
        displayName: name,
        totalPoints: 0,
        totalCorrect: 0,
        totalAnswered: 0,
        streak: 0,
        bestStreak: 0,
        stagePoints: chosenStages.map(function () { return 0; }),
        stageCorrect: chosenStages.map(function () { return 0; }),
      };
    });
    var stages = chosenStages.map(function (st) {
      var rawItems = pickOfflineStageItems(st);
      var followUpCount = rawItems.filter(function (it) { return !!it.followUp; }).length;
      var polarities = buildPolarities(followUpCount);
      var pIdx = 0;

      var questions = rawItems.map(function (it) {
        var followUp = it.followUp
          ? (st.mode === "type"
              ? buildTypeFollowUp(it.followUp, polarities[pIdx++])
              : buildChipFollowUp(it.followUp, polarities[pIdx++]))
          : null;

        if (st.mode === "type") {
          return {
            mode: "type",
            label: it.label || "",
            segments: it.segments.slice(),
            blanks: it.blanks.map(function (b) {
              return { hint: b.hint, answer: b.answer, accept: (b.accept || [b.answer]).map(normalizeTyped) };
            }),
            followUp: followUp,
          };
        }
        var opts = it.options.length === 2 ? shufflePair(it.options) : shuffle(it.options);
        return {
          mode: "chips",
          variant: st.variant || null,
          base: it.base || null,
          rule: it.rule || null,
          before: it.before || "",
          after: it.after || "",
          options: opts,
          answer: it.answer,
          correctIndex: opts.indexOf(it.answer),
          form: it.form || null,
          followUp: followUp,
        };
      });

      return {
        id: st.id,
        part: st.part,
        mode: st.mode,
        variant: st.variant || null,
        title: st.title,
        shortTitle: st.shortTitle,
        instruction: st.instruction,
        maxCorrect: questions.reduce(function (a, q) { return a + 1 + (q.followUp ? 1 : 0); }, 0),
        questions: questions,
      };
    });

    var firstLimit = effectiveTimeLimit(offTimeLimit, stages[0].mode, "question");
    return {
      isSolo: offSubMode === "solo",
      baseTimeLimit: offTimeLimit,
      currentTimeLimit: firstLimit,
      totalQuestionsInGame: stages.reduce(function (a, s) { return a + s.questions.length; }, 0),
      totalPromptsInGame: stages.reduce(function (a, s) { return a + s.maxCorrect; }, 0),
      players: players,
      stages: stages,
      stageIndex: 0,
      questionIndex: 0,
      step: "question", // question | followup
      turnPlayerIndex: 0,
      roundAnswers: {},
      phase: "playing", // playing | handoff | reveal | stage-summary | finished
      dotHistory: [],
      qStartedAt: Date.now(),
      qEndsAt: firstLimit > 0 ? Date.now() + firstLimit * 1000 : 0,
    };
  }

  function activeOfflinePrompt() {
    if (!offGame) return null;
    var q = offGame.stages[offGame.stageIndex].questions[offGame.questionIndex];
    if (!q) return null;
    return offGame.step === "followup" && q.followUp ? q.followUp : q;
  }

  function startOfflineGame() {
    mode = "offline";
    if (offAdvanceTimer) { clearTimeout(offAdvanceTimer); offAdvanceTimer = null; }
    offGame = createOfflineGame();
    var st = offGame.stages[0];
    showPartIntro(st, 0, offGame.stages.length, function () {
      beginOfflinePrompt(false);
    });
  }

  function beginOfflinePrompt(needsHandoff) {
    if (!offGame) return;
    var st = offGame.stages[offGame.stageIndex];
    var prompt = activeOfflinePrompt();
    var lim = effectiveTimeLimit(offGame.baseTimeLimit, st.mode, offGame.step);
    offGame.currentTimeLimit = lim;
    offGame.turnPlayerIndex = 0;
    offGame.roundAnswers = {};
    offGame.qStartedAt = Date.now();
    offGame.qEndsAt = lim > 0 ? Date.now() + lim * 1000 : 0;
    offGame.phase = needsHandoff && !offGame.isSolo ? "handoff" : "playing";
    showScreen("screenGame");
    renderOfflineGame(true);
    if (offGame.phase === "playing" && prompt) {
      startTimerLoop(offGame.qEndsAt, lim, function () {
        if (prompt.mode === "type") submitOfflineTyped(true);
        else submitOfflineAnswer(-1);
      });
    }
  }

  function offlineRankings(stageIdx, sortByStage) {
    var rows = offGame.players.map(function (p) {
      return {
        playerId: p.id,
        displayName: p.displayName,
        totalPoints: p.totalPoints,
        totalCorrect: p.totalCorrect,
        totalAnswered: p.totalAnswered,
        stagePoints: p.stagePoints[stageIdx] || 0,
        stageCorrect: p.stageCorrect[stageIdx] || 0,
        streak: p.streak,
        bestStreak: p.bestStreak,
        answered: !!offGame.roundAnswers[p.id],
      };
    });
    if (sortByStage) {
      rows.sort(function (a, b) {
        return (
          b.stagePoints - a.stagePoints ||
          b.totalPoints - a.totalPoints ||
          b.stageCorrect - a.stageCorrect ||
          a.displayName.localeCompare(b.displayName)
        );
      });
    } else {
      rows.sort(function (a, b) {
        return (
          b.totalPoints - a.totalPoints ||
          b.totalCorrect - a.totalCorrect ||
          b.bestStreak - a.bestStreak ||
          a.displayName.localeCompare(b.displayName)
        );
      });
    }
    return rows.map(function (r, idx) {
      r.rank = idx + 1;
      return r;
    });
  }

  function finalizeOfflineTurn(p, correct, answerDetail, timedOut) {
    var stIdx = offGame.stageIndex;
    var st = offGame.stages[stIdx];
    var q = st.questions[offGame.questionIndex];
    var ms = Math.max(0, Date.now() - offGame.qStartedAt);
    var lim = offGame.currentTimeLimit;
    var pts = 0;

    p.totalAnswered += 1;
    if (correct) {
      p.streak += 1;
      if (p.streak > p.bestStreak) p.bestStreak = p.streak;
      var windowMs = lim > 0 ? lim * 1000 : 20000;
      var speedRatio = lim > 0 ? Math.max(0, 1 - Math.min(ms, windowMs) / windowMs) : 0.6;
      var speedBonus = Math.round(POINTS_SPEED_MAX * speedRatio);
      var streakBonus = Math.min(POINTS_STREAK_CAP, (p.streak - 1) * POINTS_STREAK_STEP);
      pts = POINTS_BASE + speedBonus + streakBonus;
      p.totalPoints += pts;
      p.totalCorrect += 1;
      p.stagePoints[stIdx] += pts;
      p.stageCorrect[stIdx] += 1;
    } else {
      p.streak = 0;
    }

    offGame.roundAnswers[p.id] = Object.assign({
      correct: correct,
      points: pts,
      ms: ms,
      timedOut: !!timedOut,
    }, answerDetail);

    if (offGame.isSolo) {
      offGame.phase = "reveal";
      if (offGame.step === "followup" || !q.followUp) {
        offGame.dotHistory[offGame.questionIndex] = correct ? "done" : "wrong";
      }
      if (correct) {
        if (window.SpAudio) window.SpAudio.correct(p.streak);
        spawnFloatPts(pts);
        if (p.streak === 5 || p.streak === 10 || p.streak === 15) burstConfetti(50);
      } else {
        if (window.SpAudio) window.SpAudio.wrong();
      }
      renderOfflineGame(false);
      var hasFollow = offGame.step === "question" && !!q.followUp;
      var waitMs = hasFollow ? 900 : (st.mode === "type" ? 1850 : 1200);
      offAdvanceTimer = setTimeout(advanceOffline, waitMs);
      return;
    }

    if (window.SpAudio) window.SpAudio.chipTap();
    if (offGame.turnPlayerIndex + 1 < offGame.players.length) {
      offGame.turnPlayerIndex += 1;
      offGame.phase = "handoff";
      renderOfflineGame(false);
    } else {
      offGame.phase = "reveal";
      var anyRight = offGame.players.some(function (pl) {
        return offGame.roundAnswers[pl.id] && offGame.roundAnswers[pl.id].correct;
      });
      if (offGame.step === "followup" || !q.followUp) {
        offGame.dotHistory[offGame.questionIndex] = anyRight ? "done" : "wrong";
      }
      if (window.SpAudio) {
        if (anyRight) window.SpAudio.correct(2);
        else window.SpAudio.wrong();
      }
      renderOfflineGame(false);
    }
  }

  function submitOfflineAnswer(choiceIdx) {
    if (!offGame || offGame.phase !== "playing") return;
    stopTimerLoop();
    var prompt = activeOfflinePrompt();
    var p = offGame.players[offGame.turnPlayerIndex];
    var timedOut = choiceIdx < 0 || choiceIdx >= prompt.options.length;
    var correct = !timedOut && choiceIdx === prompt.correctIndex;
    finalizeOfflineTurn(p, correct, { choice: choiceIdx }, timedOut);
  }

  function submitOfflineTyped(timedOut) {
    if (!offGame || offGame.phase !== "playing") return;
    var prompt = activeOfflinePrompt();
    var vals = collectTypedValues();
    if (!timedOut && vals.some(function (v) { return !v.trim(); })) {
      showToast("Fill in every blank first", true);
      var empty = Array.from(document.querySelectorAll("#spSentenceText .sp-blank-input")).find(function (el) { return !el.value.trim(); });
      if (empty) empty.focus({ preventScroll: true });
      return;
    }
    stopTimerLoop();
    var p = offGame.players[offGame.turnPlayerIndex];
    var blankResults = prompt.blanks.map(function (b, idx) {
      var norm = normalizeTyped(vals[idx] || "");
      return norm.length > 0 && b.accept.indexOf(norm) > -1;
    });
    var correct = blankResults.every(Boolean);
    finalizeOfflineTurn(p, correct, { inputs: vals, blankResults: blankResults }, !!timedOut);
  }

  function unlockOfflineHandoff() {
    if (!offGame || offGame.phase !== "handoff") return;
    var st = offGame.stages[offGame.stageIndex];
    var prompt = activeOfflinePrompt();
    var lim = effectiveTimeLimit(offGame.baseTimeLimit, st.mode, offGame.step);
    offGame.currentTimeLimit = lim;
    offGame.phase = "playing";
    offGame.qStartedAt = Date.now();
    offGame.qEndsAt = lim > 0 ? Date.now() + lim * 1000 : 0;
    if (window.SpAudio) window.SpAudio.click();
    renderOfflineGame(true);
    startTimerLoop(offGame.qEndsAt, lim, function () {
      if (prompt.mode === "type") submitOfflineTyped(true);
      else submitOfflineAnswer(-1);
    });
  }

  function advanceOffline() {
    if (!offGame) return;
    if (offAdvanceTimer) { clearTimeout(offAdvanceTimer); offAdvanceTimer = null; }
    stopTimerLoop();
    var st = offGame.stages[offGame.stageIndex];
    var q = st.questions[offGame.questionIndex];

    // Step 1 → Step 2 (Short Answer) on the same question!
    if (offGame.step === "question" && q && q.followUp) {
      offGame.step = "followup";
      beginOfflinePrompt(!offGame.isSolo);
      return;
    }

    offGame.step = "question";
    if (offGame.questionIndex + 1 < st.questions.length) {
      offGame.questionIndex += 1;
      beginOfflinePrompt(!offGame.isSolo);
      return;
    }
    if (offGame.stageIndex + 1 < offGame.stages.length) {
      offGame.phase = "stage-summary";
      var nextSt = offGame.stages[offGame.stageIndex + 1];
      if (window.SpAudio) window.SpAudio.stageClear();
      renderRankingsScreen({
        title: "Part " + st.part + " Rankings",
        subtitle: st.title + " complete · Next up: " + nextSt.title,
        eyebrow: "End of Part " + st.part,
        rankings: offlineRankings(offGame.stageIndex, true),
        stageMaxCorrect: st.maxCorrect,
        totalMaxCorrect: offGame.totalPromptsInGame,
        isFinal: false,
        isSolo: offGame.isSolo,
        canControl: true,
        nextPartLabel: "Start Part " + nextSt.part + " (" + nextSt.shortTitle + ") →",
        myPlayerId: offGame.isSolo ? "p0" : null,
      });
      return;
    }
    offGame.phase = "finished";
    if (offGame.isSolo) setBestSolo(offGame.players[0].totalPoints);
    if (window.SpAudio) window.SpAudio.victory();
    burstConfetti(110);
    renderRankingsScreen({
      title: offGame.isSolo ? "Challenge Complete!" : "Final Standings",
      subtitle: "All " + offGame.totalQuestionsInGame + " items finished across " + offGame.stages.length + (offGame.stages.length === 1 ? " part." : " parts."),
      eyebrow: "Simple Present · Final Results",
      rankings: offlineRankings(offGame.stageIndex, false),
      stageMaxCorrect: st.maxCorrect,
      totalMaxCorrect: offGame.totalPromptsInGame,
      isFinal: true,
      isSolo: offGame.isSolo,
      canControl: true,
      myPlayerId: offGame.isSolo ? "p0" : null,
    });
  }

  function startOfflineNextStage() {
    if (!offGame || offGame.phase !== "stage-summary") return;
    offGame.stageIndex += 1;
    offGame.questionIndex = 0;
    offGame.step = "question";
    offGame.dotHistory = [];
    offGame.phase = "playing";
    var st = offGame.stages[offGame.stageIndex];
    showPartIntro(st, offGame.stageIndex, offGame.stages.length, function () {
      beginOfflinePrompt(!offGame.isSolo);
    });
  }

  function renderOfflineGame(animateSwap) {
    if (!offGame) return;
    var st = offGame.stages[offGame.stageIndex];
    var q = st.questions[offGame.questionIndex];
    var prompt = activeOfflinePrompt();
    var isFollowUp = offGame.step === "followup" && !!q.followUp;
    var activePlayer = offGame.players[offGame.turnPlayerIndex];
    var isTyping = prompt.mode === "type";

    $("spArena").classList.toggle("is-solo", offGame.isSolo);
    $("spStandingsPanel").classList.toggle("hidden", offGame.isSolo);

    setTopMeta("Part " + st.part + " · " + (isFollowUp ? "Short Answer" : st.shortTitle), "");
    $("spStageLabel").innerHTML =
      '<span class="hi">Part ' + st.part + "</span> · " +
      (isFollowUp ? "Short Answer" : esc(st.shortTitle)) +
      " · " + (offGame.questionIndex + 1) + "/" + st.questions.length;

    renderDots($("spQDots"), st.questions.length, offGame.questionIndex, offGame.dotHistory);

    var card = $("spSentenceCard");
    if (animateSwap && !isFollowUp) {
      card.classList.remove("swap-in");
      void card.offsetWidth;
      card.classList.add("swap-in");
    }

    renderParentQuestion(isFollowUp ? completedQuestionText(q) : "");

    var isSpell = prompt.variant === "spell";
    var helperText = offGame.isSolo
      ? (isFollowUp ? "Now complete the short answer" : (isTyping ? "Write the correct verb form" : (isSpell ? "Choose the third-person form" : "Tap the verb that fits")))
      : activePlayer.displayName + "'s turn (" + (offGame.turnPlayerIndex + 1) + "/" + offGame.players.length + ")";
    $("spQHelperLeft").textContent = helperText;

    var streakEl = $("spStreakFlag");
    var streakVal = activePlayer ? activePlayer.streak : 0;
    if (streakVal >= 2) {
      streakEl.textContent = streakVal + "× streak";
      streakEl.classList.remove("hidden", "pop");
      void streakEl.offsetWidth;
      streakEl.classList.add("pop");
    } else {
      streakEl.classList.add("hidden");
    }

    var handoff = $("spHandoff");
    if (offGame.phase === "handoff") {
      handoff.classList.remove("hidden");
      $("spHandoffTitle").textContent = "Pass to " + activePlayer.displayName;
      $("spHandoffSub").textContent = isFollowUp
        ? "Short answer for question " + (offGame.questionIndex + 1) + " · Choices stay secret."
        : "Sentence " + (offGame.questionIndex + 1) + " of " + st.questions.length + " · Choices stay secret until everyone answers.";
    } else {
      handoff.classList.add("hidden");
    }

    var typeLbl = $("spTypeLabel");
    var sentenceEl = $("spSentenceText");
    var chipsWrap = $("spChips");
    var typeActs = $("spTypeActions");
    var isOpen = offGame.phase === "playing";
    var myAns = offGame.isSolo ? offGame.roundAnswers.p0 : null;

    sentenceEl.classList.toggle("is-followup", isFollowUp && animateSwap);

    if (isTyping) {
      chipsWrap.classList.add("hidden");
      typeLbl.classList.remove("hidden");
      typeLbl.textContent = prompt.label || (isFollowUp ? "Short Answer" : "Write the Verb");
      sentenceEl.classList.add("is-typing");

      if (offGame.phase === "reveal") {
        typeActs.classList.add("hidden");
        var showVals = offGame.isSolo && myAns ? myAns.inputs : prompt.blanks.map(function (b) { return b.answer; });
        var showRes = offGame.isSolo && myAns ? myAns.blankResults : prompt.blanks.map(function () { return true; });
        renderTypingSentence(sentenceEl, prompt, showVals, showRes, true);
      } else if (animateSwap || !sentenceEl.querySelector(".sp-blank-input")) {
        typeActs.classList.toggle("hidden", !isOpen);
        renderTypingSentence(sentenceEl, prompt, null, null, !isOpen, function () {
          submitOfflineTyped(false);
        });
      } else {
        typeActs.classList.toggle("hidden", !isOpen);
      }
    } else {
      typeLbl.classList.add("hidden");
      typeActs.classList.add("hidden");
      chipsWrap.classList.remove("hidden");
      chipsWrap.classList.toggle("is-3", prompt.options.length === 3);
      sentenceEl.classList.remove("is-typing");

      var blankText = "";
      var blankState = "";
      if (offGame.phase === "reveal") {
        blankText = prompt.answer;
        blankState = offGame.isSolo ? (myAns && myAns.correct ? "good" : "bad") : "good";
      }
      sentenceEl.innerHTML = isSpell
        ? renderSpellHtml(prompt.base, blankText, blankState)
        : renderSentenceHtml(prompt.before, prompt.after, blankText, blankState);

      chipsWrap.innerHTML = prompt.options
        .map(function (opt, idx) {
          var cls = "sp-chip";
          if (offGame.phase === "reveal") {
            if (idx === prompt.correctIndex) cls += " is-good";
            else if (offGame.isSolo && myAns && myAns.choice === idx && !myAns.correct) cls += " is-bad";
            else cls += " is-dim";
          }
          return (
            '<button type="button" class="' + cls + '" data-choice="' + idx + '"' +
              (isOpen ? "" : " disabled") + ">" +
              '<span class="sp-chip-key">' + (idx + 1) + "</span>" +
              "<span>" + esc(opt) + "</span>" +
            "</button>"
          );
        })
        .join("");
      if (isOpen) {
        chipsWrap.querySelectorAll(".sp-chip").forEach(function (btn) {
          btn.addEventListener("click", function () {
            submitOfflineAnswer(Number(btn.dataset.choice));
          });
        });
      }
    }

    var fb = $("spFeedback");
    fb.className = "sp-feedback-bar";
    var ruleSuffix = prompt.rule ? " · " + prompt.rule : "";
    if (offGame.phase === "reveal") {
      var ansStr = isTyping ? prompt.blanks.map(function (b) { return b.answer; }).join(" / ") : prompt.answer;
      if (offGame.isSolo) {
        if (myAns && myAns.correct) {
          fb.classList.add("good");
          fb.textContent = "Correct! +" + myAns.points + " pts" + ruleSuffix;
        } else if (myAns && myAns.timedOut) {
          fb.classList.add("bad");
          fb.textContent = "Time's up · Answer: " + ansStr + ruleSuffix;
        } else {
          fb.classList.add("bad");
          fb.textContent = "Answer: " + ansStr + ruleSuffix;
        }
      } else {
        var rightNames = offGame.players
          .filter(function (pl) { return offGame.roundAnswers[pl.id] && offGame.roundAnswers[pl.id].correct; })
          .map(function (pl) { return pl.displayName; });
        fb.classList.add("good");
        fb.textContent =
          rightNames.length > 0
            ? "Answer: " + ansStr + ruleSuffix + " · Correct: " + rightNames.join(", ")
            : "Answer: " + ansStr + ruleSuffix + " · No one got it this round";
      }
    } else {
      fb.classList.add("info");
      fb.textContent = isTyping
        ? "Press Enter after typing to check"
        : (offGame.isSolo
            ? (prompt.options.length === 3 ? "Press 1, 2, or 3 on keyboard" : "Press 1 or 2 on keyboard")
            : "Tap your choice to lock it in");
    }

    var nextBtn = $("spNextBtn");
    var turnNote = $("spTurnNote");
    if (offGame.phase === "reveal") {
      nextBtn.classList.remove("hidden");
      if (!isFollowUp && q.followUp) {
        nextBtn.textContent = "Short Answer →";
      } else if (offGame.questionIndex + 1 === st.questions.length) {
        nextBtn.textContent = offGame.stageIndex + 1 < offGame.stages.length ? "See Part Rankings →" : "Final Standings →";
      } else {
        nextBtn.textContent = "Next Sentence →";
      }
      turnNote.textContent = offGame.isSolo
        ? "Score: " + offGame.players[0].totalPoints + " pts"
        : "Everyone answered";
    } else {
      nextBtn.classList.add("hidden");
      turnNote.textContent = offGame.isSolo
        ? "Score: " + offGame.players[0].totalPoints + " pts"
        : "Up to 10 players · Pass & Play";
    }

    if (!offGame.isSolo) {
      var ranks = offlineRankings(offGame.stageIndex, false);
      renderLiveStandings(ranks, activePlayer.id, Object.keys(offGame.roundAnswers).length, offGame.players.length);
    }
  }

  function renderLiveStandings(rankings, highlightId, answeredCount, totalCount) {
    $("spStandingsCount").textContent = answeredCount + "/" + totalCount;
    var list = $("spLiveList");
    if (!list) return;
    list.innerHTML = rankings
      .slice(0, MAX_PLAYERS)
      .map(function (r) {
        var cls = "sp-live-row";
        if (highlightId && r.playerId === highlightId) cls += " is-me";
        if (r.answered) cls += " is-answered";
        return (
          '<div class="' + cls + '">' +
            '<span class="sp-live-rank">' + (r.answered ? "✓" : r.rank) + "</span>" +
            '<span class="sp-live-name">' + esc(r.displayName) + "</span>" +
            '<span class="sp-live-pts">' + r.totalPoints + "</span>" +
          "</div>"
        );
      })
      .join("");
  }

  // ── Shared Rankings / Podium Screen ─────────────────────────
  function renderRankingsScreen(cfg) {
    stopTimerLoop();
    $("spRankEyebrow").textContent = cfg.eyebrow;
    $("spRankTitle").textContent = cfg.title;
    $("spRankSub").textContent = cfg.subtitle;

    var stQ = cfg.stageMaxCorrect || 10;
    var totQ = cfg.totalMaxCorrect || 30;
    var podium = $("spPodium");
    var rest = $("spRankRest");
    var soloBox = $("spSoloStats");

    if (cfg.isSolo && cfg.rankings.length) {
      var me = cfg.rankings[0];
      podium.classList.add("hidden");
      rest.classList.add("hidden");
      soloBox.classList.remove("hidden");
      var accTotal = cfg.isFinal ? totQ : stQ;
      var accVal = cfg.isFinal ? me.totalCorrect : me.stageCorrect;
      var ptsVal = cfg.isFinal ? me.totalPoints : me.stagePoints;
      soloBox.innerHTML =
        '<div class="sp-stat-box"><div class="sp-stat-val">' + ptsVal + '</div><div class="sp-stat-lbl">' + (cfg.isFinal ? "Total Pts" : "Part Pts") + "</div></div>" +
        '<div class="sp-stat-box"><div class="sp-stat-val">' + accVal + "/" + accTotal + '</div><div class="sp-stat-lbl">Correct</div></div>' +
        '<div class="sp-stat-box"><div class="sp-stat-val">' + me.bestStreak + '</div><div class="sp-stat-lbl">Best Streak</div></div>';
    } else {
      soloBox.classList.add("hidden");
      podium.classList.remove("hidden");
      var top3 = cfg.rankings.slice(0, 3);
      podium.innerHTML = top3
        .map(function (r, idx) {
          var rClass = idx === 0 ? "r1" : idx === 1 ? "r2" : "r3";
          var pts = cfg.isFinal ? r.totalPoints : r.stagePoints;
          var corr = cfg.isFinal ? r.totalCorrect + "/" + totQ : r.stageCorrect + "/" + stQ;
          return (
            '<div class="sp-podium-slot ' + rClass + '">' +
              '<div class="sp-podium-badge">' + (idx + 1) + "</div>" +
              '<div class="sp-podium-name">' + esc(r.displayName) + "</div>" +
              '<div class="sp-podium-pts">' + pts + "</div>" +
              '<div class="sp-podium-sub">' + corr + (cfg.isFinal ? "" : " · Total " + r.totalPoints) + "</div>" +
            "</div>"
          );
        })
        .join("");

      var others = cfg.rankings.slice(3, MAX_PLAYERS);
      if (others.length) {
        rest.classList.remove("hidden");
        rest.innerHTML = others
          .map(function (r, i) {
            var isMe = cfg.myPlayerId && r.playerId === cfg.myPlayerId;
            var pts = cfg.isFinal ? r.totalPoints : r.stagePoints;
            var corr = cfg.isFinal ? r.totalCorrect + "/" + totQ : r.stageCorrect + "/" + stQ;
            return (
              '<div class="sp-rank-row' + (isMe ? " is-me" : "") + '" style="animation-delay:' + (i * 40) + 'ms">' +
                '<span class="sp-rank-num">#' + r.rank + "</span>" +
                '<span class="sp-rank-name">' + esc(r.displayName) + "</span>" +
                '<span class="sp-rank-score">' + pts + "<small>" + corr + "</small></span>" +
              "</div>"
            );
          })
          .join("");
      } else {
        rest.classList.add("hidden");
        rest.innerHTML = "";
      }
    }

    var acts = $("spRankActions");
    if (!cfg.isFinal) {
      if (cfg.canControl) {
        acts.innerHTML =
          '<button type="button" class="sp-btn sp-btn-primary" id="spNextPartBtn">' + esc(cfg.nextPartLabel) + "</button>";
        $("spNextPartBtn").addEventListener("click", function () {
          if (window.SpAudio) window.SpAudio.click();
          if (mode === "offline") startOfflineNextStage();
          else if (socket) socket.emit("sp:nextStage");
        });
      } else {
        acts.innerHTML = '<span class="sp-wait-note">Waiting for the host to start the next part…</span>';
      }
    } else {
      if (mode === "offline") {
        acts.innerHTML =
          '<button type="button" class="sp-btn sp-btn-primary" id="spPlayAgainBtn">Play Again</button>' +
          '<button type="button" class="sp-btn" id="spSetupAgainBtn">Parts &amp; Players</button>' +
          '<button type="button" class="sp-btn sp-btn-ghost" id="spBackModesBtn">Modes</button>';
        $("spPlayAgainBtn").addEventListener("click", function () {
          if (window.SpAudio) window.SpAudio.click();
          startOfflineGame();
        });
        $("spSetupAgainBtn").addEventListener("click", function () {
          if (window.SpAudio) window.SpAudio.click();
          renderOfflineSetup();
          showScreen("screenOfflineSetup");
        });
        $("spBackModesBtn").addEventListener("click", goMenu);
      } else {
        var html = "";
        if (cfg.canControl) {
          html += '<button type="button" class="sp-btn sp-btn-primary" id="spRematchBtn">Play Again</button>';
          html += '<button type="button" class="sp-btn" id="spToLobbyBtn">Back to Lobby</button>';
        } else {
          html += '<span class="sp-wait-note">Waiting for host to rematch or return to lobby…</span>';
        }
        html += '<button type="button" class="sp-btn sp-btn-ghost" id="spLeaveEndBtn">Leave Room</button>';
        acts.innerHTML = html;
        if ($("spRematchBtn")) {
          $("spRematchBtn").addEventListener("click", function () {
            if (window.SpAudio) window.SpAudio.click();
            if (socket) socket.emit("sp:rematch");
          });
        }
        if ($("spToLobbyBtn")) {
          $("spToLobbyBtn").addEventListener("click", function () {
            if (window.SpAudio) window.SpAudio.click();
            if (socket) socket.emit("game:backToLobby");
          });
        }
        if ($("spLeaveEndBtn")) {
          $("spLeaveEndBtn").addEventListener("click", leaveOnlineRoom);
        }
      }
    }

    showScreen("screenRankings");
  }

  // ── Online Auth & Socket.IO ─────────────────────────────────
  async function getAccessToken(forceRefresh) {
    if (!window.LAAuth) return null;
    if (typeof window.LAAuth.getAccessToken === "function") {
      return await window.LAAuth.getAccessToken(forceRefresh);
    }
    if (typeof window.LAAuth.waitReady === "function") {
      await window.LAAuth.waitReady(8000);
    }
    if (!window.LAAuth.getClient) return null;
    var client = window.LAAuth.getClient();
    if (!client) return null;
    for (var i = 0; i < 4; i++) {
      try {
        var res = forceRefresh ? await client.auth.refreshSession() : await client.auth.getSession();
        if (res.data && res.data.session && res.data.session.access_token) {
          return res.data.session.access_token;
        }
      } catch (e) {}
      await new Promise(function (resolve) { setTimeout(resolve, 300 + i * 200); });
    }
    return null;
  }

  async function enterOnlineMode(pendingRoomCode) {
    mode = "online";
    setTopMeta("Checking account…", "");
    var loginUrl = "/learningarcade/auth-system/login.html?redirect=" + encodeURIComponent(location.pathname + location.search);
    if ($("spLoginLink")) $("spLoginLink").href = loginUrl;

    if (window.LAAuth && typeof window.LAAuth.waitReady === "function") {
      await window.LAAuth.waitReady(8000);
    } else if (window.__supabaseReadyPromise) {
      await Promise.race([
        window.__supabaseReadyPromise,
        new Promise(function (r) { setTimeout(r, 6000); }),
      ]);
    } else {
      await new Promise(function (r) {
        if (window.LAAuth && window.supabase) return r();
        document.addEventListener("supabase-ready", function () { setTimeout(r, 50); }, { once: true });
        setTimeout(r, 3500);
      });
    }

    if (!window.LAAuth) {
      setTopMeta("Sign in required", "");
      showScreen("screenOnlineGate");
      return;
    }

    accessToken = await getAccessToken(false);
    var session = window.LAAuth.getSession();
    if (!session || !accessToken) {
      try { session = await window.LAAuth.verify(); } catch (e) {}
      if (!accessToken) accessToken = await getAccessToken(true);
    }
    if (!accessToken) {
      setTopMeta("Sign in required", "");
      showScreen("screenOnlineGate");
      return;
    }

    connectSocket(pendingRoomCode);
    showScreen("screenOnlineHome");
  }

  function connectSocket(pendingRoomCode) {
    if (socket) {
      socket.disconnect();
      socket = null;
    }
    if (typeof window.io !== "function") {
      showToast("Multiplayer library failed to load", true);
      return;
    }
    setTopMeta("Connecting…", "");
    socket = window.io(SERVER_URL, {
      auth: { token: accessToken },
      transports: ["websocket", "polling"],
    });

    socket.on("connect", function () {
      setTopMeta("Online · Live", "live");
      if (pendingRoomCode) {
        var code = pendingRoomCode;
        pendingRoomCode = null;
        socket.emit("room:join", { code: code });
      }
    });

    socket.on("disconnect", function () {
      if (mode === "online") setTopMeta("Reconnecting…", "err");
    });

    socket.on("connect_error", async function (err) {
      var msg = err && err.message ? err.message : "Connection failed";
      if (!authRetried && /expired|invalid|token|unauthori/i.test(msg)) {
        authRetried = true;
        var fresh = await getAccessToken(true);
        if (fresh && fresh !== accessToken) {
          accessToken = fresh;
          connectSocket(pendingRoomCode);
          return;
        }
      }
      setTopMeta("Offline", "err");
      showToast(msg, true);
    });

    socket.on("server:hello", function (d) {
      if (d && d.player) myId = d.player.id;
      var hasSp = d && Array.isArray(d.features) && d.features.indexOf("simple-present") > -1;
      if (!hasSp) {
        showToast("Server needs restart to enable Simple Present", true);
      }
    });

    socket.on("room:error", function (d) {
      showToast((d && d.error) || "Something went wrong", true);
    });

    socket.on("room:update", function (r) {
      applyOnlineRoom(r);
    });

    socket.on("sp:result", function (res) {
      onMyResult = res;
      if (res.correct) {
        if (window.SpAudio) window.SpAudio.correct(res.streak);
        spawnFloatPts(res.points);
        if (res.streak === 5 || res.streak === 10 || res.streak === 15) burstConfetti(50);
      } else {
        if (window.SpAudio) window.SpAudio.wrong();
      }
      if (room && room.game && room.game.type === "simple-present") {
        var g = room.game;
        if (g.step === "followup" || !(g.question && g.question.hasFollowUp)) {
          onDotHistory[g.questionIndex] = res.correct ? "done" : "wrong";
        }
        if (!onIntroActive) renderOnlineGame(false);
      }
    });
  }

  function isOnlineHost() {
    return !!(room && myId && room.hostId === myId);
  }

  function leaveOnlineRoom() {
    stopTimerLoop();
    if (socket) socket.emit("room:leave");
    room = null;
    onLastStageIntro = -1;
    onLastQKey = "";
    onMyResult = null;
    onPickedIdx = null;
    onTypedInputs = null;
    onDotHistory = [];
    onDotStage = -1;
    onVictoryFired = false;
    if (window.SpAudio) window.SpAudio.click();
    showScreen("screenOnlineHome");
  }

  function applyOnlineRoom(r) {
    if (!r) return;
    var prevCount = room && room.players ? room.players.length : 0;
    room = r;
    if (mode !== "online") mode = "online";

    if (r.players && r.players.length > prevCount && prevCount > 0) {
      if (window.SpAudio) window.SpAudio.join();
    }

    if (r.status === "lobby" || !r.game || r.game.type !== "simple-present") {
      stopTimerLoop();
      onLastStageIntro = -1;
      onLastQKey = "";
      onMyResult = null;
      onPickedIdx = null;
      onTypedInputs = null;
      onDotHistory = [];
      onDotStage = -1;
      onVictoryFired = false;
      renderOnlineLobby();
      showScreen("screenLobby");
      setTopMeta("Room " + r.code + " · " + r.players.length + "/10", "live");
      return;
    }

    var g = r.game;

    if (g.stageIndex !== onDotStage) {
      onDotStage = g.stageIndex;
      onDotHistory = [];
    }

    if (g.phase === "stage-summary") {
      stopTimerLoop();
      onVictoryFired = false;
      if (window.SpAudio) window.SpAudio.stageClear();
      var nextPart = g.nextStagePart || g.stage.part + 1;
      renderRankingsScreen({
        eyebrow: "End of Part " + g.stage.part,
        title: "Part " + g.stage.part + " Rankings",
        subtitle: g.stage.title + " complete" + (g.nextStageTitle ? " · Next up: " + g.nextStageTitle : ""),
        rankings: g.rankings || [],
        stageMaxCorrect: g.stage.maxCorrect || g.totalQuestions,
        totalMaxCorrect: g.totalPromptsInGame || g.totalQuestions,
        isFinal: false,
        isSolo: false,
        canControl: isOnlineHost(),
        nextPartLabel: "Start Part " + nextPart + " →",
        myPlayerId: myId,
      });
      setTopMeta("Room " + r.code + " · Rankings", "live");
      return;
    }

    if (g.phase === "finished") {
      stopTimerLoop();
      if (!onVictoryFired) {
        onVictoryFired = true;
        if (window.SpAudio) window.SpAudio.victory();
        burstConfetti(115);
      }
      renderRankingsScreen({
        eyebrow: "Simple Present · Final Results",
        title: "Final Podium",
        subtitle:
          "All " + (g.totalQuestionsInGame || g.totalQuestions) + " items complete across " +
          (g.rankings ? g.rankings.length : r.players.length) + " players.",
        rankings: g.rankings || [],
        stageMaxCorrect: g.stage.maxCorrect || g.totalQuestions,
        totalMaxCorrect: g.totalPromptsInGame || g.totalQuestions,
        isFinal: true,
        isSolo: false,
        canControl: isOnlineHost(),
        myPlayerId: myId,
      });
      setTopMeta("Room " + r.code + " · Finished", "live");
      return;
    }

    var qKey = g.stageIndex + ":" + g.questionIndex + ":" + (g.step || "question");
    var isNewQ = qKey !== onLastQKey;
    if (isNewQ) {
      onLastQKey = qKey;
      onMyResult = null;
      onPickedIdx = null;
      onTypedInputs = null;
      onVictoryFired = false;
    }

    if (g.phase === "playing" && g.questionIndex === 0 && (g.step || "question") === "question" && onLastStageIntro !== g.stageIndex) {
      onLastStageIntro = g.stageIndex;
      showPartIntro(g.stage, g.stageIndex, g.totalStages, function () {
        if (!room || !room.game || room.game.type !== "simple-present") return;
        if (room.game.phase === "playing" || room.game.phase === "reveal") {
          showScreen("screenGame");
          renderOnlineGame(true);
          if (room.game.phase === "playing") {
            startTimerLoop(room.game.qEndsAt, room.game.timeLimit);
          }
        }
      });
      return;
    }

    if (onIntroActive) return;

    if (currentScreen !== "screenGame") showScreen("screenGame");
    renderOnlineGame(isNewQ);
    if (g.phase === "playing") {
      startTimerLoop(g.qEndsAt, g.timeLimit);
    } else {
      stopTimerLoop();
    }
  }

  function renderOnlineLobby() {
    if (!room) return;
    $("spRoomCode").textContent = room.code;
    $("spLobbyCount").textContent = room.players.length + " / " + (room.maxPlayers || MAX_PLAYERS);

    var grid = $("spLobbyGrid");
    var html = "";
    for (var i = 0; i < MAX_PLAYERS; i++) {
      var p = room.players[i];
      if (p) {
        var isMe = p.id === myId;
        var roleText = p.connected === false ? "Reconnecting" : p.isHost ? "Host" : p.ready ? "Ready" : "Waiting";
        var roleCls = p.connected === false ? "off" : p.isHost ? "host" : p.ready ? "ready" : "";
        html +=
          '<div class="sp-lobby-slot' + (isMe ? " is-me" : "") + '">' +
            '<span class="sp-avatar" style="background:' + colorFor(p.id) + '">' + esc(initials(p.displayName)) + "</span>" +
            '<div class="sp-lobby-info">' +
              '<div class="sp-lobby-name">' + esc(p.displayName) + (isMe ? " (You)" : "") + "</div>" +
              '<div class="sp-lobby-role ' + roleCls + '">' + roleText + "</div>" +
            "</div>" +
          "</div>";
      } else {
        html += '<div class="sp-lobby-slot is-empty">Open slot ' + (i + 1) + "</div>";
      }
    }
    grid.innerHTML = html;

    var host = isOnlineHost();
    var selectedIds = normalizeStageIds(room.spSettings && room.spSettings.stageIds);
    renderPartPicker(
      $("spLobbyPartPicker"),
      $("spLobbyPartsMeta"),
      selectedIds,
      host,
      function (nextIds) {
        if (socket && host) socket.emit("sp:settings", { stageIds: nextIds });
      }
    );

    var limit = (room.spSettings && room.spSettings.timeLimit) || 15;
    var timerSeg = $("spLobbyTimerSeg");
    timerSeg.querySelectorAll("button").forEach(function (b) {
      b.classList.toggle("active", Number(b.dataset.sec) === limit);
      b.disabled = !host;
    });

    var meObj = room.players.filter(function (x) { return x.id === myId; })[0];
    var readyBtn = $("spReadyBtn");
    var startBtn = $("spStartBtn");
    if (host) {
      readyBtn.classList.add("hidden");
      startBtn.classList.remove("hidden");
      startBtn.disabled = room.players.length < 1;
    } else {
      startBtn.classList.add("hidden");
      readyBtn.classList.remove("hidden");
      readyBtn.textContent = meObj && meObj.ready ? "Unready" : "Ready";
      readyBtn.classList.toggle("sp-btn-primary", !(meObj && meObj.ready));
    }
  }

  function submitOnlineTyped() {
    if (!room || !room.game || room.game.phase !== "playing" || onMyResult || onTypedInputs) return;
    var vals = collectTypedValues();
    if (vals.some(function (v) { return !v.trim(); })) {
      showToast("Fill in every blank first", true);
      var empty = Array.from(document.querySelectorAll("#spSentenceText .sp-blank-input")).find(function (el) { return !el.value.trim(); });
      if (empty) empty.focus({ preventScroll: true });
      return;
    }
    onTypedInputs = vals;
    if (window.SpAudio) window.SpAudio.chipTap();
    renderOnlineGame(false);
    if (socket) socket.emit("sp:answer", { inputs: vals });
  }

  function renderOnlineGame(animateSwap) {
    if (!room || !room.game) return;
    var g = room.game;
    var q = g.question;
    if (!q) return;
    var isTyping = q.mode === "type";
    var isFollowUp = (g.step === "followup" || q.step === "followup") && !!q.parentQuestion;

    $("spArena").classList.remove("is-solo");
    $("spStandingsPanel").classList.remove("hidden");
    $("spHandoff").classList.add("hidden");
    $("spNextBtn").classList.add("hidden");

    setTopMeta("Part " + g.stage.part + " · " + (isFollowUp ? "Short Answer" : g.stage.shortTitle), "live");
    $("spStageLabel").innerHTML =
      '<span class="hi">Part ' + g.stage.part + "</span> · " +
      (isFollowUp ? "Short Answer" : esc(g.stage.shortTitle)) +
      " · " + (g.questionIndex + 1) + "/" + g.totalQuestions;

    renderDots($("spQDots"), g.totalQuestions, g.questionIndex, onDotHistory);

    var card = $("spSentenceCard");
    if (animateSwap && !isFollowUp) {
      card.classList.remove("swap-in");
      void card.offsetWidth;
      card.classList.add("swap-in");
    }

    renderParentQuestion(isFollowUp ? q.parentQuestion : "");

    $("spQHelperLeft").textContent = isFollowUp
      ? "Now complete the short answer"
      : g.stage.instruction;

    var myRow = (g.rankings || []).filter(function (r) { return r.playerId === myId; })[0];
    var streakEl = $("spStreakFlag");
    if (myRow && myRow.streak >= 2) {
      streakEl.textContent = myRow.streak + "× streak";
      streakEl.classList.remove("hidden");
    } else {
      streakEl.classList.add("hidden");
    }

    var typeLbl = $("spTypeLabel");
    var sentenceEl = $("spSentenceText");
    var chipsWrap = $("spChips");
    var typeActs = $("spTypeActions");

    sentenceEl.classList.toggle("is-followup", isFollowUp && animateSwap);

    if (isTyping) {
      chipsWrap.classList.add("hidden");
      typeLbl.classList.remove("hidden");
      typeLbl.textContent = q.label || (isFollowUp ? "Short Answer" : "Write the Verb");
      sentenceEl.classList.add("is-typing");

      var canType = g.phase === "playing" && !onMyResult && !onTypedInputs;
      typeActs.classList.toggle("hidden", !canType);

      if (g.phase === "reveal") {
        var revealVals = onMyResult && onMyResult.inputs ? onMyResult.inputs : q.blanks.map(function (b) { return b.answer || ""; });
        var revealRes = onMyResult && onMyResult.blankResults ? onMyResult.blankResults : q.blanks.map(function () { return true; });
        renderTypingSentence(sentenceEl, q, revealVals, revealRes, true);
      } else if (onMyResult) {
        renderTypingSentence(sentenceEl, q, onMyResult.inputs, onMyResult.blankResults, true);
      } else if (onTypedInputs) {
        renderTypingSentence(sentenceEl, q, onTypedInputs, null, true);
      } else if (animateSwap || !sentenceEl.querySelector(".sp-blank-input")) {
        renderTypingSentence(sentenceEl, q, null, null, false, submitOnlineTyped);
      }
    } else {
      typeLbl.classList.add("hidden");
      typeActs.classList.add("hidden");
      chipsWrap.classList.remove("hidden");
      chipsWrap.classList.toggle("is-3", q.options.length === 3);
      sentenceEl.classList.remove("is-typing");

      var blankText = "";
      var blankState = "";
      if (g.phase === "reveal" && q.answer) {
        blankText = q.answer;
        blankState = onMyResult ? (onMyResult.correct ? "good" : "bad") : "good";
      } else if (onMyResult) {
        blankText = onMyResult.chosen;
        blankState = onMyResult.correct ? "good" : "bad";
      }
      sentenceEl.innerHTML = q.variant === "spell"
        ? renderSpellHtml(q.base, blankText, blankState)
        : renderSentenceHtml(q.before, q.after, blankText, blankState);

      var canAnswer = g.phase === "playing" && !onMyResult && onPickedIdx === null;
      chipsWrap.innerHTML = q.options
        .map(function (opt, idx) {
          var cls = "sp-chip";
          if (g.phase === "reveal" && q.answer) {
            if (opt === q.answer) cls += " is-good";
            else if (onPickedIdx === idx && (!onMyResult || !onMyResult.correct)) cls += " is-bad";
            else cls += " is-dim";
          } else if (onMyResult) {
            if (onPickedIdx === idx) cls += onMyResult.correct ? " is-good" : " is-bad";
            else cls += " is-dim";
          } else if (onPickedIdx === idx) {
            cls += " is-selected";
          }
          return (
            '<button type="button" class="' + cls + '" data-choice="' + idx + '"' +
              (canAnswer ? "" : " disabled") + ">" +
              '<span class="sp-chip-key">' + (idx + 1) + "</span>" +
              "<span>" + esc(opt) + "</span>" +
            "</button>"
          );
        })
        .join("");

      if (canAnswer) {
        chipsWrap.querySelectorAll(".sp-chip").forEach(function (btn) {
          btn.addEventListener("click", function () {
            var choice = Number(btn.dataset.choice);
            onPickedIdx = choice;
            if (window.SpAudio) window.SpAudio.chipTap();
            renderOnlineGame(false);
            if (socket) socket.emit("sp:answer", { choice: choice });
          });
        });
      }
    }

    var fb = $("spFeedback");
    fb.className = "sp-feedback-bar";
    var ruleTxt = q.rule || (onMyResult && onMyResult.rule) || "";
    var ruleSuffixOn = ruleTxt ? " · " + ruleTxt : "";
    var ansStr = isTyping
      ? (q.blanks.some(function (b) { return b.answer; })
          ? q.blanks.map(function (b) { return b.answer || ""; }).join(" / ")
          : (onMyResult && onMyResult.answer) || "")
      : (q.answer || (onMyResult && onMyResult.answer) || "");

    if (g.phase === "reveal") {
      if (onMyResult && onMyResult.correct) {
        fb.classList.add("good");
        fb.textContent = "Correct! +" + onMyResult.points + " pts" + ruleSuffixOn;
      } else {
        fb.classList.add("bad");
        fb.textContent = "Answer: " + ansStr + ruleSuffixOn;
      }
    } else if (onMyResult) {
      if (onMyResult.correct) {
        fb.classList.add("good");
        fb.textContent = "Locked in! +" + onMyResult.points + " pts" + ruleSuffixOn + " · Waiting for others…";
      } else {
        fb.classList.add("bad");
        fb.textContent = "Answer: " + onMyResult.answer + ruleSuffixOn + " · Waiting for others…";
      }
    } else {
      fb.classList.add("info");
      fb.textContent = g.answeredCount + " of " + g.connectedCount + " answered";
    }

    $("spTurnNote").textContent = "Your score: " + (myRow ? myRow.totalPoints : 0) + " pts · Room " + room.code;
    renderLiveStandings(g.rankings || [], myId, g.answeredCount, g.connectedCount);
  }

  // ── Navigation ──────────────────────────────────────────────
  function goMenu() {
    stopTimerLoop();
    if (offAdvanceTimer) { clearTimeout(offAdvanceTimer); offAdvanceTimer = null; }
    if (onIntroTimer) { clearTimeout(onIntroTimer); onIntroTimer = null; onIntroActive = false; }
    if (socket && room) {
      socket.emit("room:leave");
      room = null;
    }
    mode = "menu";
    setTopMeta("A1–A2 · 1–10 Players", "");
    if (window.SpAudio) window.SpAudio.click();
    showScreen("screenMode");
  }

  // ── Bind Events ─────────────────────────────────────────────
  function bindEvents() {
    $("spThemeBtn").addEventListener("click", toggleTheme);

    $("spMuteBtn").addEventListener("click", function () {
      if (!window.SpAudio) return;
      window.SpAudio.toggleMute();
      syncMuteBtn();
    });

    document.addEventListener("pointerdown", function unlockOnce() {
      if (window.SpAudio) window.SpAudio.unlock();
      syncMuteBtn();
      document.removeEventListener("pointerdown", unlockOnce);
    }, { passive: true });

    $("pickOfflineBtn").addEventListener("click", function () {
      if (window.SpAudio) window.SpAudio.click();
      mode = "offline";
      renderOfflineSetup();
      setTopMeta("Offline Mode", "");
      showScreen("screenOfflineSetup");
    });

    $("pickOnlineBtn").addEventListener("click", function () {
      if (window.SpAudio) window.SpAudio.click();
      enterOnlineMode(null);
    });

    $("offModeSolo").addEventListener("click", function () {
      offSubMode = "solo";
      if (window.SpAudio) window.SpAudio.click();
      renderOfflineSetup();
    });
    $("offModeParty").addEventListener("click", function () {
      offSubMode = "party";
      if (window.SpAudio) window.SpAudio.click();
      renderOfflineSetup();
    });
    $("offTimerSeg").querySelectorAll("button").forEach(function (btn) {
      btn.addEventListener("click", function () {
        offTimeLimit = Number(btn.dataset.sec);
        if (window.SpAudio) window.SpAudio.click();
        renderOfflineSetup();
      });
    });
    $("offAddPlayerBtn").addEventListener("click", addOfflinePlayer);
    $("offPlayerInput").addEventListener("keydown", function (e) {
      if (e.key === "Enter") { e.preventDefault(); addOfflinePlayer(); }
    });
    $("offBackBtn").addEventListener("click", goMenu);
    $("offStartBtn").addEventListener("click", function () {
      if (window.SpAudio) window.SpAudio.click();
      startOfflineGame();
    });

    $("spTypeSubmitBtn").addEventListener("click", function () {
      if (mode === "offline") submitOfflineTyped(false);
      else submitOnlineTyped();
    });

    $("spHandoffReadyBtn").addEventListener("click", unlockOfflineHandoff);
    $("spNextBtn").addEventListener("click", function () {
      if (window.SpAudio) window.SpAudio.click();
      advanceOffline();
    });

    $("spGateOfflineBtn").addEventListener("click", function () {
      if (window.SpAudio) window.SpAudio.click();
      mode = "offline";
      renderOfflineSetup();
      setTopMeta("Offline Mode", "");
      showScreen("screenOfflineSetup");
    });
    $("spGateBackBtn").addEventListener("click", goMenu);

    $("spCreateRoomBtn").addEventListener("click", function () {
      if (window.SpAudio) window.SpAudio.click();
      if (!socket || !socket.connected) {
        showToast("Still connecting to multiplayer server…", true);
        return;
      }
      socket.emit("room:create", { gameType: "simple-present" });
    });
    $("spJoinRoomBtn").addEventListener("click", function () {
      if (window.SpAudio) window.SpAudio.click();
      var code = $("spJoinCodeInput").value.trim().toUpperCase();
      if (code.length < 4) {
        showToast("Enter the room code", true);
        return;
      }
      if (!socket || !socket.connected) {
        showToast("Still connecting to multiplayer server…", true);
        return;
      }
      socket.emit("room:join", { code: code });
    });
    $("spJoinCodeInput").addEventListener("keydown", function (e) {
      if (e.key === "Enter") { e.preventDefault(); $("spJoinRoomBtn").click(); }
    });
    $("spOnlineHomeBackBtn").addEventListener("click", goMenu);

    $("spCopyCodeBtn").addEventListener("click", function () {
      if (!room) return;
      var btn = $("spCopyCodeBtn");
      var done = function () {
        btn.textContent = "Copied";
        setTimeout(function () { btn.textContent = "Copy"; }, 1400);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(room.code).then(done).catch(done);
      } else { done(); }
      showToast("Room code " + room.code + " copied");
    });
    $("spCopyLinkBtn").addEventListener("click", function () {
      if (!room) return;
      var link = location.origin + "/j/" + encodeURIComponent(room.code);
      var btn = $("spCopyLinkBtn");
      var done = function () {
        btn.textContent = "Link copied";
        setTimeout(function () { btn.textContent = "Invite link"; }, 1400);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(link).then(done).catch(done);
      } else { done(); }
      showToast("Invite link copied");
    });
    $("spLobbyTimerSeg").querySelectorAll("button").forEach(function (btn) {
      btn.addEventListener("click", function () {
        if (!isOnlineHost() || !socket) return;
        if (window.SpAudio) window.SpAudio.click();
        socket.emit("sp:settings", { timeLimit: Number(btn.dataset.sec) });
      });
    });
    $("spReadyBtn").addEventListener("click", function () {
      if (!room || !socket) return;
      var meObj = room.players.filter(function (x) { return x.id === myId; })[0];
      if (window.SpAudio) window.SpAudio.click();
      socket.emit("room:setReady", { ready: !(meObj && meObj.ready) });
    });
    $("spStartBtn").addEventListener("click", function () {
      if (!room || !socket || !isOnlineHost()) return;
      if (window.SpAudio) window.SpAudio.click();
      socket.emit("sp:start", {});
    });
    $("spLeaveLobbyBtn").addEventListener("click", leaveOnlineRoom);

    document.addEventListener("keydown", function (e) {
      if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA")) return;
      var k = e.key.toLowerCase();
      if (k === "m") {
        if (window.SpAudio) window.SpAudio.toggleMute();
        syncMuteBtn();
        return;
      }
      if (currentScreen !== "screenGame") return;

      if (k === "1" || k === "arrowleft") {
        var c0 = document.querySelector('#spChips:not(.hidden) .sp-chip[data-choice="0"]:not(:disabled)');
        if (c0) { e.preventDefault(); c0.click(); }
      } else if (k === "2" || k === "arrowright") {
        var c1 = document.querySelector('#spChips:not(.hidden) .sp-chip[data-choice="1"]:not(:disabled)');
        if (c1) { e.preventDefault(); c1.click(); }
      } else if (k === "3") {
        var c2 = document.querySelector('#spChips:not(.hidden) .sp-chip[data-choice="2"]:not(:disabled)');
        if (c2) { e.preventDefault(); c2.click(); }
      } else if (k === "enter" || k === " ") {
        if (!$("spHandoff").classList.contains("hidden")) {
          e.preventDefault();
          unlockOfflineHandoff();
        } else if (!$("spNextBtn").classList.contains("hidden")) {
          e.preventDefault();
          advanceOffline();
        }
      }
    });
  }

  function init() {
    syncThemeIcon();
    syncMuteBtn();
    bindEvents();

    var params = new URLSearchParams(location.search);
    var qRoom = params.get("room");
    var qMode = params.get("mode");
    if (qRoom) {
      enterOnlineMode(qRoom.toUpperCase());
    } else if (qMode === "online") {
      enterOnlineMode(null);
    } else if (qMode === "offline") {
      mode = "offline";
      renderOfflineSetup();
      setTopMeta("Offline Mode", "");
      showScreen("screenOfflineSetup");
    } else {
      setTopMeta("A1–A2 · 1–10 Players", "");
      showScreen("screenMode");
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
