/* Who is it? Family and relationship sentences. Teen2Teen 2, Unit 1. */
(function () {
  "use strict";
  var GAME_ID = "t2t2-u1-family-sentences";
  // [before the gap, answer, wrong 1, wrong 2]
  var ITEMS = [
    ["My uncle’s son is my", "cousin", "nephew", "brother"],
    ["My mother’s brother is my", "uncle", "cousin", "grandfather"],
    ["My sister is my father’s", "daughter", "son", "aunt"],
    ["She’s in my class. She’s my", "classmate", "teammate", "neighbor"],
    ["My brother is my father’s", "son", "uncle", "daughter"],
    ["He lives next door. He’s my", "neighbor", "classmate", "cousin"],
    ["My mother’s sister is my", "aunt", "uncle", "cousin"]
  ];
  var app = document.getElementById("game-app");
  var queue, index, score, missed, solved;

  function $(id) { return document.getElementById(id); }
  function sfx(n) { try { if (window.LASfx && LASfx[n]) LASfx[n](); } catch (e) {} }
  function shuffle(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function start() {
    queue = shuffle(ITEMS); index = 0; score = 0;
    try { if (window.LAFinish) LAFinish.startTimer(); } catch (e) {}
    render();
  }

  function render() {
    var q = queue[index];
    missed = false; solved = false;
    app.innerHTML =
      '<header class="top"><a class="back" href="../" aria-label="Back to games">←</a>' +
      '<div class="bar"><i id="bar" style="width:' + index * 100 / queue.length + '%"></i></div>' +
      '<span class="count">' + (index + 1) + " / " + queue.length + "</span></header>" +
      '<section class="card in"><p class="sentence">' + q[0] + ' <span class="end"><span class="gap" id="gap">&nbsp;</span>.</span></p>' +
      '<div class="chips">' + shuffle(q.slice(1)).map(function (w) {
        return '<button type="button" class="chip">' + w + "</button>";
      }).join("") + "</div>" +
      '<p class="msg" id="msg" aria-live="polite">Choose the word.</p></section>' +
      '<button type="button" class="btn primary next" id="next" hidden>' +
      (index === queue.length - 1 ? "Finish" : "Next sentence") + "</button>";
  }

  function choose(chip) {
    if (solved || chip.classList.contains("bad")) return;
    var answer = queue[index][1];
    if (chip.textContent !== answer) {
      missed = true;
      chip.classList.add("bad");
      $("msg").textContent = "Not quite. Try another word.";
      return sfx("wrong");
    }
    solved = true;
    if (!missed) score++;
    sfx("correct");
    chip.classList.add("good");
    $("gap").textContent = answer;
    $("gap").classList.add("filled");
    $("bar").style.width = (index + 1) * 100 / queue.length + "%";
    $("msg").textContent = "Correct!";
    $("next").hidden = false;
    $("next").focus();
  }

  function finish() {
    var total = queue.length, stars = score === total ? 3 : score >= 5 ? 2 : score >= 3 ? 1 : 0;
    sfx("celebrate");
    app.innerHTML = '<section class="card"><p class="sentence">You got ' + score + " of " + total + " on the first try</p>" +
      '<button type="button" class="chip" id="again">Play again</button><a href="../">Back to games</a></section>';
    $("again").onclick = function (e) { e.stopPropagation(); start(); };
    try {
      if (window.LAFinish) LAFinish.show({ gameId: GAME_ID, score: score, total: total, stars: stars,
        timeMs: LAFinish.stopTimer(), onAgain: start, backHref: "../" });
    } catch (e) {}
  }

  app.addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (!b) return;
    if (b.id === "next") { if (++index < queue.length) render(); else { index--; finish(); } }
    else if (b.classList.contains("chip")) choose(b);
  });
  start();
})();
