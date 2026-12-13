/* Complete the sentences · Tactics For Listening Basic Unit 6
 * Use the words in the box to complete ten sentences. Tap a word, then a
 * blank (or a blank, then a word). Tap a filled blank to take its word back.
 * Uses LAStars + LAFinish + LASfx when present.
 */
(function () {
  "use strict";

  var GAME_ID = "tfl-basic-u6-complete-the-sentences";
  var GAME_NAME = "Complete the sentences";
  var UNIT = "Unit 6 · Basic";
  var BACK = "../../";

  // the word box, as on the worksheet
  var WORDS = [
    "businessperson", "chef", "construction worker", "flight attendant", "nurse",
    "office worker", "receptionist", "salesperson", "taxi driver", "server"
  ];
  // sentence parts: text, or a number = blank that takes WORDS[number]
  // the answer for blank n is WORDS[n]
  var SENTENCES = [
    ["The ", 9, " brought our meals, but she forgot our drinks."],
    ["You have to be able to drive safely to be a ", 8, "."],
    ["The ", 4, " checks on the hospital patient every hour."],
    ["Mark got very strong working as a ", 2, "."],
    ["The ", 3, " asked everyone to fasten their seatbelts before takeoff."],
    ["When you first enter the building, the ", 6, " will ask if you have an appointment."],
    ["A good ", 7, " always listens to the customer."],
    ["Marsha always loved to cook, so she became a ", 1, "."],
    ["Bill Gates is a very famous ", 0, "."],
    ["I would never want to be an ", 5, " because I would rather work outdoors."]
  ];
  var TOTAL = SENTENCES.length; // one blank per sentence

  // the correct word index for sentence k: the number inside that sentence
  function answerFor(k) {
    var n = null;
    SENTENCES[k].forEach(function (part) { if (typeof part === "number") n = part; });
    return n;
  }

  var app = document.getElementById("game-app");
  if (!app) return;

  var phase = "start";
  var page = 0;            // phones show the sentences five at a time
  var slots = [];          // slot index -> word index or null (the word the student put there)
  var used = [];           // word index -> true when placed in a blank
  var selected = null;     // { side: "word"|"slot", id }
  var checked = false;
  var playRecorded = false;
  var msg = { text: "", kind: "" };

  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function sfx(name) {
    try { if (window.LASfx && typeof LASfx[name] === "function") LASfx[name](); } catch (e) {}
  }

  // phones: five sentences per page; larger screens: all ten.
  // If the sentences would not fit on a larger screen, switch to pages too.
  var forcedPaged = false;
  function pageSize() {
    var phone = window.matchMedia && window.matchMedia("(max-width: 559px)").matches;
    var h = window.innerHeight;
    if (phone) return h < 700 ? 4 : 5;
    return (h < 700 || forcedPaged) ? 5 : TOTAL;
  }
  function pageCount() { return Math.ceil(TOTAL / pageSize()); }

  function filledCount() {
    var n = 0;
    slots.forEach(function (w) { if (w !== null) n++; });
    return n;
  }
  function slotRight(k) { return slots[k] === answerFor(k); }
  function score() {
    var n = 0;
    for (var k = 0; k < TOTAL; k++) if (slotRight(k)) n++;
    return n;
  }
  function calcStars() {
    var s = score();
    if (s === TOTAL) return 3;
    if (s >= 8) return 2;
    if (s >= 6) return 1;
    return 0;
  }

  function saveProgress(stars) {
    if (!window.LAStars) return;
    if (!playRecorded) { LAStars.recordPlay(GAME_ID); playRecorded = true; }
    LAStars.save(GAME_ID, stars);
    try {
      if (typeof window.LAProgressSave === "function") {
        window.LAProgressSave({
          gameId: GAME_ID,
          gameName: GAME_NAME,
          category: "tactics-for-listening",
          unit: "basic-6",
          score: score(),
          maxScore: TOTAL,
          accuracy: Math.round((score() / TOTAL) * 100),
          completed: true,
          stars: stars
        });
      }
    } catch (e) {}
  }

  function startGame() {
    if (window.LAFinish) LAFinish.startTimer();
    slots = [];
    used = [];
    for (var k = 0; k < TOTAL; k++) slots.push(null);
    for (var w = 0; w < WORDS.length; w++) used.push(false);
    selected = null;
    checked = false;
    page = 0;
    playRecorded = false;
    msg = { text: "Tap a word, then a blank.", kind: "" };
    phase = "play";
    render();
  }

  function clearSlot(k) {
    var w = slots[k];
    if (w !== null) { used[w] = false; slots[k] = null; }
  }
  function placeWord(w, k) {
    clearSlot(k);
    if (used[w]) {
      // the word was in another blank: move it here
      var from = slots.indexOf(w);
      if (from !== -1) slots[from] = null;
    }
    slots[k] = w;
    used[w] = true;
    selected = null;
    sfx("click");
    msg = { text: filledCount() === TOTAL ? "All blanks filled. Check your answers." : "Good. Tap another word or blank.", kind: "" };
  }

  function tapWord(w) {
    if (checked) return;
    if (selected && selected.side === "slot") { placeWord(w, selected.id); renderPlay(); return; }
    if (used[w]) return;
    selected = (selected && selected.side === "word" && selected.id === w) ? null : { side: "word", id: w };
    msg = selected ? { text: "Now tap the blank for \u201c" + WORDS[w] + "\u201d.", kind: "" } : { text: "Tap a word, then a blank.", kind: "" };
    sfx("click");
    renderPlay();
  }

  function tapSlot(k) {
    if (checked) return;
    if (selected && selected.side === "word") { placeWord(selected.id, k); renderPlay(); return; }
    if (slots[k] !== null) {
      // take the word back into the box
      used[slots[k]] = false;
      slots[k] = null;
      selected = null;
      msg = { text: "Word taken back. Tap a word, then a blank.", kind: "" };
      sfx("click");
      renderPlay();
      return;
    }
    selected = (selected && selected.side === "slot" && selected.id === k) ? null : { side: "slot", id: k };
    msg = selected ? { text: "Now tap a word for this blank.", kind: "" } : { text: "Tap a word, then a blank.", kind: "" };
    renderPlay();
  }

  function check() {
    if (checked || filledCount() < TOTAL) return;
    checked = true;
    selected = null;
    sfx(score() === TOTAL ? "correct" : "win");
    renderPlay();
  }

  function finish() {
    var stars = calcStars();
    saveProgress(stars);
    phase = "done";
    sfx("win");
    if (window.LAFinish) {
      var timeMs = LAFinish.stopTimer ? LAFinish.stopTimer() : 0;
      LAFinish.show({
        gameId: GAME_ID,
        score: score(),
        total: TOTAL,
        stars: stars,
        accuracy: Math.round((score() / TOTAL) * 100),
        timeMs: timeMs,
        onAgain: startGame,
        onModes: function () { phase = "start"; render(); },
        backHref: BACK,
        save: false
      });
      return;
    }
    render();
  }

  /* ---------- views ---------- */

  function topBar(counter) {
    return (
      '<header class="lc-top">' +
      '<a class="lc-back" href="' + BACK + '" aria-label="Back to unit">←<span>Unit</span></a>' +
      '<div class="lc-top-center"><span class="lc-eyebrow">' + esc(UNIT) + "</span>" +
      "<strong>" + esc(GAME_NAME) + "</strong></div>" +
      '<span class="lc-counter">' + esc(counter || "") + "</span>" +
      "</header>"
    );
  }

  function wordHtml(w) {
    var cls = "cs-word";
    if (used[w]) cls += " is-used";
    if (selected && selected.side === "word" && selected.id === w) cls += " is-selected";
    return (
      '<button type="button" class="' + cls + '" data-w="' + w + '"' + (used[w] || checked ? " disabled" : "") + ">" +
      esc(WORDS[w]) + "</button>"
    );
  }

  function blankHtml(k) {
    var w = slots[k];
    var cls = "cs-blank";
    if (w !== null) cls += " is-filled";
    if (checked) cls += w !== null && w === answerFor(k) ? " is-right" : " is-wrong";
    if (selected && selected.side === "slot" && selected.id === k) cls += " is-selected";
    var label = w !== null ? WORDS[w] : "";
    // after checking, a wrong or empty blank shows the correct word
    var shown = checked && w !== answerFor(k) ? WORDS[answerFor(k)] : label;
    return (
      '<button type="button" class="' + cls + '" data-s="' + k + '"' + (checked ? " disabled" : "") + ' aria-label="Blank ' + (k + 1) + '">' +
      (shown ? esc(shown) : "<span class=\"cs-empty\">&nbsp;</span>") +
      "</button>"
    );
  }

  // each blank is identified by its sentence number (n), not by the answer word
  function sentenceHtml(sent, n) {
    var inner = sent.map(function (part) {
      return typeof part === "number" ? blankHtml(n) : esc(part);
    }).join("");
    return '<li class="cs-sentence"><span class="cs-num">' + (n + 1) + "</span><span class=\"cs-text\">" + inner + "</span></li>";
  }

  function answersHtml() {
    if (!checked) return "";
    return (
      '<p class="cs-key"><strong>Answers:</strong> ' +
      SENTENCES.map(function (_s, k) { return (k + 1) + ". " + esc(WORDS[answerFor(k)]); }).join(" · ") +
      "</p>"
    );
  }

  function footHtml() {
    if (checked) {
      var backAfter = page > 0 ? '<button type="button" class="cs-back" id="cs-prev">← Back</button>' : "";
      return (
        '<div class="mon-foot-action">' +
        backAfter +
        '<span class="mon-foot-text ' + (score() === TOTAL ? "is-ok" : "") + '">You got ' + score() + " of " + TOTAL + " right.</span>" +
        '<button type="button" class="mon-next" id="cs-results">See results →</button>' +
        "</div>"
      );
    }
    var lastPage = page >= pageCount() - 1;
    var back = page > 0 ? '<button type="button" class="cs-back" id="cs-prev">← Back</button>' : "";
    if (!lastPage) {
      return (
        '<div class="mon-foot-action">' +
        '<span class="mon-foot-text">' + filledCount() + " of " + TOTAL + " filled.</span>" +
        '<button type="button" class="mon-next" id="cs-next">Next sentences →</button>' +
        "</div>"
      );
    }
    if (filledCount() === TOTAL) {
      return (
        '<div class="mon-foot-action">' +
        back +
        '<span class="mon-foot-text">' + esc(msg.text) + "</span>" +
        '<button type="button" class="mon-next" id="cs-check">Check answers</button>' +
        "</div>"
      );
    }
    return (
      '<div class="mon-foot-action">' + back +
      '<span class="mon-foot-text">' + esc(msg.text || "Tap a word, then a blank.") + " " + filledCount() + " of " + TOTAL + " filled.</span></div>"
    );
  }

  function renderStart() {
    app.innerHTML =
      topBar("") +
      '<section class="lc-intro">' +
      '<div class="lc-intro-main">' +
      '<div class="lc-hero-icon" aria-hidden="true">🧩</div>' +
      "<h1>" + esc(GAME_NAME) + "</h1>" +
      '<p class="lc-intro-lede">Use the words in the box to complete the sentences.</p>' +
      '<div class="lc-start-row"><button type="button" class="lc-btn primary" id="cs-start">Start →</button></div>' +
      "</div>" +
      '<ol class="lc-steps">' +
      '<li><span class="tip-num">1</span><span>Tap a <strong>word</strong> from the box</span></li>' +
      '<li><span class="tip-num">2</span><span>Tap the <strong>blank</strong> it fits</span></li>' +
      '<li><span class="tip-num">3</span><span>Check your answers</span></li>' +
      "</ol></section>";
    document.getElementById("cs-start").onclick = startGame;
  }

  function renderPlay() {
    var size = pageSize();
    if (size === TOTAL) page = 0;
    var from = page * size;
    var shown = SENTENCES.slice(from, from + size);
    app.innerHTML =
      topBar(filledCount() + " / " + TOTAL) +
      '<main class="cs-main">' +
      '<section class="cs-bank" aria-label="Word box"><p class="cs-head">Word box</p>' +
      '<div class="cs-words">' + WORDS.map(function (_w, w) { return wordHtml(w); }).join("") + "</div></section>" +
      '<section class="cs-sentences" aria-label="Sentences"><ol class="cs-list">' +
      shown.map(function (sent, i) { return sentenceHtml(sent, from + i); }).join("") +
      "</ol></section>" +
      answersHtml() +
      '<div class="cs-foot">' + footHtml() + "</div>" +
      "</main>";
    bind();
  }

  function bind() {
    app.querySelectorAll("[data-w]").forEach(function (b) {
      b.onclick = function () { tapWord(+b.getAttribute("data-w")); };
    });
    app.querySelectorAll("[data-s]").forEach(function (b) {
      b.onclick = function () { tapSlot(+b.getAttribute("data-s")); };
    });
    var c = document.getElementById("cs-check");
    if (c) c.onclick = check;
    var r = document.getElementById("cs-results");
    if (r) r.onclick = finish;
    var n = document.getElementById("cs-next");
    if (n) n.onclick = function () { page++; msg = { text: "", kind: "" }; renderPlay(); };
    var pv = document.getElementById("cs-prev");
    if (pv) pv.onclick = function () { page = Math.max(0, page - 1); renderPlay(); };
    // safety net: if all ten sentences do not fit on this screen, use pages
    var list = app.querySelector(".cs-sentences");
    if (list && pageSize() === TOTAL && list.scrollHeight > list.clientHeight + 2 && !forcedPaged) {
      forcedPaged = true;
      renderPlay();
    }
  }

  // re-fit when the screen changes size between phone and larger screens
  if (window.matchMedia) {
    var mq = window.matchMedia("(max-width: 559px)");
    var onChange = function () { if (phase === "play" && !checked) renderPlay(); };
    if (mq.addEventListener) mq.addEventListener("change", onChange);
    else if (mq.addListener) mq.addListener(onChange);
  }

  function renderDone() {
    var s = score();
    var stars = calcStars();
    var headline = stars === 3 ? "Perfect!" : stars >= 2 ? "Great job!" : "Keep practising!";
    app.innerHTML =
      topBar("") +
      '<section class="lc-done"><div class="lc-result">' +
      '<div class="lc-ring" style="--p:' + Math.round((s / TOTAL) * 100) + '" aria-hidden="true"><div class="lc-ring-inner">' +
      '<span class="lc-ring-score">' + s + "</span>" +
      '<span class="lc-ring-of">of ' + TOTAL + "</span></div></div>" +
      '<div class="lc-star-row" aria-label="' + stars + ' of 3 stars">' +
      '<span class="star' + (stars >= 1 ? " filled" : "") + '">★</span>' +
      '<span class="star' + (stars >= 2 ? " filled" : "") + '">★</span>' +
      '<span class="star' + (stars >= 3 ? " filled" : "") + '">★</span>' +
      "</div>" +
      "<h1>" + headline + "</h1>" +
      "<p>You got " + s + " of " + TOTAL + " sentences right.</p>" +
      '<div class="lc-done-actions">' +
      '<button type="button" class="lc-btn primary" id="cs-again">Play again</button>' +
      '<a class="lc-btn secondary" href="' + BACK + '">Back to unit</a>' +
      "</div></div></section>";
    document.getElementById("cs-again").onclick = startGame;
  }

  function render() {
    if (phase === "start") renderStart();
    else if (phase === "play") renderPlay();
    else renderDone();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", render);
  } else {
    render();
  }
})();
