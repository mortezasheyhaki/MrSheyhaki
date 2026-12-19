/* Match Questions & Answers – Teen2Teen 2 · Unit 2
 * Match 6 present continuous questions with their short answers. */
(function () {
  "use strict";

  var GAME_ID = "t2t2-u2-match-questions-answers";
  var TITLE = "Match Questions & Answers";

  var PAIRS = [
    { id: 1, q: "Are you talking to your mom?", a: "No, I’m not." },
    { id: 2, q: "Is it raining outside?", a: "Yes, it is." },
    { id: 3, q: "Is she doing her homework?", a: "No, she isn’t." },
    { id: 4, q: "Are they downloading music?", a: "Yes, they are." },
    { id: 5, q: "Is he cooking dinner?", a: "No, he isn’t." },
    { id: 6, q: "Am I helping?", a: "Yes, you are." }
  ];

  var LETTERS = ["a", "b", "c", "d", "e", "f"];
  var app = document.getElementById("game-app");
  if (!app) return;

  var K = window.UAKit;
  var questions = [];
  var answers = [];
  var matched = {};
  var selectedQ = null;
  var selectedA = null;
  var mistakes = 0;
  var locked = false;
  var feedback = { text: "Tap a question, then its matching answer.", kind: "" };

  function sfx(name) { if (K) K.sfx(name); }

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

  function matchedCount() {
    return Object.keys(matched).length;
  }

  function starsFromMistakes() {
    if (mistakes === 0) return 3;
    if (mistakes <= 2) return 2;
    return 1;
  }

  function setFeedback(text, kind) {
    feedback = { text: text, kind: kind || "" };
    var el = document.getElementById("mqa-feedback");
    if (!el) return;
    el.textContent = text;
    el.className = "mqa-feedback" + (kind ? " " + kind : "");
  }

  function updateMistakes() {
    var el = document.getElementById("mqa-mistakes");
    if (el) el.textContent = mistakes + (mistakes === 1 ? " miss" : " misses");
  }

  function renderStart() {
    app.innerHTML =
      K.topbar({ title: TITLE, pct: 0 }) +
      '<div class="ua-screen mqa-center">' +
        '<section class="ua-card mqa-start">' +
          '<div class="mqa-hero" aria-hidden="true">🔗</div>' +
          "<h1>" + TITLE + "</h1>" +
          '<p class="mqa-desc">Match each present continuous question with the right short answer.</p>' +
          '<div class="mqa-example" aria-label="Example match">' +
            '<span>Are you talking to your mom?</span>' +
            '<span class="mqa-example-arrow" aria-hidden="true">→</span>' +
            '<span class="mqa-example-ans">No, I’m not.</span>' +
          "</div>" +
          '<p class="mqa-meta">' + PAIRS.length + " pairs · Tap to match</p>" +
          '<button type="button" class="ua-btn" id="mqa-start">Start</button>' +
        "</section>" +
      "</div>";
    K.afterRender(app, "mqa");
    document.getElementById("mqa-start").onclick = function () {
      sfx("tap");
      startGame();
    };
  }

  function renderGame() {
    var count = matchedCount();
    var pct = (count / PAIRS.length) * 100;

    var qHTML = questions.map(function (item, idx) {
      var isMatched = !!matched[item.id];
      var isSel = selectedQ === item.id;
      var cls = "mqa-item" + (isMatched ? " is-matched" : "") + (isSel ? " is-selected" : "");
      return (
        '<button type="button" class="' + cls + '" data-side="q" data-id="' + item.id + '"' +
          (isMatched ? " disabled" : "") + ">" +
          '<span class="mqa-key">' + (idx + 1) + "</span>" +
          '<span class="mqa-text">' + item.q + "</span>" +
          '<span class="mqa-tag" aria-hidden="true">' + (isMatched ? "✓ " + matched[item.id] : "") + "</span>" +
        "</button>"
      );
    }).join("");

    var aHTML = answers.map(function (item, idx) {
      var isMatched = !!matched[item.id];
      var isSel = selectedA === item.id;
      var letter = LETTERS[idx] || "";
      var cls = "mqa-item" + (isMatched ? " is-matched" : "") + (isSel ? " is-selected" : "");
      return (
        '<button type="button" class="' + cls + '" data-side="a" data-id="' + item.id + '" data-letter="' + letter + '"' +
          (isMatched ? " disabled" : "") + ">" +
          '<span class="mqa-key">' + letter + "</span>" +
          '<span class="mqa-text">' + item.a + "</span>" +
          '<span class="mqa-tag" aria-hidden="true">' + (isMatched ? "✓" : "") + "</span>" +
        "</button>"
      );
    }).join("");

    app.innerHTML =
      K.topbar({ title: TITLE, count: count + " / " + PAIRS.length, pct: pct }) +
      '<div class="ua-screen">' +
        '<div class="mqa-status">' +
          '<p class="mqa-feedback' + (feedback.kind ? " " + feedback.kind : "") + '" id="mqa-feedback">' + feedback.text + "</p>" +
          '<span class="mqa-mistakes" id="mqa-mistakes">' + mistakes + (mistakes === 1 ? " miss" : " misses") + "</span>" +
        "</div>" +
        '<div class="mqa-board">' +
          '<div class="mqa-col" role="group" aria-label="Questions">' +
            '<span class="mqa-col-label">Questions</span>' +
            qHTML +
          "</div>" +
          '<div class="mqa-col" role="group" aria-label="Answers">' +
            '<span class="mqa-col-label">Answers</span>' +
            aHTML +
          "</div>" +
        "</div>" +
      "</div>";

    K.afterRender(app, "mqa");

    app.querySelectorAll(".mqa-item").forEach(function (btn) {
      btn.addEventListener("click", function () {
        onPick(btn.getAttribute("data-side"), +btn.getAttribute("data-id"));
      });
    });
  }

  function paintSelections() {
    app.querySelectorAll(".mqa-item").forEach(function (btn) {
      var side = btn.getAttribute("data-side");
      var id = +btn.getAttribute("data-id");
      var on = (side === "q" && selectedQ === id) || (side === "a" && selectedA === id);
      btn.classList.toggle("is-selected", on);
    });
  }

  function onPick(side, id) {
    if (locked || matched[id]) return;

    if (side === "q") {
      selectedQ = selectedQ === id ? null : id;
    } else {
      selectedA = selectedA === id ? null : id;
    }
    sfx("select");
    paintSelections();

    if (selectedQ === null || selectedA === null) return;

    if (selectedQ === selectedA) {
      var ansBtn = app.querySelector('.mqa-item[data-side="a"][data-id="' + id + '"]');
      var letter = ansBtn ? ansBtn.getAttribute("data-letter") : "✓";
      matched[id] = letter;
      selectedQ = null;
      selectedA = null;
      sfx("correct");
      feedback = { text: "✓ Nice match!", kind: "ok" };
      renderGame();

      if (matchedCount() >= PAIRS.length) {
        locked = true;
        setTimeout(finishGame, 520);
      }
      return;
    }

    mistakes += 1;
    updateMistakes();
    sfx("wrong");
    var missedQ = PAIRS.filter(function (p) { return p.id === selectedQ; })[0];
    if (K && K.recordMistake && missedQ) {
      K.recordMistake({
        gameId: GAME_ID,
        gameTitle: TITLE,
        unit: "Teen2Teen 2 · Unit 2",
        prompt: missedQ.q,
        answer: missedQ.a,
        hint: "Match the subject pronoun (I, you, he, she, it, they)."
      });
    }
    setFeedback("Not a match — check the subject (he, she, it, they, you, I).", "bad");

    var qEl = app.querySelector('.mqa-item[data-side="q"][data-id="' + selectedQ + '"]');
    var aEl = app.querySelector('.mqa-item[data-side="a"][data-id="' + selectedA + '"]');
    if (qEl) qEl.classList.add("is-wrong");
    if (aEl) aEl.classList.add("is-wrong");
    locked = true;

    setTimeout(function () {
      if (qEl) qEl.classList.remove("is-wrong", "is-selected");
      if (aEl) aEl.classList.remove("is-wrong", "is-selected");
      selectedQ = null;
      selectedA = null;
      locked = false;
    }, 480);
  }

  function finishGame() {
    var stars = starsFromMistakes();
    try {
      if (window.LAStars) {
        LAStars.recordPlay(GAME_ID);
        if (stars > 0) LAStars.save(GAME_ID, stars);
      }
    } catch (e) {}
    sfx("win");
    app.innerHTML =
      K.topbar({ title: TITLE, count: PAIRS.length + " / " + PAIRS.length, pct: 100 }) +
      '<div class="ua-screen mqa-center">' +
        K.done({
          gameId: GAME_ID,
          score: PAIRS.length,
          total: PAIRS.length,
          stars: stars,
          scoreText: PAIRS.length + " / " + PAIRS.length + " matched · " + mistakes + (mistakes === 1 ? " miss" : " misses"),
          againId: "mqa-again"
        }) +
      "</div>";
    K.afterRender(app, "mqa");
    document.getElementById("mqa-again").onclick = function () {
      sfx("tap");
      startGame();
    };
    K.celebrate(app.querySelector(".ua-done"));
  }

  function startGame() {
    if (K) K.unlock();
    questions = shuffle(PAIRS);
    answers = shuffle(PAIRS);
    matched = {};
    selectedQ = null;
    selectedA = null;
    mistakes = 0;
    locked = false;
    feedback = { text: "Tap a question, then its matching answer.", kind: "" };
    renderGame();
  }

  renderStart();
})();
