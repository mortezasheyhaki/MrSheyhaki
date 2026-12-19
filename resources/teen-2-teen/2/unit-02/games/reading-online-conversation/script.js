/* Online Conversation Reading – Teen2Teen 2 · Unit 2
 * Full-page scrolling worksheet game:
 *   Reading passage: Marco, Minsuh, Luiza & David's online chat
 *   Part 1: Where are they? (items 2–4; item 1 is the worked example)
 *   Part 2: Match the people with the activities (5 pairs; item 1 is the worked example)
 *   Part 3: Answer the questions with a short answer (items 2–6; item 1 is the worked example) */
(function () {
  "use strict";

  var GAME_ID = "t2t2-u2-reading-online-conversation";
  var TITLE = "Online Conversation";

  var CHAT_LEFT = [
    { speaker: "Marco", cls: "marco", initial: "M", text: "Hi, everyone! It’s hot here in Bahia. I’m on the beach with my friends. We’re eating dinner and we’re having a party." },
    { speaker: "Minsuh", cls: "minsuh", initial: "M", text: "Are you really on the beach?", alt: true },
    { speaker: "Marco", cls: "marco", initial: "M", text: "Yes, we are! Are you at a party?" },
    { speaker: "Minsuh", cls: "minsuh", initial: "M", text: "No, I’m not. I’m eating my breakfast and doing my homework in the kitchen. It’s 7:00 a.m. here in Seoul! It isn’t sunny. It’s rainy and cold.", alt: true },
    { speaker: "Luiza", cls: "luiza", initial: "L", text: "Hey, Minsuh! It’s 5:00 p.m. here in Lima, and I’m in my bedroom. I’m doing my homework, too. It isn’t easy and I can’t do it. Can you help me?" },
    { speaker: "Minsuh", cls: "minsuh", initial: "M", text: "Sorry, Luiza! It’s time for school now here. Maybe later?", alt: true },
    { speaker: "Luiza", cls: "luiza", initial: "L", text: "OK, thanks! Hey, is that David online now in London?" }
  ];

  var CHAT_RIGHT = [
    { speaker: "David", cls: "david", initial: "D", text: "Yes, it is! Hi, everyone!", alt: true },
    { speaker: "Luiza", cls: "luiza", initial: "L", text: "Hi, David. Are you at home?" },
    { speaker: "David", cls: "david", initial: "D", text: "Yes, I am. It’s 10:00 p.m. here and I’m babysitting my little brother. My parents are at a school meeting.", alt: true },
    { speaker: "Luiza", cls: "luiza", initial: "L", text: "Cool!" },
    { speaker: "David", cls: "david", initial: "D", text: "No, it isn’t. He isn’t sleeping and he’s playing with our dog.", alt: true },
    { speaker: "Luiza", cls: "luiza", initial: "L", text: "Cute! ;-)" },
    { speaker: "David", cls: "david", initial: "D", text: "No, he isn’t!", alt: true }
  ];

  /* Part 1: Where are they? */
  var WHERE_ITEMS = [
    { id: 1, name: "Marco", example: true, display: "Bahia" },
    { id: 2, name: "Minsuh", display: "Seoul", accepted: ["seoul", "in seoul"], hint: "Check Minsuh’s message about 7:00 a.m." },
    { id: 3, name: "Luiza", display: "Lima", accepted: ["lima", "in lima"], hint: "Check Luiza’s message about 5:00 p.m." },
    { id: 4, name: "David", display: "London", accepted: ["london", "in london"], hint: "Check Luiza’s question: \"is that David online now in ...?\"" }
  ];

  /* Part 2: Match the people with the activities */
  var MATCH_EXAMPLE = { id: 1, left: "Marco and his friends", right: "are eating dinner on the beach." };
  var MATCH_PAIRS = [
    { id: 2, left: "Minsuh", right: "is eating breakfast in the kitchen." },
    { id: 3, left: "It’s", right: "rainy in Seoul." },
    { id: 4, left: "Luiza", right: "is doing her homework in her bedroom." },
    { id: 5, left: "David", right: "is babysitting his little brother." },
    { id: 6, left: "David’s little brother", right: "isn’t sleeping." }
  ];
  var LETTERS = ["a", "b", "c", "d", "e"];

  /* Part 3: Answer the questions with a short answer */
  var QA_ITEMS = [
    { id: 1, q: "Is it rainy in Bahia?", example: true, display: "No, it isn’t." },
    {
      id: 2,
      q: "Are Marco and his friends having a beach party?",
      display: "Yes, they are.",
      accepted: ["yes they are"],
      hint: "Look at Marco’s first message: \"We’re having a party.\"",
      wrongTip: "Use a positive short answer with \"they\"."
    },
    {
      id: 3,
      q: "Is Minsuh doing his homework?",
      display: "Yes, he is.",
      accepted: ["yes he is"],
      hint: "Look at Minsuh’s second message about the kitchen.",
      wrongTip: "Use a positive short answer with \"he\"."
    },
    {
      id: 4,
      q: "Is Luiza listening to music?",
      display: "No, she isn’t.",
      accepted: ["no she isn't", "no she is not", "no she's not"],
      hint: "She’s doing her homework, not listening to music.",
      wrongTip: "Use a negative short answer with \"she\" (e.g. No, she isn't.)."
    },
    {
      id: 5,
      q: "Are David’s parents working?",
      display: "No, they aren’t.",
      accepted: ["no they aren't", "no they are not", "no they're not"],
      hint: "David says they are at a school meeting.",
      wrongTip: "Use a negative short answer with \"they\" (e.g. No, they aren't.)."
    },
    {
      id: 6,
      q: "Is David’s brother playing with the dog?",
      display: "Yes, he is.",
      accepted: ["yes he is"],
      hint: "Read David’s message right after \"Cool!\"",
      wrongTip: "Use a positive short answer with \"he\"."
    }
  ];

  var TOTAL_ITEMS = 3 + MATCH_PAIRS.length + 5; // 13 interactive items
  var app = document.getElementById("game-app");
  if (!app) return;

  var K = window.UAKit;
  var whereSolved = {};
  var whereFb = {};
  var matchAnswers = [];
  var matched = {};
  var selectedLeft = null;
  var selectedRight = null;
  var matchLocked = false;
  var matchFb = { text: "Tap a person or phrase, then its matching activity.", kind: "" };
  var qaSolved = {};
  var qaFb = {};
  var mistakes = 0;
  var finished = false;
  var savedStars = 0;

  function sfx(name) { if (K) K.sfx(name); }

  function escapeHTML(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function shuffle(list) {
    var arr = list.slice();
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  }

  function normalize(str) {
    return String(str || "")
      .replace(/[\u2018\u2019\u02BC]/g, "'")
      .replace(/[.?!,]+/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .toLowerCase();
  }

  function counts() {
    var w = Object.keys(whereSolved).length;
    var m = Object.keys(matched).length;
    var q = Object.keys(qaSolved).length;
    return { where: w, match: m, qa: q, total: w + m + q };
  }

  function starsFromMistakes() {
    if (mistakes <= 1) return 3;
    if (mistakes <= 4) return 2;
    return 1;
  }

  function renderMsg(msg) {
    return (
      '<article class="roc-msg' + (msg.alt ? " is-alt" : "") + '">' +
        '<div class="roc-avatar roc-avatar--' + msg.cls + '" aria-hidden="true">' + msg.initial + "</div>" +
        '<p class="roc-msg-text"><strong class="name-' + msg.cls + '">' + escapeHTML(msg.speaker) + ":</strong> " +
          escapeHTML(msg.text) +
        "</p>" +
        '<button type="button" class="ms-hear-btn" data-hear="' + escapeHTML(msg.text) + '"' +
          ' aria-label="Listen to ' + escapeHTML(msg.speaker) + '" title="Listen naturally">🔊</button>' +
      "</article>"
    );
  }

  function renderWhereHTML() {
    return WHERE_ITEMS.map(function (item) {
      if (item.example) {
        return (
          '<div class="roc-item-card is-example">' +
            '<div class="roc-item-top">' +
              '<span class="roc-item-label"><span class="roc-qnum">' + item.id + ".</span> " + escapeHTML(item.name) + "</span>" +
              '<span class="roc-ex-pill">Example</span>' +
            "</div>" +
            '<div class="roc-solved-val">' + escapeHTML(item.display) + "</div>" +
          "</div>"
        );
      }
      if (whereSolved[item.id]) {
        return (
          '<div class="roc-item-card is-done">' +
            '<div class="roc-item-top">' +
              '<span class="roc-item-label"><span class="roc-qnum">' + item.id + ".</span> " + escapeHTML(item.name) + "</span>" +
              '<span class="roc-ok-pill">✓ Done</span>' +
            "</div>" +
            '<div class="roc-solved-val">✓ ' + escapeHTML(item.display) + "</div>" +
          "</div>"
        );
      }
      var fb = whereFb[item.id] || { text: "", kind: "" };
      return (
        '<div class="roc-item-card" id="roc-where-card-' + item.id + '">' +
          '<div class="roc-item-top">' +
            '<span class="roc-item-label"><span class="roc-qnum">' + item.id + ".</span> " + escapeHTML(item.name) + "</span>" +
          "</div>" +
          '<form class="roc-form" data-where-id="' + item.id + '" autocomplete="off">' +
            '<input type="text" class="roc-input" id="roc-where-in-' + item.id + '"' +
              ' placeholder="City name..." autocapitalize="words" autocomplete="off" spellcheck="false"' +
              ' aria-label="Where is ' + escapeHTML(item.name) + '?">' +
            '<button type="button" class="roc-hint-btn" data-where-hint="' + item.id + '">Hint</button>' +
            '<button type="submit" class="roc-mini-btn">Check</button>' +
          "</form>" +
          '<p class="roc-item-fb' + (fb.kind ? " " + fb.kind : "") + '" id="roc-where-fb-' + item.id + '">' + escapeHTML(fb.text) + "</p>" +
        "</div>"
      );
    }).join("");
  }

  function renderMatchHTML() {
    var leftRows =
      '<div class="roc-match-item is-example" aria-label="Example match">' +
        '<span class="roc-key">1</span>' +
        '<span class="roc-match-text">' + escapeHTML(MATCH_EXAMPLE.left) + "</span>" +
        '<span class="roc-match-tag">ex</span>' +
      "</div>" +
      MATCH_PAIRS.map(function (item) {
        var isMatched = !!matched[item.id];
        var isSel = selectedLeft === item.id;
        var cls = "roc-match-item" + (isMatched ? " is-matched" : "") + (isSel ? " is-selected" : "");
        return (
          '<button type="button" class="' + cls + '" data-side="left" data-id="' + item.id + '"' +
            (isMatched ? " disabled" : "") + ">" +
            '<span class="roc-key">' + item.id + "</span>" +
            '<span class="roc-match-text">' + escapeHTML(item.left) + "</span>" +
            '<span class="roc-match-tag">' + (isMatched ? "✓ " + matched[item.id] : "") + "</span>" +
          "</button>"
        );
      }).join("");

    var rightRows =
      '<div class="roc-match-item is-example" aria-label="Example activity">' +
        '<span class="roc-key">ex</span>' +
        '<span class="roc-match-text">' + escapeHTML(MATCH_EXAMPLE.right) + "</span>" +
        '<span class="roc-match-tag">✓ 1</span>' +
      "</div>" +
      matchAnswers.map(function (item, idx) {
        var letter = LETTERS[idx];
        var isMatched = !!matched[item.id];
        var isSel = selectedRight === item.id;
        var cls = "roc-match-item" + (isMatched ? " is-matched" : "") + (isSel ? " is-selected" : "");
        return (
          '<button type="button" class="' + cls + '" data-side="right" data-id="' + item.id + '" data-letter="' + letter + '"' +
            (isMatched ? " disabled" : "") + ">" +
            '<span class="roc-key">' + letter + "</span>" +
            '<span class="roc-match-text">' + escapeHTML(item.right) + "</span>" +
            '<span class="roc-match-tag">' + (isMatched ? "✓" : "") + "</span>" +
          "</button>"
        );
      }).join("");

    return (
      '<p class="roc-match-fb' + (matchFb.kind ? " " + matchFb.kind : "") + '" id="roc-match-fb">' + escapeHTML(matchFb.text) + "</p>" +
      '<div class="roc-match-board">' +
        '<div class="roc-match-col" role="group" aria-label="People and phrases">' +
          '<span class="roc-col-label">People</span>' + leftRows +
        "</div>" +
        '<div class="roc-match-col" role="group" aria-label="Activities">' +
          '<span class="roc-col-label">Activities</span>' + rightRows +
        "</div>" +
      "</div>"
    );
  }

  function renderQaHTML() {
    return QA_ITEMS.map(function (item) {
      if (item.example) {
        return (
          '<div class="roc-item-card is-example">' +
            '<div class="roc-item-top">' +
              '<span class="roc-item-label"><span class="roc-qnum">' + item.id + ".</span> " + escapeHTML(item.q) + "</span>" +
              '<span class="roc-ex-pill">Example</span>' +
            "</div>" +
            '<div class="roc-solved-val">' + escapeHTML(item.display) + "</div>" +
          "</div>"
        );
      }
      if (qaSolved[item.id]) {
        return (
          '<div class="roc-item-card is-done">' +
            '<div class="roc-item-top">' +
              '<span class="roc-item-label"><span class="roc-qnum">' + item.id + ".</span> " + escapeHTML(item.q) + "</span>" +
              '<span class="roc-ok-pill">✓ Done</span>' +
            "</div>" +
            '<div class="roc-solved-val">✓ ' + escapeHTML(item.display) + "</div>" +
          "</div>"
        );
      }
      var fb = qaFb[item.id] || { text: "", kind: "" };
      return (
        '<div class="roc-item-card" id="roc-qa-card-' + item.id + '">' +
          '<div class="roc-item-top">' +
            '<span class="roc-item-label"><span class="roc-qnum">' + item.id + ".</span> " + escapeHTML(item.q) + "</span>" +
          "</div>" +
          '<form class="roc-form" data-qa-id="' + item.id + '" autocomplete="off">' +
            '<input type="text" class="roc-input" id="roc-qa-in-' + item.id + '"' +
              ' placeholder="Yes, ... / No, ..." autocapitalize="sentences" autocomplete="off" spellcheck="false"' +
              ' aria-label="Short answer for question ' + item.id + '">' +
            '<button type="button" class="roc-hint-btn" data-qa-hint="' + item.id + '">Hint</button>' +
            '<button type="submit" class="roc-mini-btn">Check</button>' +
          "</form>" +
          '<p class="roc-item-fb' + (fb.kind ? " " + fb.kind : "") + '" id="roc-qa-fb-' + item.id + '">' + escapeHTML(fb.text) + "</p>" +
        "</div>"
      );
    }).join("");
  }

  function renderFinishHTML(c) {
    if (!finished) {
      var left = TOTAL_ITEMS - c.total;
      return (
        '<div class="roc-pending-note">' +
          "Complete " + left + " more " + (left === 1 ? "item" : "items") + " across Parts 1–3 to finish and earn your stars." +
        "</div>"
      );
    }
    return K.done({
      gameId: GAME_ID,
      score: TOTAL_ITEMS,
      total: TOTAL_ITEMS,
      stars: savedStars,
      scoreText: TOTAL_ITEMS + " / " + TOTAL_ITEMS + " completed · " + mistakes + (mistakes === 1 ? " miss" : " misses"),
      againId: "roc-again"
    });
  }

  function renderShell() {
    var c = counts();
    var pct = (c.total / TOTAL_ITEMS) * 100;

    app.innerHTML =
      '<div class="roc-sticky-head">' +
        '<div class="roc-sticky-inner">' +
          K.topbar({ title: TITLE, count: c.total + " / " + TOTAL_ITEMS, pct: pct }) +
        "</div>" +
      "</div>" +
      '<div class="roc-page">' +
        '<nav class="roc-nav" aria-label="Reading sections">' +
          '<a class="roc-nav-btn" href="#roc-passage">💬 Conversation</a>' +
          '<a class="roc-nav-btn" id="roc-nav-1" href="#roc-part-1">Part 1 <span class="roc-nav-count" id="roc-nc-1">' + c.where + '/3</span></a>' +
          '<a class="roc-nav-btn" id="roc-nav-2" href="#roc-part-2">Part 2 <span class="roc-nav-count" id="roc-nc-2">' + c.match + '/5</span></a>' +
          '<a class="roc-nav-btn" id="roc-nav-3" href="#roc-part-3">Part 3 <span class="roc-nav-count" id="roc-nc-3">' + c.qa + '/5</span></a>' +
          '<span class="roc-misses-pill" id="roc-misses">' + mistakes + (mistakes === 1 ? " miss" : " misses") + "</span>" +
        "</nav>" +

        '<section class="roc-window" id="roc-passage" aria-label="Online conversation">' +
          '<div class="roc-win-bar">' +
            '<div class="roc-win-left">' +
              '<div class="roc-dots" aria-hidden="true"><span></span><span></span><span></span></div>' +
              '<span class="roc-win-title">Online Chat · Bahia, Seoul, Lima &amp; London</span>' +
            "</div>" +
            '<div class="roc-win-right">' +
              K.speedButton() +
              '<span class="roc-win-pill">4 online</span>' +
            "</div>" +
          "</div>" +
          '<div class="roc-win-body">' +
            '<div class="roc-chat-col">' + CHAT_LEFT.map(renderMsg).join("") + "</div>" +
            '<div class="roc-chat-col">' + CHAT_RIGHT.map(renderMsg).join("") + "</div>" +
          "</div>" +
        "</section>" +

        '<section class="ua-card roc-section" id="roc-part-1" aria-label="Part 1: Where are they?">' +
          '<div class="roc-sec-head">' +
            '<div class="roc-sec-title-wrap">' +
              '<span class="roc-part-num">1</span>' +
              "<div><h2>Read the online conversation. Where are they?</h2><p class=\"roc-sec-sub\">Write each person’s city.</p></div>" +
            "</div>" +
            '<div class="roc-sec-actions">' +
              '<a class="roc-jump-link" href="#roc-passage">↑ Chat</a>' +
              '<span class="roc-sec-badge" id="roc-badge-1">' + c.where + " / 3</span>" +
            "</div>" +
          "</div>" +
          '<div class="roc-where-grid" id="roc-where-grid">' + renderWhereHTML() + "</div>" +
        "</section>" +

        '<section class="ua-card roc-section" id="roc-part-2" aria-label="Part 2: Match the people with the activities">' +
          '<div class="roc-sec-head">' +
            '<div class="roc-sec-title-wrap">' +
              '<span class="roc-part-num">2</span>' +
              "<div><h2>Match the people with the activities.</h2><p class=\"roc-sec-sub\">Tap one item from each column to match them.</p></div>" +
            "</div>" +
            '<div class="roc-sec-actions">' +
              '<a class="roc-jump-link" href="#roc-passage">↑ Chat</a>' +
              '<span class="roc-sec-badge" id="roc-badge-2">' + c.match + " / 5</span>" +
            "</div>" +
          "</div>" +
          '<div id="roc-match-wrap">' + renderMatchHTML() + "</div>" +
        "</section>" +

        '<section class="ua-card roc-section" id="roc-part-3" aria-label="Part 3: Answer the questions with a short answer">' +
          '<div class="roc-sec-head">' +
            '<div class="roc-sec-title-wrap">' +
              '<span class="roc-part-num">3</span>' +
              "<div><h2>Answer the questions with a short answer.</h2><p class=\"roc-sec-sub\">Use Yes / No short answers (contractions or full forms).</p></div>" +
            "</div>" +
            '<div class="roc-sec-actions">' +
              '<a class="roc-jump-link" href="#roc-passage">↑ Chat</a>' +
              '<span class="roc-sec-badge" id="roc-badge-3">' + c.qa + " / 5</span>" +
            "</div>" +
          "</div>" +
          '<div class="roc-qa-grid" id="roc-qa-grid">' + renderQaHTML() + "</div>" +
        "</section>" +

        '<section class="roc-finish-wrap" id="roc-finish">' + renderFinishHTML(c) + "</section>" +
      "</div>";

    K.afterRender(app, "roc");
    app.querySelectorAll("button.ms-hear-btn[data-hear]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        if (!window.MSVoice || typeof window.MSVoice.speak !== "function") {
          btn.title = "Voice helper is still loading. Try again in a moment.";
          return;
        }
        window.MSVoice.speak(btn.getAttribute("data-hear"), {
          button: btn,
          onError: function (msg) {
            btn.title = msg || "Voice unavailable right now.";
          }
        });
      });
    });
    bindWhereEvents();
    bindMatchEvents();
    bindQaEvents();
    bindFinishEvent();
    updateProgressUI();
  }

  function updateProgressUI() {
    var c = counts();
    var pct = (c.total / TOTAL_ITEMS) * 100;
    var countEl = app.querySelector(".ua-count");
    if (countEl) countEl.textContent = c.total + " / " + TOTAL_ITEMS;
    if (K && K.setProgress) K.setProgress(app, pct);

    var missEl = document.getElementById("roc-misses");
    if (missEl) missEl.textContent = mistakes + (mistakes === 1 ? " miss" : " misses");

    var parts = [
      { id: "1", val: c.where, max: 3 },
      { id: "2", val: c.match, max: 5 },
      { id: "3", val: c.qa, max: 5 }
    ];
    parts.forEach(function (p) {
      var done = p.val >= p.max;
      var nc = document.getElementById("roc-nc-" + p.id);
      var nb = document.getElementById("roc-nav-" + p.id);
      var badge = document.getElementById("roc-badge-" + p.id);
      if (nc) nc.textContent = done ? "✓" : (p.val + "/" + p.max);
      if (nb) nb.classList.toggle("is-complete", done);
      if (badge) {
        badge.textContent = done ? "✓ Complete" : (p.val + " / " + p.max);
        badge.classList.toggle("is-complete", done);
      }
    });

    if (!finished) {
      var fin = document.getElementById("roc-finish");
      if (fin) fin.innerHTML = renderFinishHTML(c);
    }
  }

  function checkAllDone() {
    if (finished) return;
    if (counts().total < TOTAL_ITEMS) return;
    finished = true;
    savedStars = starsFromMistakes();
    try {
      if (window.LAStars) {
        LAStars.recordPlay(GAME_ID);
        if (savedStars > 0) LAStars.save(GAME_ID, savedStars);
      }
    } catch (e) {}
    sfx("win");
    var fin = document.getElementById("roc-finish");
    if (fin) {
      fin.innerHTML = renderFinishHTML(counts());
      bindFinishEvent();
      setTimeout(function () {
        fin.scrollIntoView({ behavior: "smooth", block: "center" });
        K.celebrate(fin.querySelector(".ua-done"));
      }, 260);
    }
  }

  function bindFinishEvent() {
    var btn = document.getElementById("roc-again");
    if (btn) {
      btn.onclick = function () {
        sfx("tap");
        resetGame();
        window.scrollTo({ top: 0, behavior: "smooth" });
      };
    }
  }

  /* ── Part 1 events ─────────────────────────────────────── */
  function bindWhereEvents() {
    var grid = document.getElementById("roc-where-grid");
    if (!grid) return;

    grid.querySelectorAll("form[data-where-id]").forEach(function (form) {
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        if (K) K.unlock();
        var id = +form.getAttribute("data-where-id");
        var item = WHERE_ITEMS.filter(function (x) { return x.id === id; })[0];
        var input = document.getElementById("roc-where-in-" + id);
        var guess = normalize(input ? input.value : "");
        if (!guess) {
          whereFb[id] = { text: "Type the city first, or tap Hint.", kind: "hint" };
          var fbEmpty = document.getElementById("roc-where-fb-" + id);
          if (fbEmpty) { fbEmpty.textContent = whereFb[id].text; fbEmpty.className = "roc-item-fb hint"; }
          if (input) input.focus();
          return;
        }
        if (item.accepted.indexOf(guess) !== -1) {
          whereSolved[id] = true;
          delete whereFb[id];
          sfx("correct");
          grid.innerHTML = renderWhereHTML();
          bindWhereEvents();
          updateProgressUI();
          var nextIn = grid.querySelector("input.roc-input");
          if (nextIn) nextIn.focus({ preventScroll: true });
          checkAllDone();
          return;
        }
        mistakes += 1;
        sfx("wrong");
        if (K && K.recordMistake) {
          K.recordMistake({
            gameId: GAME_ID,
            gameTitle: TITLE,
            unit: "Teen2Teen 2 · Unit 2",
            prompt: "Where is " + item.name + "?",
            answer: item.display,
            accepted: item.accepted,
            hint: item.hint
          });
        }
        whereFb[id] = { text: "Not quite — check the online chat again.", kind: "bad" };
        var fbEl = document.getElementById("roc-where-fb-" + id);
        if (fbEl) { fbEl.textContent = whereFb[id].text; fbEl.className = "roc-item-fb bad"; }
        if (input) {
          input.classList.remove("is-wrong");
          void input.offsetWidth;
          input.classList.add("is-wrong");
          input.focus();
          input.select();
        }
        updateProgressUI();
      });
    });

    grid.querySelectorAll("button[data-where-hint]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        if (K) K.unlock();
        var id = +btn.getAttribute("data-where-hint");
        var item = WHERE_ITEMS.filter(function (x) { return x.id === id; })[0];
        sfx("tap");
        whereFb[id] = { text: "Hint: " + item.hint, kind: "hint" };
        var fbEl = document.getElementById("roc-where-fb-" + id);
        if (fbEl) { fbEl.textContent = whereFb[id].text; fbEl.className = "roc-item-fb hint"; }
        var input = document.getElementById("roc-where-in-" + id);
        if (input) input.focus({ preventScroll: true });
      });
    });
  }

  /* ── Part 2 events ─────────────────────────────────────── */
  function paintMatchSelections() {
    var wrap = document.getElementById("roc-match-wrap");
    if (!wrap) return;
    wrap.querySelectorAll("button.roc-match-item").forEach(function (btn) {
      var side = btn.getAttribute("data-side");
      var id = +btn.getAttribute("data-id");
      var on = (side === "left" && selectedLeft === id) || (side === "right" && selectedRight === id);
      btn.classList.toggle("is-selected", on);
    });
  }

  function bindMatchEvents() {
    var wrap = document.getElementById("roc-match-wrap");
    if (!wrap) return;
    wrap.querySelectorAll("button.roc-match-item").forEach(function (btn) {
      btn.addEventListener("click", function () {
        if (K) K.unlock();
        var side = btn.getAttribute("data-side");
        var id = +btn.getAttribute("data-id");
        if (matchLocked || matched[id]) return;

        if (side === "left") selectedLeft = selectedLeft === id ? null : id;
        else selectedRight = selectedRight === id ? null : id;

        sfx("select");
        paintMatchSelections();
        if (selectedLeft === null || selectedRight === null) return;

        if (selectedLeft === selectedRight) {
          var rBtn = wrap.querySelector('button.roc-match-item[data-side="right"][data-id="' + id + '"]');
          matched[id] = rBtn ? rBtn.getAttribute("data-letter") : "✓";
          selectedLeft = null;
          selectedRight = null;
          sfx("correct");
          matchFb = Object.keys(matched).length === MATCH_PAIRS.length
            ? { text: "✓ All 5 pairs matched!", kind: "ok" }
            : { text: "✓ Nice match!", kind: "ok" };
          wrap.innerHTML = renderMatchHTML();
          bindMatchEvents();
          updateProgressUI();
          checkAllDone();
          return;
        }

        mistakes += 1;
        sfx("wrong");
        var missedPair = MATCH_PAIRS.filter(function (x) { return x.id === selectedLeft; })[0];
        if (K && K.recordMistake && missedPair) {
          K.recordMistake({
            gameId: GAME_ID,
            gameTitle: TITLE,
            unit: "Teen2Teen 2 · Unit 2",
            prompt: "Match from the chat: " + missedPair.left + " ___",
            answer: missedPair.right,
            hint: "Re-read the online chat to check who does that activity."
          });
        }
        matchFb = { text: "Not a match — check who is doing that activity in the chat.", kind: "bad" };
        var fbEl = document.getElementById("roc-match-fb");
        if (fbEl) { fbEl.textContent = matchFb.text; fbEl.className = "roc-match-fb bad"; }

        var lEl = wrap.querySelector('button.roc-match-item[data-side="left"][data-id="' + selectedLeft + '"]');
        var rEl = wrap.querySelector('button.roc-match-item[data-side="right"][data-id="' + selectedRight + '"]');
        if (lEl) lEl.classList.add("is-wrong");
        if (rEl) rEl.classList.add("is-wrong");
        matchLocked = true;
        updateProgressUI();

        setTimeout(function () {
          if (lEl) lEl.classList.remove("is-wrong", "is-selected");
          if (rEl) rEl.classList.remove("is-wrong", "is-selected");
          selectedLeft = null;
          selectedRight = null;
          matchLocked = false;
        }, 460);
      });
    });
  }

  /* ── Part 3 events ─────────────────────────────────────── */
  function bindQaEvents() {
    var grid = document.getElementById("roc-qa-grid");
    if (!grid) return;

    grid.querySelectorAll("form[data-qa-id]").forEach(function (form) {
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        if (K) K.unlock();
        var id = +form.getAttribute("data-qa-id");
        var item = QA_ITEMS.filter(function (x) { return x.id === id; })[0];
        var input = document.getElementById("roc-qa-in-" + id);
        var guess = normalize(input ? input.value : "");
        if (!guess) {
          qaFb[id] = { text: "Type a short answer first, or tap Hint.", kind: "hint" };
          var fbEmpty = document.getElementById("roc-qa-fb-" + id);
          if (fbEmpty) { fbEmpty.textContent = qaFb[id].text; fbEmpty.className = "roc-item-fb hint"; }
          if (input) input.focus();
          return;
        }
        if (item.accepted.indexOf(guess) !== -1) {
          qaSolved[id] = true;
          delete qaFb[id];
          sfx("correct");
          grid.innerHTML = renderQaHTML();
          bindQaEvents();
          updateProgressUI();
          var nextIn = grid.querySelector("input.roc-input");
          if (nextIn) nextIn.focus({ preventScroll: true });
          checkAllDone();
          return;
        }
        mistakes += 1;
        sfx("wrong");
        if (K && K.recordMistake) {
          K.recordMistake({
            gameId: GAME_ID,
            gameTitle: TITLE,
            unit: "Teen2Teen 2 · Unit 2",
            prompt: item.q,
            answer: item.display,
            accepted: item.accepted,
            hint: item.hint
          });
        }
        qaFb[id] = { text: item.wrongTip, kind: "bad" };
        var fbEl = document.getElementById("roc-qa-fb-" + id);
        if (fbEl) { fbEl.textContent = qaFb[id].text; fbEl.className = "roc-item-fb bad"; }
        if (input) {
          input.classList.remove("is-wrong");
          void input.offsetWidth;
          input.classList.add("is-wrong");
          input.focus();
          input.select();
        }
        updateProgressUI();
      });
    });

    grid.querySelectorAll("button[data-qa-hint]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        if (K) K.unlock();
        var id = +btn.getAttribute("data-qa-hint");
        var item = QA_ITEMS.filter(function (x) { return x.id === id; })[0];
        sfx("tap");
        qaFb[id] = { text: "Hint: " + item.hint, kind: "hint" };
        var fbEl = document.getElementById("roc-qa-fb-" + id);
        if (fbEl) { fbEl.textContent = qaFb[id].text; fbEl.className = "roc-item-fb hint"; }
        var input = document.getElementById("roc-qa-in-" + id);
        if (input) input.focus({ preventScroll: true });
      });
    });
  }

  function resetGame() {
    whereSolved = {};
    whereFb = {};
    matchAnswers = shuffle(MATCH_PAIRS);
    matched = {};
    selectedLeft = null;
    selectedRight = null;
    matchLocked = false;
    matchFb = { text: "Tap a person or phrase, then its matching activity.", kind: "" };
    qaSolved = {};
    qaFb = {};
    mistakes = 0;
    finished = false;
    savedStars = 0;
    renderShell();
  }

  resetGame();
})();
