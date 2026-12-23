/* Unscramble: family and other relationships. Teen2Teen 2, Unit 1. One word at a time. */
(function () {
  "use strict";
  var GAME_ID = "t2t2-u1-unscramble-family";
  var WORDS = [
    ["sinocu", "cousin"], ["catamless", "classmate"], ["nos", "son"], ["lunce", "uncle"],
    ["digrelfrin", "girlfriend"], ["hegrobin", "neighbor"], ["natu", "aunt"],
    ["matameet", "teammate"], ["friedbony", "boyfriend"], ["thgudare", "daughter"]
  ];
  var app = document.getElementById("game-app");
  var index, score, picked, tries, done, fresh;

  function sfx(name) { try { if (window.LASfx && LASfx[name]) LASfx[name](); } catch (e) {} }
  function $(id) { return document.getElementById(id); }

  function start() {
    index = 0; score = 0;
    try { if (window.LAFinish) LAFinish.startTimer(); } catch (e) {}
    newWord();
  }
  function newWord() { picked = []; tries = 0; done = false; fresh = true; render(); }

  function render(state, message) {
    var scram = WORDS[index][0], answer = WORDS[index][1];
    var slots = answer.split("").map(function (_, i) {
      var ch = picked[i] === undefined ? "" : scram[picked[i]];
      return '<button type="button" class="slot" data-slot="' + i + '" aria-label="Letter ' + (i + 1) + " " + ch + '">' + ch + "</button>";
    }).join("");
    var tiles = scram.split("").map(function (ch, i) {
      return '<button type="button" class="tile" data-tile="' + i + '"' + (picked.indexOf(i) > -1 || done ? " disabled" : "") + ">" + ch + "</button>";
    }).join("");
    app.innerHTML =
      '<header class="top"><a class="back" href="../" aria-label="Back to games">←</a>' +
      '<div class="bar"><i style="width:' + (index + (done ? 1 : 0)) * 100 / WORDS.length + '%"></i></div>' +
      '<span class="count">' + (index + 1) + " / " + WORDS.length + "</span></header>" +
      '<section class="card ' + (state || "") + (fresh ? " in" : "") + '"><h1>Unscramble the family or relationship word</h1>' +
      '<div class="row answer">' + slots + '</div><div class="row tiles">' + tiles + "</div>" +
      '<p class="msg" aria-live="polite">' + (message || "Tap the letters or type the word.") + "</p></section>" +
      '<div class="actions">' + (done
        ? '<button type="button" class="btn primary" id="next">' + (index === WORDS.length - 1 ? "Finish" : "Next word") + "</button>"
        : '<button type="button" class="btn" id="clear">Clear</button><button type="button" class="btn" id="hint">' +
          (tries >= 2 ? "Show answer" : "Hint") + "</button>") + "</div>";
    fresh = false;
    if (done) $("next").focus();
  }

  function check() {
    var scram = WORDS[index][0], answer = WORDS[index][1];
    if (picked.length < answer.length) return render();
    var guess = picked.map(function (i) { return scram[i]; }).join("");
    if (guess === answer) {
      done = true;
      if (!tries) score++;
      sfx("correct");
      render("good", "Correct!");
    } else {
      tries++;
      sfx("wrong");
      render("bad", "Not quite. Tap Clear and try again.");
    }
  }

  function add(i) {
    if (done || picked.indexOf(i) > -1 || picked.length >= WORDS[index][1].length) return;
    picked.push(i); sfx("click"); check();
  }

  // keep correct starting letters and add the next one
  function hint() {
    var scram = WORDS[index][0], answer = WORDS[index][1];
    if (tries >= 2) {
      picked = [];
      answer.split("").forEach(function (ch) {
        for (var i = 0; i < scram.length; i++) if (scram[i] === ch && picked.indexOf(i) < 0) { picked.push(i); break; }
      });
      done = true;
      return render("", "The answer is " + answer + ".");
    }
    var keep = 0;
    while (keep < picked.length && scram[picked[keep]] === answer[keep]) keep++;
    picked = picked.slice(0, keep);
    tries++;
    for (var i = 0; i < scram.length; i++) if (scram[i] === answer[keep] && picked.indexOf(i) < 0) return add(i);
  }

  function next() {
    if (++index < WORDS.length) return newWord();
    index = WORDS.length - 1;
    var total = WORDS.length, stars = score >= 9 ? 3 : score >= 7 ? 2 : score >= 4 ? 1 : 0;
    sfx("celebrate");
    app.innerHTML = '<section class="card"><h1>You got ' + score + " of " + total + ' on the first try</h1>' +
      '<button type="button" class="btn primary" id="again" style="flex:0;padding:0 32px;white-space:nowrap">Play again</button>' +
      '<a href="../">Back to games</a></section>';
    $("again").onclick = start;
    try {
      if (window.LAFinish) LAFinish.show({ gameId: GAME_ID, score: score, total: total, stars: stars,
        timeMs: LAFinish.stopTimer(), onAgain: start, backHref: "../" });
    } catch (e) {}
  }

  app.addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (!b) return;
    if (b.dataset.tile !== undefined) add(+b.dataset.tile);
    else if (b.dataset.slot !== undefined) { if (!done && +b.dataset.slot < picked.length) { picked.splice(+b.dataset.slot, 1); render(); } }
    else if (b.id === "clear") { picked = []; render(); }
    else if (b.id === "hint") hint();
    else if (b.id === "next") next();
  });

  document.addEventListener("keydown", function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey || !$("clear")) return;
    if (e.key === "Backspace") { e.preventDefault(); picked.pop(); render(); return; }
    var scram = WORDS[index][0];
    for (var i = 0; i < scram.length; i++)
      if (scram[i] === e.key.toLowerCase() && picked.indexOf(i) < 0) return add(i);
  });

  start();
})();
