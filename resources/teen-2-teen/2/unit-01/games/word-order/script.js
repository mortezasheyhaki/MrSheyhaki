/* Word order: Teen2Teen 2, Unit 1. One sentence at a time. */
(function () {
  "use strict";
  var GAME_ID = "t2t2-u1-word-order";
  var app = document.getElementById("game-app");
  var SENTENCES = ["He’s doing his homework.", "They’re playing volleyball.", "She’s teaching math.", "We’re watching TV.", "I’m listening to music.", "They’re shopping.", "She’s cooking.", "He’s wearing a hat."];
  var index, score, missed, solved;
  function $(id) { return document.getElementById(id); }
  function sfx(n) { try { if (window.LASfx && LASfx[n]) LASfx[n](); } catch (e) {} }
  function top() {
    return '<header class="top"><a class="back" href="../" aria-label="Back to games">←</a>' +
      '<div class="bar"><i id="bar" style="width:' + index * 100 / SENTENCES.length + '%"></i></div>' +
      '<span class="count">' + (index + 1) + " / " + SENTENCES.length + "</span></header>";
  }
  function win(message) {
    solved = true;
    if (!missed) score++;
    sfx("correct");
    $("bar").style.width = (index + 1) * 100 / SENTENCES.length + "%";
    $("msg").textContent = message;
    $("card").classList.add("good");
  }
  function start() {
    index = 0; score = 0;
    try { if (window.LAFinish) LAFinish.startTimer(); } catch (e) {}
    render();
  }
  function next() {
    if (index < SENTENCES.length - 1) { index++; return render(); }
    var total = SENTENCES.length, stars = score === total ? 3 : score >= 6 ? 2 : score >= 3 ? 1 : 0;
    sfx("celebrate");
    app.innerHTML = '<section class="card in"><p class="big">You got ' + score + " of " + total + ' on the first try</p>' +
      '<button type="button" class="chip" id="again">Play again</button><a href="../">Back to games</a></section>';
    $("again").onclick = function (e) { e.stopPropagation(); start(); };
    try {
      if (window.LAFinish) LAFinish.show({ gameId: GAME_ID, score: score, total: total, stars: stars,
        timeMs: LAFinish.stopTimer(), onAgain: start, backHref: "../" });
    } catch (e) {}
  }

  var words, mix, picked;
  function render() {
    words = SENTENCES[index].slice(0, -1).split(" ").map(function (w) {
      return /^(I’m|TV)$/.test(w) ? w : w.toLowerCase();
    });
    mix = words.slice();
    while (mix.join(" ") === words.join(" ")) mix.sort(function () { return Math.random() - 0.5; });
    picked = []; missed = false; solved = false;
    app.innerHTML = top() +
      '<section class="card in" id="card"><h1>Put the words in order</h1><div class="line" id="line"></div>' +
      '<div class="bank">' + mix.map(function (w, i) {
        return '<button type="button" class="chip" data-i="' + i + '">' + w + "</button>";
      }).join("") + '</div><p class="msg" id="msg" aria-live="polite">Tap the words in order.</p></section>' +
      '<div class="actions"><button type="button" class="btn" id="clear">Clear</button>' +
      '<button type="button" class="btn primary" id="next" disabled>' + (index === SENTENCES.length - 1 ? "Finish" : "Next sentence") + "</button></div>";
  }
  function text(i, n) { var w = mix[i]; return n ? w : w.charAt(0).toUpperCase() + w.slice(1); }
  function draw() {
    $("line").innerHTML = picked.map(function (i, n) {
      return '<button type="button" class="chip" data-p="' + n + '">' + text(i, n) + "</button>";
    }).join("") + (picked.length === mix.length ? '<span class="big">.</span>' : "");
    app.querySelectorAll("[data-i]").forEach(function (b) { b.disabled = picked.indexOf(+b.dataset.i) > -1; });
  }
  app.addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (!b) return;
    if (b.id === "next") return next();
    if (solved) return;
    if (b.id === "clear") picked = [];
    else if (b.dataset.i !== undefined) picked.push(+b.dataset.i);
    else if (b.dataset.p !== undefined) picked.splice(+b.dataset.p, 1);
    else return;
    sfx("click");
    $("card").classList.remove("bad", "in");
    $("msg").textContent = "Tap the words in order.";
    draw();
    if (picked.length < mix.length) return;
    if (picked.map(function (i) { return mix[i]; }).join(" ") === words.join(" ")) {
      win("Correct!");
      $("clear").disabled = true;
      $("next").disabled = false;
    } else {
      missed = true; sfx("wrong");
      $("card").classList.add("bad");
      $("msg").textContent = "Not quite. Tap a word to move it back.";
    }
  });
  start();
})();
