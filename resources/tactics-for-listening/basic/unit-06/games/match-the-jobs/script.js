/* Match the jobs · Tactics For Listening Basic Unit 6
 * One picture at a time. The spoken clue plays automatically; tap the job chip
 * that matches what you heard. Wrong taps are counted as mistakes.
 * Uses LAStars + LAFinish + LASfx when present.
 */
(function () {
  "use strict";

  var GAME_ID = "tfl-basic-u6-match-the-jobs";
  var UNIT = "Unit 6 · Basic";
  var BACK = "../../";
  var AUTO_PLAY_DELAY = 450;   // ms after a picture appears before the clue plays
  var NEXT_DELAY = 950;        // ms after a correct answer before moving on
  var SWAP_DELAY = 280;        // ms for the leaving animation before the next picture

  // Each job: its picture and the clue that is read aloud.
  var JOBS = [
    { job: "Businessman", image: "https://cdn.imgurl.ir/uploads/b502176_.png",
      clue: "He works in an office. He wears a suit and goes to a lot of meetings." },
    { job: "Nurse", image: "https://cdn.imgurl.ir/uploads/v836627_.png",
      clue: "She works in a hospital. She takes care of patients." },
    { job: "Taxi driver", image: "https://cdn.imgurl.ir/uploads/i408030_.png",
      clue: "He drives a car all day. He takes people to where they want to go." },
    { job: "Chef", image: "https://cdn.imgurl.ir/uploads/i21329_.png",
      clue: "He works in a restaurant kitchen. He cooks the food." },
    { job: "Server", image: "https://cdn.imgurl.ir/uploads/e841323_.png",
      clue: "He works in a restaurant. He brings food and drinks to the tables." },
    { job: "Flight attendant", image: "https://cdn.imgurl.ir/uploads/l586922_.png",
      clue: "She works on airplanes. She helps the passengers and brings them drinks." },
    { job: "Construction worker", image: "https://cdn.imgurl.ir/uploads/c61855_.png",
      clue: "He works outside. He builds houses and roads." },
    { job: "Teacher", image: "https://cdn.imgurl.ir/uploads/a59552_.png",
      clue: "She works in a school. She teaches students every day." }
  ];
  var TOTAL = JOBS.length; // 8 rounds, one per job

  var app = document.getElementById("game-app");
  var reduceMotion = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  var phase = "start";
  var rounds = [];          // shuffled job indexes
  var roundNo = 0;          // 0-based index into rounds
  var options = [];         // three job indexes shown as chips this round
  var roundMissed = false;  // a wrong tap happened this round
  var locked = false;       // round is answered, waiting to move on
  var correct = 0;          // rounds answered right on the first try
  var mistakes = 0;         // wrong taps in total
  var shakeIdx = null;
  var playRecorded = false;
  var timers = [];
  var msg = { text: "", kind: "" };

  // natural voice from our server on dynamic hosts; static mirror falls back to Render
  var VOICE_API = (function () {
    var h = String(location.hostname || "").toLowerCase();
    var isStatic = h === "mrsheyhaki.ir" || h === "www.mrsheyhaki.ir" || h.endsWith(".github.io");
    return isStatic ? "https://mrsheyhaki-multiplayer.onrender.com" : location.origin;
  })();
  var clipUrls = {};       // clue text -> promise of a playable audio URL, or null
  var currentAudio = null;
  var playToken = 0;

  function later(fn, ms) {
    var t = setTimeout(fn, ms);
    timers.push(t);
    return t;
  }
  function clearTimers() {
    timers.forEach(clearTimeout);
    timers = [];
  }

  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function sfx(name) {
    try {
      if (window.LASfx && typeof LASfx[name] === "function") LASfx[name]();
    } catch (e) {}
  }

  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  /* ---------- speech ---------- */

  function pickNaturalVoice() {
    try {
      var voices = window.speechSynthesis.getVoices() || [];
      var en = voices.filter(function (v) { return /^en/i.test(v.lang || ""); });
      if (!en.length) return null;
      var preferred = en.find(function (v) {
        return /natural|aria|ava|jenny|guy|samantha|google us english|daniel|karen/i.test(v.name || "");
      });
      return preferred || en.find(function (v) { return /en-US/i.test(v.lang || ""); }) || en[0];
    } catch (e) {
      return null;
    }
  }

  function speak(text) {
    if (!("speechSynthesis" in window) || !window.SpeechSynthesisUtterance) return false;
    try {
      window.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(text);
      var voice = pickNaturalVoice();
      if (voice) {
        u.voice = voice;
        u.lang = voice.lang || "en-US";
      } else {
        u.lang = "en-US";
      }
      u.rate = 0.94;
      window.speechSynthesis.speak(u);
      return true;
    } catch (e) {
      return false;
    }
  }

  /* Asks the server for a natural clip of this clue. Returns a playable URL, or null. */
  function clipFor(text) {
    if (!clipUrls[text]) {
      clipUrls[text] = fetch(VOICE_API + "/api/voice/clue", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: text })
      })
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (d) {
          if (!d || !d.ok || !d.audio) return null;
          var bin = atob(d.audio);
          var bytes = new Uint8Array(bin.length);
          for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
          return URL.createObjectURL(new Blob([bytes], { type: d.mime || "audio/wav" }));
        })
        .then(function (url) {
          if (!url) delete clipUrls[text];   // allow a retry on the next play
          return url;
        })
        .catch(function () {
          delete clipUrls[text];
          return null;
        });
    }
    return clipUrls[text];
  }

  function stopAudio() {
    if (currentAudio) {
      try { currentAudio.pause(); } catch (e) {}
      currentAudio = null;
    }
    if ("speechSynthesis" in window) {
      try { window.speechSynthesis.cancel(); } catch (e) {}
    }
  }

  function speakFallback(text) {
    if (!speak(text)) {
      msg = { text: "Audio is not available here. " + text, kind: "" };
      updateStatus();
    }
  }

  function warmUpcoming(fromIndex) {
    for (var offset = 0; offset <= 1; offset++) {
      var idx = fromIndex + offset;
      if (idx >= 0 && idx < rounds.length) {
        clipFor(JOBS[rounds[idx]].clue);
      }
    }
  }

  function playClue() {
    var text = JOBS[rounds[roundNo]].clue;
    stopAudio();
    var token = ++playToken;
    clipFor(text).then(function (url) {
      if (token !== playToken || phase !== "play") return;  // a newer clip took over
      warmUpcoming(roundNo + 1);
      if (url) {
        currentAudio = new Audio(url);
        currentAudio.play().catch(function () { speakFallback(text); });
      } else {
        speakFallback(text);
      }
    });
  }

  /* ---------- state ---------- */

  function setupGame() {
    rounds = shuffle(JOBS.map(function (_j, i) { return i; }));
    roundNo = 0;
    correct = 0;
    mistakes = 0;
    playRecorded = false;
    preloadImages();
    warmUpcoming(0);   // warm first two clues gently without bursting the TTS API
  }

  function preloadImages() {
    JOBS.forEach(function (j) { var im = new Image(); im.referrerPolicy = "no-referrer"; im.src = j.image; });
  }

  function startRound() {
    var target = rounds[roundNo];
    var others = JOBS.map(function (_j, i) { return i; }).filter(function (i) { return i !== target; });
    var pick = shuffle(others).slice(0, 2);
    options = shuffle([target].concat(pick));
    roundMissed = false;
    locked = false;
    shakeIdx = null;
    msg = { text: "Listen, then tap the job you hear.", kind: "" };
  }

  function calcStars() {
    if (mistakes === 0) return 3;
    if (mistakes <= 2) return 2;
    return 1;
  }

  function saveProgress(stars) {
    if (!window.LAStars) return;
    if (!playRecorded) { LAStars.recordPlay(GAME_ID); playRecorded = true; }
    LAStars.save(GAME_ID, stars);
    try {
      if (typeof window.LAProgressSave === "function") {
        window.LAProgressSave({
          gameId: GAME_ID,
          gameName: "Match the jobs",
          category: "tactics-for-listening",
          unit: "basic-6",
          score: correct,
          maxScore: TOTAL,
          accuracy: Math.round((correct / TOTAL) * 100),
          completed: true,
          stars: stars,
        });
      }
    } catch (e) {}
  }

  function startGame() {
    clearTimers();
    if (window.LAFinish) LAFinish.startTimer();
    setupGame();
    startRound();
    phase = "play";
    renderPlay(false);
    later(playClue, AUTO_PLAY_DELAY);
  }

  /* ---------- interaction ---------- */

  function tapChip(i) {
    if (locked || phase !== "play") return;
    var target = rounds[roundNo];
    var chosen = options[i];
    if (chosen === target) {
      locked = true;
      if (!roundMissed) correct++;
      sfx("pop");
      msg = { text: "Yes! That is a " + JOBS[target].job.toLowerCase() + ".", kind: "is-ok" };
      markChips(i, "is-right", true);
      updateStatus();
      later(nextRound, NEXT_DELAY);
      return;
    }
    roundMissed = true;
    mistakes++;
    sfx("wrong");
    shakeIdx = i;
    msg = { text: "Not quite. Listen again and try another job.", kind: "is-bad" };
    markChips(i, "is-wrong");
    updateStatus();
    later(function () {
      shakeIdx = null;
      var b = app.querySelector('[data-chip="' + i + '"]');
      if (b) b.classList.remove("is-wrong");
    }, 380);
  }

  function nextRound() {
    if (roundNo >= rounds.length - 1) { finish(); return; }
    roundNo++;
    startRound();
    swapTo(function () {
      renderPlay(true);
      later(playClue, AUTO_PLAY_DELAY);
    });
  }

  function swapTo(draw) {
    var stage = app.querySelector(".mt-stage");
    if (!stage || reduceMotion) { draw(); return; }
    stage.classList.add("is-leaving");
    later(draw, SWAP_DELAY);
  }

  function finish() {
    stopAudio();
    phase = "done";
    var stars = calcStars();
    saveProgress(stars);
    sfx("win");
    if (window.LAFinish) {
      var timeMs = LAFinish.stopTimer ? LAFinish.stopTimer() : 0;
      LAFinish.show({
        gameId: GAME_ID,
        score: correct,
        total: TOTAL,
        stars: stars,
        accuracy: Math.round((correct / TOTAL) * 100),
        timeMs: timeMs,
        onAgain: startGame,
        onModes: function () { phase = "start"; render(); },
        backHref: BACK,
        save: false,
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
      "<strong>Match the jobs</strong></div>" +
      '<span class="lc-counter">' + esc(counter || "") + "</span>" +
      "</header>"
    );
  }

  function segmentsHtml() {
    return (
      '<div class="lc-seg" role="img" aria-label="' + roundNo + " of " + TOTAL + ' rounds done">' +
      rounds.map(function (_r, i) {
        var cls = i < roundNo ? "is-right" : (i === roundNo ? "is-now" : "");
        return '<i class="' + cls + '"></i>';
      }).join("") +
      "</div>"
    );
  }

  var SPEAKER_SVG =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<path d="M11 5 6 9H2v6h4l5 4V5z" fill="currentColor" stroke="none"/>' +
    '<path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 5.5a9 9 0 0 1 0 13"/></svg>';

  function chipsHtml() {
    return options.map(function (idx, i) {
      return (
        '<button type="button" class="mt-chip" data-chip="' + i + '">' +
        esc(JOBS[idx].job) + "</button>"
      );
    }).join("");
  }

  function renderPlay(entering) {
    var counter = (roundNo + 1) + " / " + TOTAL;
    var job = JOBS[rounds[roundNo]];
    var enter = entering ? " is-entering" : "";
    app.innerHTML =
      topBar(counter) +
      segmentsHtml() +
      '<main class="mt-stage' + (entering ? " is-entering" : "") + '">' +
      '<div class="mt-card' + enter + '"><img class="mt-pic" src="' + esc(job.image) + '" alt="Picture of a person at work" referrerpolicy="no-referrer"></div>' +
      '<div class="mt-chips' + enter + '" role="group" aria-label="Choose the job">' + chipsHtml() + "</div>" +
      '<div class="mt-controls' + enter + '">' +
      '<button type="button" class="mt-replay" id="mt-replay">' + SPEAKER_SVG + "<span>Listen again</span></button>" +
      '<p class="mt-status" aria-live="polite"></p>' +
      "</div>" +
      "</main>";
    bind();
    updateStatus();
  }

  function updateStatus() {
    var s = app.querySelector(".mt-status");
    if (!s) return;
    s.textContent = msg.text;
    s.className = "mt-status " + (msg.kind || "");
  }

  function markChips(i, cls, lockAll) {
    var b = app.querySelector('[data-chip="' + i + '"]');
    if (b) b.classList.add(cls);
    if (lockAll) app.querySelectorAll("[data-chip]").forEach(function (x) { x.disabled = true; });
  }

  function bind() {
    app.querySelectorAll("[data-chip]").forEach(function (b) {
      b.onclick = function () { tapChip(+b.getAttribute("data-chip")); };
    });
    var r = document.getElementById("mt-replay");
    if (r) r.onclick = function () { if (phase === "play") playClue(); };
    var stage = app.querySelector(".mt-stage");
    if (stage) {
      later(function () {
        app.querySelectorAll(".is-entering").forEach(function (n) { n.classList.remove("is-entering"); });
      }, 700);
    }
  }

  function renderStart() {
    app.innerHTML =
      topBar("") +
      '<section class="lc-intro">' +
      '<div class="lc-intro-main">' +
      '<div class="lc-hero-icon" aria-hidden="true">💼</div>' +
      "<h1>Match the jobs</h1>" +
      '<p class="lc-intro-lede">Listen to each clue and tap the job that matches the picture.</p>' +
      '<div class="lc-start-row"><button type="button" class="lc-btn primary" id="mt-start">Start listening →</button></div>' +
      "</div>" +
      '<ol class="lc-steps">' +
      '<li><span class="tip-num">1</span><span>Listen to the <strong>clue</strong></span></li>' +
      '<li><span class="tip-num">2</span><span>Tap the <strong>job</strong> that matches the picture</span></li>' +
      '<li><span class="tip-num">3</span><span>Finish all <strong>' + TOTAL + "</strong> pictures</span></li>" +
      "</ol>" +
      "</section>";
    document.getElementById("mt-start").onclick = startGame;
  }

  function renderDone() {
    var stars = calcStars();
    var p = Math.round((correct / TOTAL) * 100);
    var headline = stars === 3 ? "Perfect!" : stars >= 2 ? "Great job!" : "Keep practising!";
    app.innerHTML =
      topBar("") +
      '<section class="lc-done"><div class="lc-result">' +
      '<div class="lc-ring" style="--p:' + p + '" aria-hidden="true"><div class="lc-ring-inner">' +
      '<span class="lc-ring-score">' + correct + "</span>" +
      '<span class="lc-ring-of">of ' + TOTAL + "</span></div></div>" +
      '<div class="lc-star-row" aria-label="' + stars + ' of 3 stars">' +
      '<span class="star' + (stars >= 1 ? " filled" : "") + '">★</span>' +
      '<span class="star' + (stars >= 2 ? " filled" : "") + '">★</span>' +
      '<span class="star' + (stars >= 3 ? " filled" : "") + '">★</span>' +
      "</div>" +
      "<h1>" + headline + "</h1>" +
      "<p>You got " + correct + " of " + TOTAL + " right the first time, with " + mistakes +
      (mistakes === 1 ? " mistake." : " mistakes.") + "</p>" +
      '<div class="lc-done-actions">' +
      '<button type="button" class="lc-btn primary" id="mt-again">Play again</button>' +
      '<a class="lc-btn secondary" href="' + BACK + '">Back to unit</a>' +
      "</div></div></section>";
    document.getElementById("mt-again").onclick = startGame;
  }

  function render() {
    if (phase === "start") renderStart();
    else if (phase === "play") renderPlay(false);
    else renderDone();
  }

  /* keyboard on desktop: 1–3 pick a job chip, R listens again */
  document.addEventListener("keydown", function (e) {
    if (phase !== "play") return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    var k = e.key.toLowerCase();
    if (k === "1" || k === "2" || k === "3") { e.preventDefault(); tapChip(+k - 1); }
    else if (k === "r") { e.preventDefault(); playClue(); }
  });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", render);
  } else {
    render();
  }
})();
