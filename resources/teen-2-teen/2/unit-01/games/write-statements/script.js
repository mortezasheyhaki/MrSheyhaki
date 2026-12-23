/* Write the statements: Teen2Teen 2, Unit 1. One sentence at a time. */
(function () {
  "use strict";
  var GAME_ID = "t2t2-u1-write-statements";
  var app = document.getElementById("game-app");
  var SENTENCES = ["I / not / practice / French / now", "Your aunt / write / an e-mail", "We / not / dance / right now", "Daniel / watch / a movie", "The children / ride / their bikes", "I / play / the guitar / now", "You / finish / this exercise / now"];
  var ANSWERS = ["I’m not practicing French now.", "Your aunt is writing an e-mail.", "We aren’t dancing right now.", "Daniel is watching a movie.", "The children are riding their bikes.", "I’m playing the guitar now.", "You’re finishing this exercise now."];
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

  var tries;
  // accepts short and full forms: 'm / am, isn't / is not, 's / is, 're / are
  function clean(s) {
    return s.toLowerCase().replace(/[’‘´`]/g, "'").replace(/[.!]+\s*$/, "")
      .replace(/\bisn't\b/g, "is not").replace(/\baren't\b/g, "are not")
      .replace(/\bi'm\b/g, "i am").replace(/\b(you|we)'re\b/g, "$1 are").replace(/\bchildren're\b/g, "children are")
      .replace(/\b(aunt|daniel)'s\b/g, "$1 is").replace(/\bemail\b/g, "e-mail").replace(/\s+/g, " ").trim();
  }
  function answer() { return clean(ANSWERS[index]); }
  function shown() { return ANSWERS[index]; }
  function render() {
    missed = false; solved = false; tries = 0;
    app.innerHTML = top() +
      '<section class="card typing in" id="card"><h1>Write a sentence in the present continuous</h1><p class="big">' + SENTENCES[index] + ".</p>" +
      '<p class="example">Example: Sara / wear / shorts / today. → Sara is wearing shorts today.</p>' +
      '<input id="answer" type="text" aria-label="Your sentence" placeholder="Type here" autocomplete="off" autocapitalize="sentences" spellcheck="false" enterkeyhint="done">' +
      '<p class="msg" id="msg" aria-live="polite">Write the whole sentence.</p></section>' +
      '<div class="actions"><button type="button" class="btn" id="show" hidden>Show answer</button>' +
      '<button type="button" class="btn primary" id="go">Check</button></div>';
    $("answer").addEventListener("input", function () { $("card").classList.remove("bad", "in"); });
    $("answer").focus();
  }
  function done(message) {
    $("answer").readOnly = true;
    $("show").hidden = true;
    $("go").textContent = index === SENTENCES.length - 1 ? "Finish" : "Next sentence";
    $("msg").textContent = message;
    $("go").focus();
  }
  function check() {
    var typed = $("answer").value;
    if (!typed.trim()) return $("answer").focus();
    var card = $("card");
    card.classList.remove("bad", "in");
    if (clean(typed) === answer()) { win(""); return done("Correct!"); }
    missed = true; sfx("wrong");
    void card.offsetWidth;
    card.classList.add("bad");
    $("msg").textContent = "Not quite. Check am / is / are, the -ing form and spelling.";
    if (++tries >= 2) $("show").hidden = false;
  }
  app.addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (!b) return;
    if (b.id === "go") { if (solved) next(); else check(); }
    else if (b.id === "show") {
      solved = true;
      $("card").classList.remove("bad", "in");
      $("answer").value = shown();
      done("Read the answer, then continue.");
    }
  });
  app.addEventListener("keydown", function (e) {
    if (e.key === "Enter" && e.target.id === "answer") { e.preventDefault(); if (solved) next(); else check(); }
  });
  start();
})();
