/* Read the blogs · Teen2Teen 2 Unit 1 · reading
 * Two blogs about Akiro and Beatriz. Four parts:
 *   1. What are Akiro and Beatriz wearing? (typed)
 *   2. True or false? (choose T or F)
 *   3. Correct the false statements (typed; the first is the example)
 *   4. Complete the statements with a relationship word (typed; the first is the example)
 * Uses UAKit (shared/ua-kit.js) and MSVoice (read-aloud) like the Unit 2 reading game.
 */
(function () {
  "use strict";

  var K = window.UAKit;
  if (!K) return;
  var GAME_ID = "t2t2-u1-read-blogs";
  var TITLE = "Read the blogs";

  var BLOGS = [
    { who: "Akiro", meta: "Akiro, 15 · Tokyo", text: "Today’s an important day for my family. I’m at my brother, Haruto’s, Coming of Age Day party for his twentieth birthday. My brother is wearing black pants and a black jacket. He isn’t wearing traditional Japanese clothes. My sister and her friends are wearing traditional kimonos. Cool! I’m wearing a white shirt. My cousin, Eiji, is singing and dancing like Justin Bieber, and my grandparents are listening. Oh no! He can’t sing very well. ;-)" },
    { who: "Beatriz", meta: "Beatriz, 14 · Mexico City", text: "I’m at my cousin, Elena’s, fifteenth birthday party. Our aunts, uncles, cousins, friends, and neighbors are all here to celebrate Elena’s quinceañera. I’m wearing a new dress and new red shoes. This is a photo of Elena: she’s dancing with her father, Frank. She can dance really well, and she’s wearing a beautiful new dress, too. I can’t wait for my fifteenth birthday party next year!" }
  ];

  // Part 1: what are they wearing? groups = every group must appear in the answer.
  var PART1 = [
    { id: "1a", who: "Akiro", groups: [["white shirt"]], display: "a white shirt" },
    { id: "1b", who: "Beatriz", groups: [["dress"], ["red shoe"]], display: "a new dress and red shoes" }
  ];

  // Part 2: true (T) or false (F)
  var PART2 = [
    { id: "2a", text: "Akiro’s brother is nineteen years old.",       answer: "F", hint: "Check Akiro’s blog: how old is Haruto?" },
    { id: "2b", text: "Haruto isn’t wearing traditional Japanese clothes.", answer: "F", hint: "Read Akiro’s blog: what is Haruto wearing?" },
    { id: "2c", text: "Akiro is wearing a black shirt.",              answer: "F", hint: "Read Akiro’s blog: what colour is her shirt?" },
    { id: "2d", text: "It’s Elena’s fifteenth birthday party.",       answer: "T", hint: "Read Beatriz’s blog." },
    { id: "2e", text: "Only Elena’s family are at the party.",        answer: "F", hint: "Read Beatriz’s blog: who else is at the party?" },
    { id: "2f", text: "Elena can dance very well.",                   answer: "T", hint: "Read Beatriz’s blog: how well can Elena dance?" }
  ];

  // Part 3: correct the false statements (3a is the example, already written)
  var PART3_EXAMPLE = { id: "3ex", wrong: "Akiro’s brother is nineteen years old.", display: "Akiro’s brother is twenty years old." };
  var PART3 = [
    { id: "3b", wrong: "Haruto isn’t wearing traditional Japanese clothes.", groups: [["traditional japanese clothes"], ["wear"]], hint: "Haruto is wearing traditional Japanese clothes.", display: "Haruto is wearing traditional Japanese clothes." },
    { id: "3c", wrong: "Akiro is wearing a black shirt.",                     groups: [["white shirt"]],                          hint: "Akiro is wearing a white shirt.",            display: "Akiro is wearing a white shirt." },
    { id: "3d", wrong: "Only Elena’s family are at the party.",               groups: [["aunt", "uncle", "cousin", "friend", "neighbor"]], hint: "Other people are at the party too: aunts, uncles, friends and neighbors.", display: "Her aunts, uncles, cousins, friends and neighbors are at the party too." }
  ];

  // Part 4: relationship words (4a is the example, already written)
  var PART4_EXAMPLE = { id: "4ex", text: "He’s twenty years old and he’s having a party. Akiro’s ___.", display: "brother" };
  var PART4 = [
    { id: "4b", text: "He isn’t singing very well. Akiro’s ___.",                accepted: ["brother"], display: "brother" },
    { id: "4c", text: "They’re wearing traditional Japanese clothes. Akiro’s ___ and ___.", accepted: ["sister"], accepted2: ["friend", "friends"], display: "sister and friends" },
    { id: "4d", text: "They’re listening to Eiji. Akiro’s ___.",                 accepted: ["cousin"], display: "cousin" },
    { id: "4e", text: "Frank is dancing with Elena. He’s Elena’s ___ and Beatriz’s ___.", accepted: ["father"], accepted2: ["uncle"], display: "father and uncle" },
    { id: "4f", text: "She can dance very well. Beatriz’s ___.",               accepted: ["cousin"], display: "cousin" }
  ];

  // one scored item per row: 2 (part 1) + 6 (part 2) + 3 (part 3) + 5 (part 4) = 16
  var TOTAL = PART1.length + PART2.length + PART3.length + PART4.length;

  var state = {};            // id -> { done: bool, value: string, value2: string, fb: {text, kind}, misses: 0 }
  var mistakes = 0;
  var finished = false;
  var savedStars = 0;
  var app = document.getElementById("game-app");
  if (!app) return;

  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function sfx(name) { if (K && K.sfx) K.sfx(name); }
  function norm(s) {
    return String(s).toLowerCase().replace(/[’']/g, "").replace(/[.,!?;:]/g, "").replace(/\s+/g, " ").trim();
  }
  function st(id) { return state[id] || (state[id] = { done: false, value: "", value2: "", fb: { text: "", kind: "" }, misses: 0 }); }

  function allGroupsIn(text, groups) {
    var t = norm(text);
    return groups.every(function (g) { return g.some(function (w) { return t.indexOf(w) !== -1; }); });
  }
  function acceptedWord(text, list) {
    var t = norm(text);
    return list.some(function (w) { return t === w || t === "the " + w || t === "a " + w; });
  }

  function counts() {
    var done = Object.keys(state).filter(function (k) { return state[k].done; }).length;
    return { total: done };
  }
  function pct() { return Math.round((counts().total / TOTAL) * 100); }

  function starsFromMistakes() {
    if (mistakes === 0) return 3;
    if (mistakes <= 3) return 2;
    if (mistakes <= 8) return 1;
    return 0;
  }

  /* ── checks ── */
  function markDone(id, fbText) {
    var s = st(id);
    s.done = true;
    s.fb = { text: fbText || "", kind: "ok" };
  }
  function miss(id, text) {
    var s = st(id);
    s.misses++;
    mistakes++;
    s.fb = { text: text, kind: "bad" };
    try { K.recordMistake({ game: GAME_ID, item: id }); } catch (e) {}
    sfx("wrong");
  }

  function checkPart1(id, value) {
    var item = PART1.filter(function (x) { return x.id === id; })[0];
    st(id).value = value;
    if (!value.trim()) return miss(id, "Write a sentence first.");
    if (allGroupsIn(value, item.groups)) { markDone(id, "Yes! " + item.display + "."); sfx("correct"); }
    else miss(id, "Not quite. Look at the picture and the blog again.");
  }

  function checkPart2(id, choice) {
    var item = PART2.filter(function (x) { return x.id === id; })[0];
    st(id).value = choice;
    if (choice === item.answer) { markDone(id, choice === "T" ? "True." : "False."); sfx("correct"); }
    else miss(id, "Not quite. " + item.hint);
  }

  function checkPart3(id, value) {
    var item = PART3.filter(function (x) { return x.id === id; })[0];
    st(id).value = value;
    if (!value.trim()) return miss(id, "Write the correct sentence first.");
    if (allGroupsIn(value, item.groups) && norm(value).indexOf(item.groups[0][0]) !== -1) { markDone(id, "Yes! " + item.display); sfx("correct"); }
    else miss(id, "Not quite. Hint: " + item.hint);
  }

  function checkPart4(id, value, value2) {
    var item = PART4.filter(function (x) { return x.id === id; })[0];
    var s = st(id);
    s.value = value; s.value2 = value2;
    var ok1 = acceptedWord(value, item.accepted);
    var ok2 = item.accepted2 ? acceptedWord(value2, item.accepted2) : true;
    if (!value.trim() || (item.accepted2 && !value2.trim())) return miss(id, "Fill in every blank.");
    if (ok1 && ok2) { markDone(id, "Yes! " + item.display + "."); sfx("correct"); }
    else miss(id, "Not quite. Think about how Akiro or Beatriz is related to the person.");
  }

  /* ── views ── */
  function renderBlogs() {
    return BLOGS.map(function (b) {
      return (
        '<div class="roc-blog">' +
          '<div class="roc-blog-head"><span class="roc-blog-who">' + esc(b.meta) + "</span>" +
          '<button type="button" class="ms-hear-btn" data-hear="' + esc(b.text) + '" aria-label="Listen to ' + esc(b.who) + "’s blog\" title=\"Listen\">🔊</button></div>" +
          '<p class="roc-blog-text">' + esc(b.text) + "</p>" +
        "</div>"
      );
    }).join("");
  }

  function fbHtml(s) {
    return '<p class="roc-item-fb' + (s.fb.kind ? " " + (s.fb.kind === "ok" ? "is-ok" : "is-bad") : "") + '">' + esc(s.fb.text) + "</p>";
  }

  function doneCard(label, solved) {
    return (
      '<div class="roc-item-card is-done"><div class="roc-item-top"><span class="roc-item-label">' + label + "</span>" +
      '<span class="roc-ok-pill">✓ Done</span></div><div class="roc-solved-val">✓ ' + esc(solved) + "</div></div>"
    );
  }

  function renderPart1() {
    return PART1.map(function (item) {
      var s = st(item.id);
      if (s.done) return doneCard(esc(item.who), item.display);
      return (
        '<div class="roc-item-card"><div class="roc-item-top"><span class="roc-item-label">' + esc(item.who) + " is wearing …</span></div>" +
        '<form class="roc-form" data-p1="' + item.id + '" autocomplete="off">' +
          '<input type="text" class="roc-input" name="v" value="' + esc(s.value) + '" placeholder="write a sentence" aria-label="What is ' + esc(item.who) + ' wearing?">' +
          '<button type="submit" class="roc-mini-btn">Check</button>' +
        "</form>" + fbHtml(s) + "</div>"
      );
    }).join("");
  }

  function renderPart2() {
    return PART2.map(function (item) {
      var s = st(item.id);
      var pick = function (v, label) {
        var cls = "roc-hint-btn" + (s.done && s.value === v ? " is-picked" : "");
        return '<button type="button" class="' + cls + '" data-p2="' + item.id + '" data-v="' + v + '"' + (s.done ? " disabled" : "") + ">" + label + "</button>";
      };
      return (
        '<div class="roc-item-card' + (s.done ? " is-done" : "") + '">' +
          '<div class="roc-item-top"><span class="roc-item-label">' + esc(item.text) + "</span>" +
          '<span class="roc-tf">' + pick("T", "T") + pick("F", "F") + "</span></div>" +
          fbHtml(s) +
        "</div>"
      );
    }).join("");
  }

  function renderPart3() {
    var ex = '<div class="roc-item-card is-example"><div class="roc-item-top"><span class="roc-item-label">' + esc(PART3_EXAMPLE.wrong) + '</span><span class="roc-ex-pill">Example</span></div><div class="roc-solved-val">' + esc(PART3_EXAMPLE.display) + "</div></div>";
    return ex + PART3.map(function (item) {
      var s = st(item.id);
      if (s.done) return doneCard(esc(item.wrong), item.display);
      return (
        '<div class="roc-item-card"><div class="roc-item-top"><span class="roc-item-label">' + esc(item.wrong) + "</span></div>" +
        '<form class="roc-form" data-p3="' + item.id + '" autocomplete="off">' +
          '<input type="text" class="roc-input" name="v" value="' + esc(s.value) + '" placeholder="write the correct sentence" aria-label="Correct sentence">' +
          '<button type="submit" class="roc-mini-btn">Check</button>' +
        "</form>" + fbHtml(s) + "</div>"
      );
    }).join("");
  }

  function renderPart4() {
    var ex = '<div class="roc-item-card is-example"><div class="roc-item-top"><span class="roc-item-label">' + esc(PART4_EXAMPLE.text) + '</span><span class="roc-ex-pill">Example</span></div><div class="roc-solved-val">' + esc(PART4_EXAMPLE.display) + "</div></div>";
    return ex + PART4.map(function (item) {
      var s = st(item.id);
      if (s.done) return doneCard(esc(item.text), item.display);
      var two = !!item.accepted2;
      return (
        '<div class="roc-item-card"><div class="roc-item-top"><span class="roc-item-label">' + esc(item.text) + "</span></div>" +
        '<form class="roc-form" data-p4="' + item.id + '" autocomplete="off">' +
          '<input type="text" class="roc-input" name="v" value="' + esc(s.value) + '" placeholder="relationship word" aria-label="Relationship word">' +
          (two ? '<input type="text" class="roc-input" name="v2" value="' + esc(s.value2) + '" placeholder="second word" aria-label="Second relationship word">' : "") +
          '<button type="submit" class="roc-mini-btn">Check</button>' +
        "</form>" + fbHtml(s) + "</div>"
      );
    }).join("");
  }

  function renderFinish() {
    if (!finished) {
      var left = TOTAL - counts().total;
      return '<div class="roc-pending-note">Complete ' + left + " more " + (left === 1 ? "item" : "items") + " to finish and earn your stars.</div>";
    }
    return K.done({
      gameId: GAME_ID,
      score: TOTAL,
      total: TOTAL,
      stars: savedStars,
      scoreText: TOTAL + " / " + TOTAL + " completed · " + mistakes + (mistakes === 1 ? " miss" : " misses"),
      againId: "rbl-again"
    });
  }

  function renderShell() {
    var c = counts();
    app.innerHTML =
      '<div class="roc-sticky-head"><div class="roc-sticky-inner">' +
        K.topbar({ kicker: "Teen2Teen 2 · Unit 1 · Reading", title: TITLE, count: c.total + " / " + TOTAL, pct: pct() }) +
      "</div></div>" +
      '<div class="roc-page">' +
        '<nav class="roc-nav" aria-label="Reading sections">' +
          '<a class="roc-nav-btn" href="#rbl-blogs">📱 Blogs</a>' +
          '<a class="roc-nav-btn" href="#rbl-part-1">Part 1</a>' +
          '<a class="roc-nav-btn" href="#rbl-part-2">Part 2</a>' +
          '<a class="roc-nav-btn" href="#rbl-part-3">Part 3</a>' +
          '<a class="roc-nav-btn" href="#rbl-part-4">Part 4</a>' +
          '<span class="roc-misses-pill">' + mistakes + (mistakes === 1 ? " miss" : " misses") + "</span>" +
        "</nav>" +
        '<section class="roc-window" id="rbl-blogs" aria-label="Blogs">' +
          '<div class="roc-win-bar"><div class="roc-win-left"><span class="roc-win-title">Read the blogs</span></div>' +
          '<div class="roc-win-right">' + K.speedButton() + "</div></div>" +
          '<div class="roc-win-body">' + renderBlogs() + "</div>" +
        "</section>" +
        '<section class="ua-card roc-section" id="rbl-part-1"><div class="roc-sec-head"><div class="roc-sec-title-wrap"><span class="roc-part-num">1</span>' +
          "<div><h2>What are Akiro and Beatriz wearing?</h2><p class=\"roc-sec-sub\">Write one sentence for each.</p></div></div></div>" +
          '<div class="roc-qa-grid">' + renderPart1() + "</div></section>" +
        '<section class="ua-card roc-section" id="rbl-part-2"><div class="roc-sec-head"><div class="roc-sec-title-wrap"><span class="roc-part-num">2</span>' +
          "<div><h2>True or false?</h2><p class=\"roc-sec-sub\">Choose T or F for each statement.</p></div></div></div>" +
          '<div class="roc-qa-grid">' + renderPart2() + "</div></section>" +
        '<section class="ua-card roc-section" id="rbl-part-3"><div class="roc-sec-head"><div class="roc-sec-title-wrap"><span class="roc-part-num">3</span>' +
          "<div><h2>Correct the false statements</h2><p class=\"roc-sec-sub\">Write each false statement correctly, using the blogs.</p></div></div></div>" +
          '<div class="roc-qa-grid">' + renderPart3() + "</div></section>" +
        '<section class="ua-card roc-section" id="rbl-part-4"><div class="roc-sec-head"><div class="roc-sec-title-wrap"><span class="roc-part-num">4</span>' +
          "<div><h2>Complete the statements with a relationship word</h2><p class=\"roc-sec-sub\">Use brother, sister, cousin, father, uncle, friend …</p></div></div></div>" +
          '<div class="roc-qa-grid">' + renderPart4() + "</div></section>" +
        '<section class="roc-finish-wrap" id="rbl-finish">' + renderFinish() + "</section>" +
      "</div>";

    K.afterRender(app, "roc");
    app.querySelectorAll("button.ms-hear-btn[data-hear]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        if (!window.MSVoice || typeof window.MSVoice.speak !== "function") { btn.title = "Voice helper is still loading."; return; }
        window.MSVoice.speak(btn.getAttribute("data-hear"), { button: btn, onError: function (m) { btn.title = m || "Voice unavailable right now."; } });
      });
    });
    bind();
  }

  function bind() {
    app.querySelectorAll("form[data-p1]").forEach(function (f) {
      f.addEventListener("submit", function (e) { e.preventDefault(); var id = f.getAttribute("data-p1"); checkPart1(id, f.querySelector("input").value); update(); });
    });
    app.querySelectorAll("form[data-p3]").forEach(function (f) {
      f.addEventListener("submit", function (e) { e.preventDefault(); var id = f.getAttribute("data-p3"); checkPart3(id, f.querySelector("input").value); update(); });
    });
    app.querySelectorAll("form[data-p4]").forEach(function (f) {
      f.addEventListener("submit", function (e) {
        e.preventDefault();
        var inputs = f.querySelectorAll("input");
        checkPart4(f.getAttribute("data-p4"), inputs[0].value, inputs[1] ? inputs[1].value : "");
        update();
      });
    });
    app.querySelectorAll("button[data-p2]").forEach(function (b) {
      b.addEventListener("click", function () { checkPart2(b.getAttribute("data-p2"), b.getAttribute("data-v")); update(); });
    });
    var again = document.getElementById("rbl-again");
    if (again) again.onclick = function () { reset(); };
  }

  function update() {
    if (!finished && counts().total >= TOTAL) finish();
    else renderShell();
  }

  function finish() {
    finished = true;
    savedStars = starsFromMistakes();
    try {
      if (window.LAStars) {
        LAStars.recordPlay(GAME_ID);
        if (savedStars > 0) LAStars.save(GAME_ID, savedStars);
      }
    } catch (e) {}
    sfx("win");
    renderShell();
    var fin = document.getElementById("rbl-finish");
    if (fin) fin.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  function reset() {
    state = {};
    mistakes = 0;
    finished = false;
    savedStars = 0;
    renderShell();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  renderShell();
})();
