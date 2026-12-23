/* Dominic's move abroad · American English File Starter Unit 11A · listening and reading.
 * Listen to the recording, read the text, then choose a or b for each question. One page.
 */
(function () {
  "use strict";

  var GAME_ID = "starter-11a-dominic-listening";
  var AUDIO_URL = "https://cdn.imgurl.ir/uploads/f625378_.mp3";
  var TEXT = "My wife and I always wanted to live abroad. But Miriam and I both work in the UK – she’s a doctor and I’m a designer – and we have two small children, Sacha and Elena. Then an American university, Duke, in Durham, North Carolina, asked Miriam to go and work there for a year. At first, we weren’t sure what to do. There were so many questions. What about Sacha’s school? What do we do with our house? But finally, we decided to go!";

  var QUESTIONS = [
    { q: "Dominic and his wife wanted to live ___.", options: { a: "in another country", b: "in another place in their country" }, answer: "a" },
    { q: "Duke University offered ___ a job in the US.", options: { a: "Dominic", b: "Miriam" }, answer: "b" },
    { q: "In the beginning, they ___ sure if they wanted to go.", options: { a: "were", b: "weren’t" }, answer: "b" }
  ];

  var app = document.getElementById("game-app");
  if (!app) return;

  var answers = QUESTIONS.map(function () { return null; });
  var checked = false;
  var score = 0;
  var audio = null;
  var playing = false;
  var audioError = false;
  var slow = false;
  var played = false;

  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  function sfx(name) { try { if (window.LASfx && LASfx[name]) LASfx[name](); } catch (e) {} }

  function stopAudio() {
    playing = false;
    if (audio) { try { audio.pause(); } catch (e) {} audio = null; }
  }
  function playAudio() {
    stopAudio();
    audioError = false;
    audio = new Audio(AUDIO_URL);
    audio.playbackRate = slow ? 0.75 : 1;
    playing = true; played = true;
    audio.onended = function () { playing = false; render(); };
    audio.onerror = function () { playing = false; audioError = true; render(); };
    var p = audio.play();
    if (p && p.catch) p.catch(function () { playing = false; audioError = true; render(); });
    render();
  }

  function listenLabel() {
    if (audioError) return "Audio could not load. Check your connection.";
    if (playing) return "Listening…";
    if (played) return "Listen again";
    return "Tap play to listen. You can read along.";
  }

  function questionHtml(item, i) {
    var sel = answers[i];
    var isRight = checked && sel === item.answer;
    var isWrong = checked && sel !== null && sel !== item.answer;
    var cls = "dl-q" + (isRight ? " is-right" : "") + (isWrong ? " is-wrong" : "");
    var opts = ["a", "b"].map(function (k) {
      var c = "dl-opt" + (sel === k ? " is-picked" : "");
      if (checked && k === item.answer) c += " is-correct";
      return '<button type="button" class="' + c + '" data-q="' + i + '" data-v="' + k + '"' + (checked ? " disabled" : "") + ">" +
        '<span class="dl-letter">' + k + "</span>" + esc(item.options[k]) + "</button>";
    }).join("");
    return (
      '<div class="' + cls + '"><p class="dl-qnum">' + (i + 1) + "</p>" +
      '<div class="dl-qbody"><p class="dl-qtext">' + esc(item.q) + "</p>" +
      '<div class="dl-opts">' + opts + "</div></div></div>"
    );
  }

  function render() {
    var allChosen = answers.every(function (a) { return a !== null; });
    var resultLine = "";
    if (checked) {
      var s = score;
      resultLine = '<p class="dl-result ' + (s === QUESTIONS.length ? "is-ok" : "") + '">You got ' + s + " of " + QUESTIONS.length + " right.</p>";
    }
    app.innerHTML =
      '<header class="dl-top">' +
        '<a class="dl-back" href="../" aria-label="Back to games">←</a>' +
        '<div class="dl-title"><span>Unit 11A · Culture &amp; experiences</span><strong>Dominic’s move abroad</strong></div>' +
        '<span class="dl-count">' + (checked ? QUESTIONS.length : answers.filter(function (a) { return a !== null; }).length) + " / " + QUESTIONS.length + "</span>" +
      "</header>" +
      '<section class="dl-card dl-listen">' +
        '<button type="button" class="dl-play' + (playing ? " is-playing" : "") + (audioError ? " is-error" : "") + '" id="dl-play" aria-label="' + esc(listenLabel()) + '">' +
          (audioError ? "!" : playing ? "❚❚" : "▶") + "</button>" +
        '<div class="dl-listen-text"><p class="dl-listen-title">Listen and read</p><p class="dl-listen-sub">' + esc(listenLabel()) + "</p></div>" +
        '<button type="button" class="dl-speed" id="dl-speed" aria-pressed="' + (slow ? "true" : "false") + '" title="Slow speech">' + (slow ? "0.75×" : "1×") + "</button>" +
      "</section>" +
      '<section class="dl-card dl-text"><p>' + esc(TEXT) + "</p></section>" +
      '<section class="dl-card dl-quiz"><h2>Choose a or b</h2>' +
        QUESTIONS.map(questionHtml).join("") +
        '<div class="dl-foot">' + resultLine +
          (checked
            ? '<button type="button" class="dl-btn" id="dl-again">Try again</button>'
            : '<button type="button" class="dl-btn" id="dl-check"' + (allChosen ? "" : " disabled") + ">Check answers</button>") +
        "</div>" +
      "</section>";
    bind();
  }

  function bind() {
    var p = document.getElementById("dl-play");
    if (p) p.onclick = function () { if (playing) { stopAudio(); render(); } else { playAudio(); } };
    var sp = document.getElementById("dl-speed");
    if (sp) sp.onclick = function () { slow = !slow; if (audio) audio.playbackRate = slow ? 0.75 : 1; render(); };
    app.querySelectorAll(".dl-opt").forEach(function (b) {
      b.onclick = function () {
        if (checked) return;
        sfx("click");
        answers[+b.getAttribute("data-q")] = b.getAttribute("data-v");
        render();
      };
    });
    var c = document.getElementById("dl-check"); if (c) c.onclick = check;
    var a = document.getElementById("dl-again"); if (a) a.onclick = again;
  }

  function check() {
    if (checked) return;
    checked = true;
    score = QUESTIONS.reduce(function (n, item, i) { return n + (answers[i] === item.answer ? 1 : 0); }, 0);
    stopAudio();
    sfx(score === QUESTIONS.length ? "win" : "wrong");
    render();
    saveResult();
  }

  function again() {
    answers = QUESTIONS.map(function () { return null; });
    checked = false; score = 0;
    render();
  }

  function starsFor(s) { return s === 3 ? 3 : s === 2 ? 2 : s === 1 ? 1 : 0; }

  function saveResult() {
    var stars = starsFor(score);
    try {
      if (window.LAStars) { LAStars.recordPlay(GAME_ID); if (stars > 0) LAStars.save(GAME_ID, stars); }
    } catch (e) {}
    try {
      if (window.LAFinish) {
        LAFinish.show({
          gameId: GAME_ID, score: score, total: QUESTIONS.length, stars: stars,
          accuracy: Math.round((score / QUESTIONS.length) * 100), mistakes: QUESTIONS.length - score,
          onAgain: again, onModes: again, backHref: "../", save: false
        });
      }
    } catch (e) {}
  }

  render();
})();
