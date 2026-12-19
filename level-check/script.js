/* 2-Minute Level Check Quiz — Mr. Sheyhaki
 * 10 calibrated A1–B2 questions (Grammar & Vocabulary).
 * Saves latest CEFR result locally and recommends real courses/hubs. */
(function () {
  "use strict";

  var SAVE_KEY = "ms-level-check-v1";
  var app = document.getElementById("lcApp");
  if (!app) return;

  var QUESTIONS = [
    {
      level: "A1",
      skill: "Grammar",
      q: "Hi! My name ___ Sara. I am from Shiraz.",
      options: ["is", "are", "am", "be"],
      correct: 0,
      tip: "Use \"is\" with singular subjects like \"my name\"."
    },
    {
      level: "A1",
      skill: "Vocabulary",
      q: "My mother’s sister is my ___.",
      options: ["cousin", "aunt", "uncle", "niece"],
      correct: 1,
      tip: "Your mother’s or father’s sister is your aunt."
    },
    {
      level: "A1",
      skill: "Grammar",
      q: "She ___ to music right now.",
      options: ["listen", "listens", "is listening", "are listening"],
      correct: 2,
      tip: "\"Right now\" uses the present continuous: is + -ing."
    },
    {
      level: "A2",
      skill: "Grammar",
      q: "We ___ a really good movie last night.",
      options: ["watch", "watched", "watching", "are watching"],
      correct: 1,
      tip: "\"Last night\" refers to finished past time → watched."
    },
    {
      level: "A2",
      skill: "Vocabulary",
      q: "Excuse me, how ___ does this jacket cost?",
      options: ["many", "much", "long", "often"],
      correct: 1,
      tip: "Use \"how much\" to ask about prices."
    },
    {
      level: "A2",
      skill: "Grammar",
      q: "Have you ever ___ sushi?",
      options: ["eat", "ate", "eaten", "eating"],
      correct: 2,
      tip: "Present perfect uses have + past participle (eaten)."
    },
    {
      level: "B1",
      skill: "Grammar",
      q: "If it rains tomorrow, we ___ stay home and play games.",
      options: ["will", "would", "did", "had"],
      correct: 0,
      tip: "First conditional: If + present simple, will + base verb."
    },
    {
      level: "B1",
      skill: "Vocabulary",
      q: "I’m really looking forward ___ my friends this weekend.",
      options: ["to see", "seeing", "to seeing", "see"],
      correct: 2,
      tip: "\"Look forward to\" is followed by a verb + -ing."
    },
    {
      level: "B2",
      skill: "Grammar",
      q: "If I ___ more free time, I would learn to play the piano.",
      options: ["have", "had", "will have", "would have"],
      correct: 1,
      tip: "Second conditional (unreal present): If + past simple, would + verb."
    },
    {
      level: "B2",
      skill: "Vocabulary",
      q: "Despite ___ very tired, he finished his project on time.",
      options: ["be", "to be", "being", "he was"],
      correct: 2,
      tip: "\"Despite\" is followed by a noun or verb + -ing."
    }
  ];

  var BANDS = [
    {
      min: 0, max: 3, code: "A1", name: "Starter / Beginner",
      summary: "Great start! Build everyday sentences, present simple, and daily vocabulary first.",
      recs: [
        { kicker: "Course Book", title: "American English File Starter", desc: "Short, clear lessons for absolute beginners.", href: "/resources/american-english-file/starter/" },
        { kicker: "Teens", title: "Teen2Teen 2 · Unit 2", desc: "Daily activities and present continuous games.", href: "/resources/teen-2-teen/2/unit-02/games/" },
        { kicker: "Arcade", title: "Vocabulary Hub", desc: "Visual flashcards, matching, and everyday words.", href: "/learningarcade/vocabulary/" },
        { kicker: "Arcade", title: "Grammar Hub", desc: "Friendly practice for be, pronouns, and verbs.", href: "/learningarcade/grammar/" }
      ]
    },
    {
      min: 4, max: 6, code: "A2", name: "Elementary",
      summary: "Solid foundation! You handle daily basics well and are ready for past tense and longer conversations.",
      recs: [
        { kicker: "Teens", title: "Teen2Teen 2 · Unit 2 Games", desc: "Present continuous Q&A, listening, and reading.", href: "/resources/teen-2-teen/2/unit-02/games/" },
        { kicker: "Course Book", title: "American English File 1", desc: "Everyday dialogues, past tense, and core grammar.", href: "/resources/american-english-file/1/" },
        { kicker: "Arcade", title: "Listening Hub", desc: "Real short conversations with speed control.", href: "/learningarcade/listening/" },
        { kicker: "Arcade", title: "Reading Hub", desc: "Short stories and comprehension checks.", href: "/learningarcade/reading/" }
      ]
    },
    {
      min: 7, max: 8, code: "B1", name: "Intermediate",
      summary: "Strong English! You know core tenses and are ready to level up fluency, writing, and conditionals.",
      recs: [
        { kicker: "Arcade", title: "Writing Coach", desc: "Get structured feedback on your English writing.", href: "/learningarcade/writing/" },
        { kicker: "Arcade", title: "Speaking Practice", desc: "Guided real-world speaking prompts and dialogues.", href: "/learningarcade/speaking/" },
        { kicker: "Arcade", title: "Grammar Hub", desc: "Challenge yourself with modals, phrasal verbs, and more.", href: "/learningarcade/grammar/" },
        { kicker: "Live Play", title: "Multiplayer Rooms", desc: "Compete live with classmates in fast word games.", href: "/multiplayer/" }
      ]
    },
    {
      min: 9, max: 10, code: "B2", name: "Upper-Intermediate",
      summary: "Impressive command of English! Focus on natural phrasing, nuanced writing, and fast live challenges.",
      recs: [
        { kicker: "Arcade", title: "Writing Hub", desc: "Refine structure, linking words, and tone.", href: "/learningarcade/writing/" },
        { kicker: "Arcade", title: "Speaking Hub", desc: "Build speed and confidence in real scenarios.", href: "/learningarcade/speaking/" },
        { kicker: "Arcade", title: "Reading Hub", desc: "Practice deeper comprehension and inference.", href: "/learningarcade/reading/" },
        { kicker: "Live Play", title: "Multiplayer Lobby", desc: "Test your speed and vocabulary live.", href: "/multiplayer/" }
      ]
    }
  ];

  var idx = 0;
  var score = 0;
  var gramOk = 0;
  var vocabOk = 0;
  var locked = false;

  function loadSaved() {
    try {
      var raw = localStorage.getItem(SAVE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  function saveResult(res) {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(res)); } catch (e) {}
  }

  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function getBand(s) {
    for (var i = 0; i < BANDS.length; i++) {
      if (s >= BANDS[i].min && s <= BANDS[i].max) return BANDS[i];
    }
    return BANDS[0];
  }

  function renderIntro() {
    var saved = loadSaved();
    var lastHTML = saved
      ? '<div class="lc-last-box">Last result: <strong>' + esc(saved.code) + " — " + esc(saved.name) + "</strong> (" + saved.score + "/10)</div>"
      : "";

    app.innerHTML =
      '<section class="lc-card">' +
        '<p class="lc-kicker">Placement Quiz</p>' +
        '<h1 class="lc-title">2-Minute English Level Check</h1>' +
        '<p class="lc-sub">Answer 10 quick questions from A1 to B2 and get a clear recommendation for where to start practicing on Mr. Sheyhaki.</p>' +
        '<div class="lc-meta-row">' +
          '<span class="lc-meta-pill">10 questions</span>' +
          '<span class="lc-meta-pill">~2 minutes</span>' +
          '<span class="lc-meta-pill">Grammar &amp; Vocabulary</span>' +
        "</div>" +
        lastHTML +
        '<div class="lc-actions">' +
          '<button type="button" class="lc-btn-primary" id="lcStart">Start Level Check →</button>' +
          '<a href="/" class="lc-btn-ghost">Back Home</a>' +
        "</div>" +
      "</section>";

    document.getElementById("lcStart").onclick = function () {
      idx = 0;
      score = 0;
      gramOk = 0;
      vocabOk = 0;
      locked = false;
      renderQuestion();
    };
  }

  function renderQuestion() {
    var q = QUESTIONS[idx];
    var pct = (idx / QUESTIONS.length) * 100;
    var letters = ["A", "B", "C", "D"];

    var optsHTML = q.options.map(function (opt, i) {
      return (
        '<button type="button" class="lc-opt" data-i="' + i + '">' +
          '<span class="lc-opt-key">' + letters[i] + "</span>" +
          "<span>" + esc(opt) + "</span>" +
        "</button>"
      );
    }).join("");

    app.innerHTML =
      '<section class="lc-card">' +
        '<div class="lc-prog-head">' +
          "<span>Question " + (idx + 1) + " of " + QUESTIONS.length + "</span>" +
          '<span class="lc-level-chip">' + esc(q.skill) + " · " + esc(q.level) + "</span>" +
        "</div>" +
        '<div class="lc-track" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + Math.round(pct) + '">' +
          '<div class="lc-fill" style="width:' + pct + '%"></div>' +
        "</div>" +
        '<h2 class="lc-question">' + esc(q.q) + "</h2>" +
        '<div class="lc-options">' + optsHTML + "</div>" +
        '<p class="lc-tip" id="lcTip">Choose the best answer.</p>' +
      "</section>";

    app.querySelectorAll(".lc-opt").forEach(function (btn) {
      btn.addEventListener("click", function () {
        if (locked) return;
        locked = true;
        var chosen = +btn.getAttribute("data-i");
        var ok = chosen === q.correct;
        if (ok) {
          score += 1;
          if (q.skill === "Grammar") gramOk += 1;
          else vocabOk += 1;
          btn.classList.add("is-right");
        } else {
          btn.classList.add("is-wrong");
          var rightBtn = app.querySelector('.lc-opt[data-i="' + q.correct + '"]');
          if (rightBtn) rightBtn.classList.add("is-right");
        }
        app.querySelectorAll(".lc-opt").forEach(function (b) { b.disabled = true; });
        var tip = document.getElementById("lcTip");
        if (tip) tip.textContent = (ok ? "✓ Nice! " : "Tip: ") + q.tip;

        setTimeout(function () {
          idx += 1;
          locked = false;
          if (idx >= QUESTIONS.length) renderResults();
          else renderQuestion();
        }, 900);
      });
    });
  }

  function renderResults() {
    var band = getBand(score);
    saveResult({ code: band.code, name: band.name, score: score, gramOk: gramOk, vocabOk: vocabOk, at: Date.now() });

    var recsHTML = band.recs.map(function (r) {
      return (
        '<a class="lc-rec-card" href="' + esc(r.href) + '">' +
          '<span class="lc-rec-kicker">' + esc(r.kicker) + "</span>" +
          "<h3>" + esc(r.title) + "</h3>" +
          "<p>" + esc(r.desc) + "</p>" +
        "</a>"
      );
    }).join("");

    app.innerHTML =
      '<section class="lc-card">' +
        '<p class="lc-kicker">Your Suggested Level</p>' +
        '<span class="lc-badge-big">' + esc(band.code) + " · " + esc(band.name) + "</span>" +
        '<h1 class="lc-title">You scored ' + score + " out of 10</h1>" +
        '<p class="lc-sub">' + esc(band.summary) + "</p>" +
        '<div class="lc-stats">' +
          '<div class="lc-stat"><span class="lc-stat-val">' + score + '/10</span><span class="lc-stat-label">Total</span></div>' +
          '<div class="lc-stat"><span class="lc-stat-val">' + gramOk + '/6</span><span class="lc-stat-label">Grammar</span></div>' +
          '<div class="lc-stat"><span class="lc-stat-val">' + vocabOk + '/4</span><span class="lc-stat-label">Vocabulary</span></div>' +
        "</div>" +
        '<h2 style="margin:6px 0 0;font-size:1rem;font-weight:800;">Recommended starting points</h2>' +
        '<div class="lc-recs">' + recsHTML + "</div>" +
        '<div class="lc-actions">' +
          '<button type="button" class="lc-btn-ghost" id="lcRetake">Retake Check</button>' +
          '<a href="/" class="lc-btn-primary">Go to Home →</a>' +
        "</div>" +
      "</section>";

    document.getElementById("lcRetake").onclick = function () {
      idx = 0;
      score = 0;
      gramOk = 0;
      vocabOk = 0;
      locked = false;
      renderQuestion();
    };
  }

  renderIntro();
})();
