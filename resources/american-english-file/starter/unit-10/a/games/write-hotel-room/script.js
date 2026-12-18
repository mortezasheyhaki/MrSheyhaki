/* Write Hotel Room Sentences · American English File Starter Unit 10A
 * Look at the picture. Write a + or − sentence about each thing in the hotel room.
 * One scrolling page: picture on top, the activity below. Items 1–2 are examples (not scored).
 * Uses LAStars + LAFinish + LASfx when present.
 */
(function () {
  "use strict";

  var GAME_ID = "starter-10a-write-hotel-room";
  var GAME_NAME = "Write Hotel Room Sentences";
  var BACK = "../";
  var REVEAL_AFTER = 3;
  var PICTURE = "https://cdn.imgurl.ir/uploads/x182051_.png";

  // word = the prompt · plural = needs are/aren't · pos = true: There's a / There are some · false: There isn't a / There aren't any
  var ITEMS = [
    { word: "TV",      noun: "TV",      plural: false, pos: false, example: true },
    { word: "chairs",  noun: "chairs",  plural: true,  pos: true,  example: true },
    { word: "pillows", noun: "pillows", plural: true,  pos: true },
    { word: "shower",  noun: "shower",  plural: false, pos: true },
    { word: "lamps",   noun: "lamps",   plural: true,  pos: false },
    { word: "bathtub", noun: "bathtub", plural: false, pos: false },
    { word: "towels",  noun: "towels",  plural: true,  pos: true },
    { word: "closet",  noun: "closet",  plural: false, pos: false }
  ];
  var SCORED = ITEMS.filter(function (s) { return !s.example; });
  var TOTAL = SCORED.length;

  var app = document.getElementById("game-app");
  if (!app) return;
  var state, rows, doneCount, firstTry;

  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  function sfx(n) { try { if (window.LASfx && typeof LASfx[n] === "function") LASfx[n](); } catch (e) {} }

  /* ---------- answers ---------- */
  function answerText(s) {
    if (s.pos) return s.plural ? "There are some " + s.noun + "." : "There’s a " + s.noun + ".";
    return s.plural ? "There aren’t any " + s.noun + "." : "There isn’t a " + s.noun + ".";
  }
  function normalize(t) {
    return String(t || "").toLowerCase().replace(/[’‘`´ʼ]/g, "'").replace(/\s+/g, " ").replace(/[.!\s]+$/, "").trim();
  }
  function accepted(s) {
    var n = s.noun, list;
    if (s.pos) list = s.plural ? ["there are some " + n] : ["there's a " + n, "there is a " + n];
    else list = s.plural ? ["there aren't any " + n, "there are not any " + n]
                         : ["there isn't a " + n, "there is not a " + n, "there's not a " + n];
    return list;
  }
  function isRight(s, typed) { return accepted(s).indexOf(normalize(typed)) >= 0; }
  function distance(a, b) {
    var m = a.length, n = b.length, d = [], i, j;
    for (i = 0; i <= m; i++) d[i] = [i];
    for (j = 1; j <= n; j++) d[0][j] = j;
    for (i = 1; i <= m; i++) for (j = 1; j <= n; j++)
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return d[m][n];
  }
  function explain(s, raw) {
    var t = normalize(raw);
    if (!t) return "Write a sentence about the " + s.word + ".";
    if (!/^there\b/.test(t)) return "Start your sentence with “There …”.";
    if (/\b(isnt|arent)\b/.test(t)) return "Don’t forget the apostrophe: isn’t / aren’t.";
    var neg = /n't\b| not\b/.test(t);
    if (neg !== !s.pos) return "Look at the picture again. This one is a " + (s.pos ? "+ (positive)" : "− (negative)") + " sentence.";
    var plural = /^there (are|aren't|are not)\b/.test(t), singular = /^there (is|isn't|is not|'s)\b|^there's\b/.test(t);
    if (s.plural && singular) return "“" + s.word + "” is plural → There " + (s.pos ? "are some …" : "aren’t any …");
    if (!s.plural && plural) return "One " + s.word + " → There " + (s.pos ? "’s a …" : "isn’t a …");
    if (s.plural && s.pos && !/\bsome\b/.test(t)) return "Positive sentence with a plural noun → use “some”.";
    if (s.plural && !s.pos && !/\bany\b/.test(t)) return "Negative sentence with a plural noun → use “any”.";
    if (!s.plural && !/\ba\b/.test(t)) return "One " + s.word + " → use “a”.";
    var last = t.split(" ").pop();
    if (last !== s.noun && distance(last, s.noun) <= 2) return "Check the spelling of “" + last + "”.";
    return "Not quite. Check your sentence again.";
  }

  /* ---------- page ---------- */
  function build() {
    state = { phase: "play" }; doneCount = 0; firstTry = 0; rows = [];
    app.className = "tia-game th-page";
    app.innerHTML =
      '<header class="tia-top">' +
      '<a class="tia-back" href="' + BACK + '" aria-label="Back to games">←</a>' +
      '<div class="tia-title"><span>Unit 10A · Writing</span><strong>' + esc(GAME_NAME) + "</strong></div>" +
      '<span class="tia-count" id="th-count">0 / ' + TOTAL + "</span></header>" +
      '<div class="tia-progress" aria-hidden="true"><span id="th-bar" style="width:0"></span></div>' +
      '<figure class="th-pic" id="th-pic"><img id="th-img" alt="A messy hotel room with a bed, pillows, towels and two chairs. A man with a suitcase, a hotel manager and a woman stand in the room. There is a shower on the left." src="' + PICTURE + '">' +
      "<figcaption>Tap the picture to make it bigger.</figcaption></figure>" +
      '<p class="th-task"><b>a</b> Write <b>+</b> and <b>−</b> sentences about the hotel room. Use <b>There’s a / There isn’t a</b> or <b>There are some… / There aren’t any…</b></p>' +
      '<div class="th-rules">' +
      '<div class="th-rule"><small>One thing</small><span class="p">+ There’s a …</span><br><span class="n">− There isn’t a …</span></div>' +
      '<div class="th-rule"><small>More than one</small><span class="p">+ There are some …</span><br><span class="n">− There aren’t any …</span></div></div>' +
      '<div class="th-rows" id="th-rows"></div><div id="th-end"></div>';

    var pic = document.getElementById("th-pic"), img = document.getElementById("th-img");
    img.addEventListener("error", function () { pic.classList.add("is-broken"); pic.querySelector("figcaption").textContent = "The picture could not load. Check your internet connection and reload the page."; });
    img.addEventListener("click", zoom);

    var box = document.getElementById("th-rows");
    ITEMS.forEach(function (s, i) {
      var row = document.createElement("section");
      row.className = "th-row" + (s.example ? " is-example is-done" : "");
      row.innerHTML =
        '<div class="th-head"><span class="th-n">' + (i + 1) + '</span><span class="th-word">' + esc(s.word) + "</span>" +
        (s.example ? '<span class="th-tag">Example</span>' : "") + "</div>" +
        '<div class="tia-answer-row"><input class="tia-write' + (s.example ? " is-ok" : "") + '" type="text" autocomplete="off" autocapitalize="sentences" autocorrect="off" spellcheck="false" enterkeyhint="done" maxlength="60" placeholder="There …" aria-label="Sentence about ' + esc(s.word) + '"' + (s.example ? ' readonly value="' + esc(answerText(s)) + '"' : "") + ">" +
        (s.example ? "" : '<button type="button" class="tia-btn primary">Check</button>') + "</div>" +
        '<p class="tia-feedback" aria-live="polite"></p>';
      box.appendChild(row);
      if (s.example) return;
      var r = { s: s, row: row, input: row.querySelector("input"), btn: row.querySelector("button"), fb: row.querySelector(".tia-feedback"), wrong: 0, done: false };
      rows.push(r);
      r.btn.onclick = function () { check(r); };
      r.input.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); check(r); } });
      r.input.addEventListener("input", function () { if (!r.done) r.input.className = "tia-write"; });
    });
    if (window.LAFinish) LAFinish.startTimer();
    window.scrollTo(0, 0);
  }

  function zoom() {
    var o = document.createElement("div");
    o.className = "th-zoom"; o.innerHTML = '<img alt="" src="' + PICTURE + '">';
    o.onclick = function () { o.remove(); };
    document.body.appendChild(o);
  }

  function setFb(r, text, kind) { r.fb.textContent = text || ""; r.fb.className = "tia-feedback" + (kind ? " is-" + kind : ""); }

  function check(r) {
    if (r.done) return;
    var typed = r.input.value;
    if (!normalize(typed)) { setFb(r, "Write a sentence about the " + r.s.word + ".", "bad"); r.input.focus(); return; }
    sfx("click");
    if (isRight(r.s, typed)) {
      r.done = true; doneCount++;
      if (r.wrong === 0) firstTry++;
      r.input.value = answerText(r.s); r.input.readOnly = true; r.input.className = "tia-write is-ok"; r.btn.disabled = true;
      r.row.classList.add("is-done"); setFb(r, "Correct! ✓", "ok"); sfx("correct");
      document.getElementById("th-count").textContent = doneCount + " / " + TOTAL;
      document.getElementById("th-bar").style.width = Math.round((doneCount / TOTAL) * 100) + "%";
      var next = rows.filter(function (x) { return !x.done; })[0];
      if (next) {
        setTimeout(function () {
          next.row.scrollIntoView({ block: "center", behavior: "smooth" });
          try { next.input.focus({ preventScroll: true }); } catch (e) { next.input.focus(); }
        }, 500);
      } else allDone();
      return;
    }
    r.wrong++; sfx("wrong");
    var msg = explain(r.s, typed);
    if (r.wrong >= REVEAL_AFTER) msg += " Answer: " + answerText(r.s);
    setFb(r, msg, "bad");
    r.input.className = "tia-write"; void r.input.offsetWidth; r.input.className = "tia-write is-wrong"; r.input.focus();
  }

  function stars() {
    if (firstTry === TOTAL) return 3;
    if (firstTry >= TOTAL - 1) return 2;
    if (firstTry >= TOTAL - 2) return 1;
    return 0;
  }

  function allDone() {
    sfx("win");
    var end = document.getElementById("th-end");
    end.innerHTML = '<section class="th-finish"><h2>All done! 🎉</h2><p>You got ' + firstTry + " of " + TOTAL + ' right the first time.</p><button type="button" class="tia-btn primary" id="th-score">See my score →</button></section>';
    document.getElementById("th-score").onclick = finish;
    setTimeout(function () { end.scrollIntoView({ block: "center", behavior: "smooth" }); }, 400);
  }

  function finish() {
    var s = stars();
    if (window.LAFinish) {
      LAFinish.show({
        gameId: GAME_ID, score: firstTry, total: TOTAL, stars: s,
        accuracy: Math.round((firstTry / TOTAL) * 100),
        timeMs: LAFinish.stopTimer ? LAFinish.stopTimer() : 0,
        onAgain: build, backHref: BACK
      });
      return;
    }
    if (window.LAStars) { LAStars.recordPlay(GAME_ID); LAStars.save(GAME_ID, s); }
    var end = document.getElementById("th-end");
    end.innerHTML = '<section class="th-finish"><h2>' + (s === 3 ? "Perfect!" : "Great job!") + "</h2><p>" + firstTry + " of " + TOTAL + ' right the first time.</p><button type="button" class="tia-btn primary" id="th-again">Play again</button></section>';
    document.getElementById("th-again").onclick = build;
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", build); else build();
})();
