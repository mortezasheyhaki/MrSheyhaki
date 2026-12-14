/* Complete the sentences · Tactics For Listening Basic Unit 6
 * Put the words from the word box into the blanks.
 *   Drag a word onto a blank (or drag a placed word onto another blank).
 *   Drag a placed word back onto the word box to remove it.
 *   Or tap a word, then a blank. Tap a filled blank to take its word back.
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
  // sentence parts: text, or a number = blank. The number is the answer word's index.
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
  var TOTAL = SENTENCES.length;

  // the correct word index for sentence k
  function answerFor(k) {
    var n = null;
    SENTENCES[k].forEach(function (part) { if (typeof part === "number") n = part; });
    return n;
  }

  var app = document.getElementById("game-app");
  if (!app) return;

  var phase = "start";
  var page = 0;
  var lastSize = 0;         // page size used for the last drawing
  var shrink = 0;           // how many steps smaller the pages are (when a screen is very short)
  var slots = [];           // sentence index -> word index placed in that blank, or null
  var used = [];            // word index -> true when placed in a blank
  var selected = null;      // { side: "word"|"slot", id }
  var checked = false;
  var playRecorded = false;
  var msg = { text: "", kind: "" };

  // drag state
  var drag = null;          // { src, word, startX, startY, moved, ghost, over }
  var justDragged = false;

  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function sfx(name) {
    try { if (window.LASfx && typeof LASfx[name] === "function") LASfx[name](); } catch (e) {}
  }

  /* ---------- layout: how many sentences per page ---------- */

  function pageSize() {
    var phone = window.matchMedia && window.matchMedia("(max-width: 559px)").matches;
    var base = (phone || window.innerHeight < 680) ? 4 : 5;
    return Math.max(3, base - shrink);
  }
  function pageCount() { return Math.ceil(TOTAL / pageSize()); }

  /* ---------- state ---------- */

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
    lastSize = 0;
    shrink = 0;
    playRecorded = false;
    msg = { text: "Drag a word into a blank, or tap a word and then a blank.", kind: "" };
    phase = "play";
    fitPages();
  }

  /* ---------- moves (used by taps and drags) ---------- */

  // put word w into blank k. If w was in another blank, it moves; if k was full, its word goes back to the box.
  function placeWord(w, k) {
    if (slots[k] !== null) used[slots[k]] = false;
    var from = slots.indexOf(w);
    if (from !== -1) slots[from] = null;
    slots[k] = w;
    used[w] = true;
    selected = null;
    sfx("click");
    msg = filledCount() === TOTAL
      ? { text: "All blanks filled. Check your answers.", kind: "" }
      : { text: "Good. Keep going.", kind: "" };
  }

  // take the word out of blank k and back into the box
  function returnWord(k) {
    if (slots[k] === null) return;
    used[slots[k]] = false;
    slots[k] = null;
    selected = null;
    sfx("click");
    msg = { text: "Word back in the box.", kind: "" };
  }

  /* ---------- taps ---------- */

  function tapWord(w) {
    if (checked) return;
    if (selected && selected.side === "slot") { placeWord(w, selected.id); fitPages(); return; }
    if (used[w]) return;
    selected = (selected && selected.side === "word" && selected.id === w) ? null : { side: "word", id: w };
    msg = selected ? { text: "Now tap the blank for \u201c" + WORDS[w] + "\u201d.", kind: "" }
                   : { text: "Drag a word into a blank, or tap a word and then a blank.", kind: "" };
    sfx("click");
    renderPlay();
  }

  function tapSlot(k) {
    if (checked) return;
    if (selected && selected.side === "word") { placeWord(selected.id, k); fitPages(); return; }
    if (slots[k] !== null) { returnWord(k); fitPages(); return; }
    selected = (selected && selected.side === "slot" && selected.id === k) ? null : { side: "slot", id: k };
    msg = selected ? { text: "Now tap a word for this blank.", kind: "" }
                   : { text: "Drag a word into a blank, or tap a word and then a blank.", kind: "" };
    renderPlay();
  }

  /* ---------- drag and drop (mouse and touch) ---------- */

  function sourceWord(src) {
    var parts = src.split(":");
    return parts[0] === "tray" ? +parts[1] : slots[+parts[1]];
  }

  function dropTargetAt(x, y) {
    var el = document.elementFromPoint(x, y);
    var t = el && el.closest ? el.closest("[data-drop]") : null;
    return t ? t.getAttribute("data-drop") : null;
  }

  function markOver(target) {
    if (drag && drag.over === target) return;
    if (drag && drag.over) clearOver();
    if (drag) drag.over = target;
    if (!target) return;
    if (target === "tray") {
      var tray = app.querySelector(".cs-tray");
      if (tray) tray.classList.add("is-over");
    } else {
      var b = app.querySelector('[data-drop="' + target + '"]');
      if (b) b.classList.add("is-over");
    }
  }
  function clearOver() {
    app.querySelectorAll(".is-over").forEach(function (n) { n.classList.remove("is-over"); });
    if (drag) drag.over = null;
  }

  function moveGhost(x, y) {
    if (!drag || !drag.ghost) return;
    drag.ghost.style.left = x + "px";
    drag.ghost.style.top = (y - 26) + "px";
  }

  function startDrag(x, y) {
    drag.moved = true;
    var g = document.createElement("div");
    g.className = "cs-ghost";
    g.textContent = WORDS[drag.word];
    document.body.appendChild(g);
    drag.ghost = g;
    var srcEl = app.querySelector('[data-src="' + drag.src + '"]');
    if (srcEl) srcEl.classList.add("is-dragging");
    moveGhost(x, y);
  }

  function onPointerDown(e) {
    if (checked || e.button > 0) return;
    var el = e.target.closest ? e.target.closest("[data-src]") : null;
    if (!el) return;
    var src = el.getAttribute("data-src");
    var w = sourceWord(src);
    if (w === null || w === undefined) return;
    drag = { src: src, word: w, startX: e.clientX, startY: e.clientY, moved: false, ghost: null, over: null };
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("pointercancel", onPointerCancel);
  }

  function onPointerMove(e) {
    if (!drag) return;
    if (!drag.moved) {
      var dx = e.clientX - drag.startX, dy = e.clientY - drag.startY;
      if (Math.abs(dx) + Math.abs(dy) < 8) return;
      startDrag(e.clientX, e.clientY);
    }
    e.preventDefault();
    moveGhost(e.clientX, e.clientY);
    markOver(dropTargetAt(e.clientX, e.clientY));
  }

  function endDrag() {
    window.removeEventListener("pointermove", onPointerMove);
    window.removeEventListener("pointerup", onPointerUp);
    window.removeEventListener("pointercancel", onPointerCancel);
    if (drag && drag.ghost) drag.ghost.remove();
    clearOver();
    drag = null;
  }

  function onPointerUp(e) {
    if (!drag) return;
    var moved = drag.moved;
    var target = moved ? dropTargetAt(e.clientX, e.clientY) : null;
    var src = drag.src, w = drag.word;
    endDrag();
    if (!moved) return;            // a tap: the click handler takes it from here
    justDragged = true;
    setTimeout(function () { justDragged = false; }, 300);
    if (target && target.indexOf("blank:") === 0) {
      var k = +target.split(":")[1];
      if (src.indexOf("tray:") === 0) placeWord(w, k);
      else if (+src.split(":")[1] !== k) placeWord(w, k);   // moving between blanks
      fitPages();
    } else if (target === "tray" && src.indexOf("blank:") === 0) {
      returnWord(+src.split(":")[1]);
      fitPages();
    } else {
      renderPlay();
    }
  }

  function onPointerCancel() { endDrag(); renderPlay(); }

  /* ---------- check and finish ---------- */

  function check() {
    if (checked || filledCount() < TOTAL) return;
    checked = true;
    selected = null;
    sfx(score() === TOTAL ? "correct" : "win");
    page = 0;     // review the results from the first sentence
    fitPages();   // the results can be taller (correct words are longer), so re-measure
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
    var attrs = used[w] || checked ? " disabled" : "";
    return (
      '<button type="button" class="' + cls + '" data-w="' + w + '" data-src="tray:' + w + '"' + attrs + ">" +
      esc(WORDS[w]) + "</button>"
    );
  }

  function blankHtml(k) {
    var w = slots[k];
    var cls = "cs-blank";
    if (w !== null) cls += " is-filled";
    if (checked) cls += slotRight(k) ? " is-right" : " is-wrong";
    if (selected && selected.side === "slot" && selected.id === k) cls += " is-selected";
    var text;
    if (checked && !slotRight(k)) text = WORDS[answerFor(k)];
    else if (w !== null) text = WORDS[w];
    else text = "";
    var src = (w !== null && !checked) ? ' data-src="blank:' + k + '"' : "";
    return (
      '<button type="button" class="' + cls + '" data-s="' + k + '" data-drop="blank:' + k + '"' + src +
      (checked ? " disabled" : "") + ' aria-label="Blank ' + (k + 1) + (text ? ": " + esc(text) : ": empty") + '">' +
      (text ? esc(text) : '<span class="cs-empty" aria-hidden="true"></span>') +
      "</button>"
    );
  }

  function cardHtml(sent, k) {
    var inner = sent.map(function (part) {
      return typeof part === "number" ? blankHtml(k) : esc(part);
    }).join("");
    var state = checked ? (slotRight(k) ? " is-right" : " is-wrong") : (slots[k] !== null ? " is-filled" : "");
    return (
      '<li class="cs-card' + state + '">' +
      '<span class="cs-num">' + (k + 1) + "</span>" +
      '<p class="cs-sentence">' + inner + "</p>" +
      "</li>"
    );
  }

  function footHtml(from, to) {
    var last = page >= pageCount() - 1;
    var all = filledCount() === TOTAL;
    var back = page > 0
      ? '<button type="button" class="cs-navbtn" id="cs-prev">← Back</button>'
      : '<span class="cs-navspacer" aria-hidden="true"></span>';
    var right, center;
    if (checked) {
      right = '<button type="button" class="cs-navbtn primary" id="cs-results">See results →</button>';
      center = '<span class="cs-status ' + (score() === TOTAL ? "is-ok" : "") + '">You got ' + score() + " of " + TOTAL + " right.</span>";
    } else {
      if (all) right = '<button type="button" class="cs-navbtn primary" id="cs-check">Check answers</button>';
      else if (!last) right = '<button type="button" class="cs-navbtn primary" id="cs-next">Next →</button>';
      else right = '<span class="cs-navspacer" aria-hidden="true"></span>';
      center = '<span class="cs-status">' + (all ? "All blanks filled." : "Sentences " + (from + 1) + "–" + to + " of " + TOTAL + " · " + filledCount() + " filled") + "</span>";
    }
    return '<div class="cs-footrow">' + back + center + right + "</div>";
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
      '<li><span class="tip-num">1</span><span>Drag a <strong>word</strong> into a blank</span></li>' +
      '<li><span class="tip-num">2</span><span>Or tap a word, then the <strong>blank</strong></span></li>' +
      '<li><span class="tip-num">3</span><span>Check your answers</span></li>' +
      "</ol></section>";
    document.getElementById("cs-start").onclick = startGame;
  }

  function renderPlay() {
    var size = pageSize();
    // keep the same first sentence on screen when the page size changes
    if (lastSize && lastSize !== size) page = Math.floor((page * lastSize) / size);
    lastSize = size;
    if (page > pageCount() - 1) page = pageCount() - 1;
    var from = page * size;
    var to = Math.min(from + size, TOTAL);
    var pct = Math.round((filledCount() / TOTAL) * 100);
    var cards = [];
    for (var k = from; k < to; k++) cards.push(cardHtml(SENTENCES[k], k));

    app.innerHTML =
      topBar(filledCount() + " / " + TOTAL) +
      '<main class="cs-main">' +
      '<div class="cs-progress" aria-hidden="true"><span style="width:' + pct + '%"></span></div>' +
      '<section class="cs-stage" aria-label="Sentences">' +
      '<ol class="cs-list">' + cards.join("") + "</ol>" +
      "</section>" +
      '<section class="cs-tray" data-drop="tray" aria-label="Word box">' +
      '<div class="cs-tray-head"><span class="cs-tray-title">Word box</span>' +
      '<span class="cs-hint">Drag a word, or tap it</span></div>' +
      '<div class="cs-words">' + WORDS.map(function (_w, w) { return wordHtml(w); }).join("") + "</div>" +
      "</section>" +
      '<div class="cs-foot">' + footHtml(from, to) + "</div>" +
      "</main>";

    bind();
  }

  // measure once, when the game starts or the screen changes size:
  // if the sentences do not fit, use smaller pages
  function fitPages() {
    shrink = 0;
    renderPlay();
    for (var i = 0; i < 3; i++) {
      var stage = app.querySelector(".cs-stage");
      if (!stage || stage.scrollHeight <= stage.clientHeight + 2 || pageSize() <= 3) break;
      shrink++;
      renderPlay();
    }
  }

  function bind() {
    app.querySelectorAll("[data-w]").forEach(function (b) {
      b.onclick = function () { if (!justDragged) tapWord(+b.getAttribute("data-w")); };
    });
    app.querySelectorAll("[data-s]").forEach(function (b) {
      b.onclick = function () { if (!justDragged) tapSlot(+b.getAttribute("data-s")); };
    });
    var c = document.getElementById("cs-check");
    if (c) c.onclick = check;
    var r = document.getElementById("cs-results");
    if (r) r.onclick = finish;
    var n = document.getElementById("cs-next");
    if (n) n.onclick = function () { page++; msg = { text: "", kind: "" }; renderPlay(); };
    var p = document.getElementById("cs-prev");
    if (p) p.onclick = function () { page = Math.max(0, page - 1); renderPlay(); };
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

  // drag starts from the word box and from placed words
  app.addEventListener("pointerdown", onPointerDown);

  // re-fit when the screen changes size
  if (window.matchMedia) {
    var mq = window.matchMedia("(max-width: 559px)");
    var onChange = function () { if (phase === "play" && !drag) fitPages(); };
    if (mq.addEventListener) mq.addEventListener("change", onChange);
    else if (mq.addListener) mq.addListener(onChange);
  }
  window.addEventListener("resize", function () { if (phase === "play" && !drag) fitPages(); });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", render);
  } else {
    render();
  }
})();
