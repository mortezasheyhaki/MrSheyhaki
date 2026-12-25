/**
 * Regular Past Verbs · AEF Starter Unit 11A
 * All 51 common regular verbs from the unit vocabulary table.
 * Two modes:
 *   1. Normal Mode — 10 random verbs (rotates cleanly through all 51), 3 chips, no timer.
 *   2. Speed Challenge — 2 timed rounds with exciting procedural Web Audio arcade music:
 *      Round 1: 10 verbs, 2 chips (35s, 128 BPM)
 *      Round 2: 10 verbs, 3 chips (35s, 144 BPM)
 */
(function () {
  "use strict";

  var GAME_ID = "starter-11a-regular-past-verbs";
  var GAME_NAME = "Regular Past Verbs";
  var MUTE_KEY = "laFinishMuted";
  var MUSIC_KEY = "rpvMusicOff";
  var THEME_KEY = "mrsheyhaki-theme";
  var BEST_SPEED_KEY = "rpvBestSpeed";

  var VERBS = [
    { base: "answer",   past: "answered",   rule: "+ ed",                   wrong: ["answerd", "answereed", "answred"] },
    { base: "arrive",   past: "arrived",    rule: "ends in -e → + d",       wrong: ["arriveed", "arrid", "arived"] },
    { base: "ask",      past: "asked",      rule: "+ ed",                   wrong: ["askd", "askked", "askied"] },
    { base: "book",     past: "booked",     rule: "+ ed",                   wrong: ["bookd", "bookked", "bokked"] },
    { base: "call",     past: "called",     rule: "+ ed",                   wrong: ["calld", "caled", "callied"] },
    { base: "carry",    past: "carried",    rule: "consonant + y → -ied",   wrong: ["carryed", "carryd", "carred"] },
    { base: "change",   past: "changed",    rule: "ends in -e → + d",       wrong: ["changeed", "changd", "chanded"] },
    { base: "check in", past: "checked in", rule: "verb + ed + in",         wrong: ["check ined", "check inned", "cheked in"] },
    { base: "clean",    past: "cleaned",    rule: "+ ed",                   wrong: ["cleand", "cleanned", "cleanied"] },
    { base: "close",    past: "closed",     rule: "ends in -e → + d",       wrong: ["closeed", "closd", "clossed"] },
    { base: "cook",     past: "cooked",     rule: "+ ed",                   wrong: ["cookd", "cookked", "cokked"] },
    { base: "cry",      past: "cried",      rule: "consonant + y → -ied",   wrong: ["cryed", "cryd", "crid"] },
    { base: "decide",   past: "decided",    rule: "ends in -e → + d",       wrong: ["decideed", "decidd", "decidied"] },
    { base: "finish",   past: "finished",   rule: "+ ed",                   wrong: ["finishd", "finishhed", "finised"] },
    { base: "hate",     past: "hated",      rule: "ends in -e → + d",       wrong: ["hateed", "hatd", "hatted"] },
    { base: "help",     past: "helped",     rule: "+ ed",                   wrong: ["helpd", "helpped", "helpied"] },
    { base: "invite",   past: "invited",    rule: "ends in -e → + d",       wrong: ["inviteed", "invitd", "invitted"] },
    { base: "learn",    past: "learned",    rule: "+ ed",                   wrong: ["learnd", "learnned", "lerned"] },
    { base: "like",     past: "liked",      rule: "ends in -e → + d",       wrong: ["likeed", "likd", "likked"] },
    { base: "listen",   past: "listened",   rule: "+ ed",                   wrong: ["listend", "listenned", "lisened"] },
    { base: "live",     past: "lived",      rule: "ends in -e → + d",       wrong: ["liveed", "livd", "livved"] },
    { base: "look",     past: "looked",     rule: "+ ed",                   wrong: ["lookd", "lookked", "lokked"] },
    { base: "love",     past: "loved",      rule: "ends in -e → + d",       wrong: ["loveed", "lovd", "lovved"] },
    { base: "miss",     past: "missed",     rule: "+ ed",                   wrong: ["missd", "mised", "missied"] },
    { base: "move",     past: "moved",      rule: "ends in -e → + d",       wrong: ["moveed", "movd", "movved"] },
    { base: "need",     past: "needed",     rule: "+ ed",                   wrong: ["needd", "needded", "neded"] },
    { base: "offer",    past: "offered",    rule: "+ ed",                   wrong: ["offerd", "offerred", "ofered"] },
    { base: "open",     past: "opened",     rule: "+ ed",                   wrong: ["opend", "openned", "opned"] },
    { base: "pack",     past: "packed",     rule: "+ ed",                   wrong: ["packd", "packked", "paked"] },
    { base: "paint",    past: "painted",    rule: "+ ed",                   wrong: ["paintd", "paintted", "panited"] },
    { base: "park",     past: "parked",     rule: "+ ed",                   wrong: ["parkd", "parkked", "prakd"] },
    { base: "pass",     past: "passed",     rule: "+ ed",                   wrong: ["passd", "pased", "passied"] },
    { base: "play",     past: "played",     rule: "vowel + y → + ed",       wrong: ["plaied", "playd", "playyed"] },
    { base: "rain",     past: "rained",     rule: "+ ed",                   wrong: ["raind", "rainned", "raned"] },
    { base: "relax",    past: "relaxed",    rule: "+ ed",                   wrong: ["relaxd", "relaxxed", "relexed"] },
    { base: "rent",     past: "rented",     rule: "+ ed",                   wrong: ["rentd", "rentted", "ranted"] },
    { base: "snow",     past: "snowed",     rule: "+ ed",                   wrong: ["snowd", "snowwed", "snwed"] },
    { base: "start",    past: "started",    rule: "+ ed",                   wrong: ["startd", "startted", "strated"] },
    { base: "stay",     past: "stayed",     rule: "vowel + y → + ed",       wrong: ["staied", "stayd", "stayyed"] },
    { base: "stop",     past: "stopped",    rule: "double p + ed",          wrong: ["stoped", "stopd", "stopied"] },
    { base: "study",    past: "studied",    rule: "consonant + y → -ied",   wrong: ["studyed", "studyd", "studed"] },
    { base: "talk",     past: "talked",     rule: "+ ed",                   wrong: ["talkd", "talkked", "taked"] },
    { base: "travel",   past: "traveled",   rule: "+ ed",                   wrong: ["traveld", "traveleed", "travled"] },
    { base: "turn",     past: "turned",     rule: "+ ed",                   wrong: ["turnd", "turnned", "truned"] },
    { base: "use",      past: "used",       rule: "ends in -e → + d",       wrong: ["useed", "usd", "usied"] },
    { base: "wait",     past: "waited",     rule: "+ ed",                   wrong: ["waitd", "waitted", "wated"] },
    { base: "walk",     past: "walked",     rule: "+ ed",                   wrong: ["walkd", "walkked", "waked"] },
    { base: "want",     past: "wanted",     rule: "+ ed",                   wrong: ["wantd", "wantted", "wented"] },
    { base: "wash",     past: "washed",     rule: "+ ed",                   wrong: ["washd", "washhed", "wasied"] },
    { base: "watch",    past: "watched",    rule: "+ ed",                   wrong: ["watchd", "watchhed", "wached"] },
    { base: "work",     past: "worked",     rule: "+ ed",                   wrong: ["workd", "workked", "wroked"] }
  ];

  var NORMAL_COUNT = 10;
  var SPEED_PER_ROUND = 10;
  var SPEED_ROUND_SECS = 35;

  var $ = function (id) { return document.getElementById(id); };
  var startScreen = $("startScreen");
  var intermissionScreen = $("intermissionScreen");
  var gameScreen = $("gameScreen");
  var endScreen = $("endScreen");
  var musicBtn = $("musicBtn");
  var muteBtn = $("muteBtn");
  var themeBtn = $("themeBtn");
  var bestLine = $("bestLine");
  var startBtn = $("startBtn");
  var startRound2Btn = $("startRound2Btn");
  var interBonus = $("interBonus");
  var modeTag = $("modeTag");
  var progressText = $("progressText");
  var scoreText = $("scoreText");
  var streakText = $("streakText");
  var timerWrap = $("timerWrap");
  var timerFill = $("timerFill");
  var timerNum = $("timerNum");
  var normalTrack = $("normalTrack");
  var progressFill = $("progressFill");
  var verbStage = $("verbStage");
  var stageLabel = $("stageLabel");
  var verbWord = $("verbWord");
  var ruleTip = $("ruleTip");
  var chipsWrap = $("chipsWrap");
  var feedbackBar = $("feedbackBar");
  var nextBtn = $("nextBtn");
  var quitBtn = $("quitBtn");
  var playAgainBtn = $("playAgainBtn");
  var changeModeBtn = $("changeModeBtn");
  var sparkleLayer = $("sparkleLayer");

  var selectedMode = "normal"; // "normal" | "speed"
  var activeMode = "normal";
  var speedRound = 1; // 1 (2 chips) | 2 (3 chips)
  var poolQueue = []; // cycling bag of all 51 verbs so Normal repeats stay fresh!
  var deck = [];
  var index = 0;
  var totalAnswered = 0;
  var totalCorrect = 0;
  var totalTargetCount = NORMAL_COUNT;
  var score = 0;
  var streak = 0;
  var bestStreak = 0;
  var mistakes = [];
  var locked = false;
  var currentChoices = [];
  var currentVerb = null;
  var timerId = null;
  var roundDeadline = 0;
  var roundDurationMs = SPEED_ROUND_SECS * 1000;
  var lastTickSec = -1;
  var advanceTimeout = null;

  // ── Exciting Procedural Arcade Music Engine (Web Audio API) ────────────────
  var Music = (function () {
    var ctx = null;
    var timer = null;
    var step = 0;
    var bpm = 128;
    var playing = false;
    var gainNode = null;

    // Bright energetic major-pentatonic arcade progression (C - G - Am - F)
    var bassLine = [
      130.81, 0, 130.81, 130.81, 196.00, 0, 196.00, 196.00,
      220.00, 0, 220.00, 220.00, 174.61, 0, 174.61, 174.61
    ];
    var melodyR1 = [
      523.25, 0, 659.25, 0, 587.33, 0, 392.00, 0,
      440.00, 0, 523.25, 0, 349.23, 392.00, 440.00, 0
    ];
    var melodyR2 = [
      659.25, 783.99, 880.00, 0, 783.99, 659.25, 587.33, 0,
      523.25, 659.25, 783.99, 0, 880.00, 783.99, 659.25, 587.33
    ];

    function ensureCtx() {
      if (!ctx) {
        var AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        ctx = new AC();
        gainNode = ctx.createGain();
        gainNode.gain.value = 0.14;
        gainNode.connect(ctx.destination);
      }
      if (ctx.state === "suspended") ctx.resume().catch(function () {});
      return ctx;
    }

    function tone(freq, dur, type, vol, time) {
      if (!ctx || !gainNode || !freq) return;
      var o = ctx.createOscillator();
      var g = ctx.createGain();
      o.type = type;
      o.frequency.setValueAtTime(freq, time);
      g.gain.setValueAtTime(0.0001, time);
      g.gain.exponentialRampToValueAtTime(vol, time + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, time + dur);
      o.connect(g);
      g.connect(gainNode);
      o.start(time);
      o.stop(time + dur + 0.02);
    }

    function kick(time) {
      if (!ctx || !gainNode) return;
      var o = ctx.createOscillator();
      var g = ctx.createGain();
      o.type = "sine";
      o.frequency.setValueAtTime(140, time);
      o.frequency.exponentialRampToValueAtTime(42, time + 0.11);
      g.gain.setValueAtTime(0.42, time);
      g.gain.exponentialRampToValueAtTime(0.0001, time + 0.12);
      o.connect(g);
      g.connect(gainNode);
      o.start(time);
      o.stop(time + 0.13);
    }

    function hat(time) {
      if (!ctx || !gainNode) return;
      var len = Math.floor(ctx.sampleRate * 0.03);
      var buf = ctx.createBuffer(1, len, ctx.sampleRate);
      var d = buf.getChannelData(0);
      for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
      var src = ctx.createBufferSource();
      src.buffer = buf;
      var flt = ctx.createBiquadFilter();
      flt.type = "highpass";
      flt.frequency.value = 6000;
      var g = ctx.createGain();
      g.gain.value = 0.09;
      src.connect(flt);
      flt.connect(g);
      g.connect(gainNode);
      src.start(time);
    }

    function tick() {
      if (!playing || !ctx) return;
      var now = ctx.currentTime + 0.02;
      var i = step % 16;
      var mel = speedRound === 2 ? melodyR2 : melodyR1;
      var stepSec = 60 / bpm / 2;

      if (i % 4 === 0) kick(now);
      if (i % 2 === 1) hat(now);
      if (bassLine[i]) tone(bassLine[i], stepSec * 0.9, "triangle", 0.28, now);
      if (mel[i]) tone(mel[i], stepSec * 0.85, speedRound === 2 ? "square" : "sawtooth", speedRound === 2 ? 0.10 : 0.08, now);

      step += 1;
      timer = setTimeout(tick, stepSec * 1000);
    }

    return {
      start: function (targetBpm) {
        this.stop();
        if (isMusicOff() || isMuted()) return;
        if (!ensureCtx()) return;
        bpm = targetBpm || 128;
        step = 0;
        playing = true;
        tick();
      },
      setTempo: function (targetBpm) {
        bpm = targetBpm || 128;
      },
      stop: function () {
        playing = false;
        if (timer) { clearTimeout(timer); timer = null; }
      },
      isPlaying: function () { return playing; }
    };
  })();

  function syncViewport() {
    var h = window.visualViewport ? window.visualViewport.height : window.innerHeight;
    document.documentElement.style.setProperty("--rpv-vvh", Math.round(h) + "px");
  }
  syncViewport();
  if (window.visualViewport) {
    window.visualViewport.addEventListener("resize", syncViewport);
    window.visualViewport.addEventListener("scroll", syncViewport);
  }
  window.addEventListener("resize", syncViewport);

  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = a[i]; a[i] = a[j]; a[j] = tmp;
    }
    return a;
  }

  function isMuted() {
    try { return localStorage.getItem(MUTE_KEY) === "1"; } catch (e) { return false; }
  }
  function isMusicOff() {
    try { return localStorage.getItem(MUSIC_KEY) === "1"; } catch (e) { return false; }
  }
  function sfx(name) {
    if (isMuted()) return;
    try {
      if (window.LASfx && typeof window.LASfx[name] === "function") window.LASfx[name]();
    } catch (e) {}
  }

  function paintAudioBtns() {
    var m = isMuted();
    muteBtn.textContent = m ? "🔇" : "🔊";
    muteBtn.classList.toggle("is-off", m);
    muteBtn.setAttribute("aria-label", m ? "Unmute sound effects" : "Mute sound effects");

    var mo = isMusicOff() || m;
    musicBtn.classList.toggle("is-off", mo);
    musicBtn.setAttribute("aria-label", mo ? "Turn music on" : "Turn music off");
  }

  function toggleMute() {
    var next = !isMuted();
    try { localStorage.setItem(MUTE_KEY, next ? "1" : "0"); } catch (e) {}
    if (next) Music.stop();
    else if (activeMode === "speed" && !gameScreen.hidden && !isMusicOff()) {
      Music.start(speedRound === 2 ? 144 : 128);
    }
    paintAudioBtns();
    if (!next) sfx("click");
  }

  function toggleMusic() {
    var nextOff = !isMusicOff();
    try { localStorage.setItem(MUSIC_KEY, nextOff ? "1" : "0"); } catch (e) {}
    if (nextOff) Music.stop();
    else if (!isMuted() && activeMode === "speed" && !gameScreen.hidden) {
      Music.start(speedRound === 2 ? 144 : 128);
    }
    paintAudioBtns();
  }

  function applyTheme(dark) {
    document.documentElement.setAttribute("data-theme", dark ? "dark" : "light");
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", dark ? "#0c111d" : "#f4f6fb");
    themeBtn.textContent = dark ? "☀️" : "🌙";
    themeBtn.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
    try { localStorage.setItem(THEME_KEY, dark ? "dark" : "light"); } catch (e) {}
  }

  function paintBestScore() {
    var best = 0;
    try { best = Number(localStorage.getItem(BEST_SPEED_KEY) || 0); } catch (e) {}
    if (best > 0) {
      bestLine.textContent = "Best Speed Score: " + best + " pts";
      bestLine.hidden = false;
    } else {
      bestLine.hidden = true;
    }
  }

  function show(screen) {
    startScreen.hidden = screen !== "start";
    intermissionScreen.hidden = screen !== "inter";
    gameScreen.hidden = screen !== "game";
    endScreen.hidden = screen !== "end";
    document.body.classList.toggle("is-speed-active", activeMode === "speed" && (screen === "game" || screen === "inter"));
    musicBtn.hidden = !(activeMode === "speed" && (screen === "game" || screen === "inter"));
  }

  // Pull N unique verbs from cycling bag of all 51 verbs
  function drawVerbs(count) {
    var out = [];
    while (out.length < count) {
      if (poolQueue.length === 0) {
        poolQueue = shuffle(VERBS);
      }
      var next = poolQueue.pop();
      if (out.indexOf(next) === -1) out.push(next);
    }
    return out;
  }

  function burstSparkles(el) {
    if (!sparkleLayer || !el) return;
    var rect = el.getBoundingClientRect();
    var cx = rect.left + rect.width / 2;
    var cy = rect.top + rect.height / 2;
    var colors = ["#10b981", "#0284c7", "#f59e0b", "#f97316", "#a855f7"];
    for (var i = 0; i < 12; i++) {
      var dot = document.createElement("span");
      dot.className = "sparkle";
      var ang = (Math.PI * 2 * i) / 12 + (Math.random() * 0.4 - 0.2);
      var dist = 42 + Math.random() * 44;
      dot.style.left = cx + "px";
      dot.style.top = cy + "px";
      dot.style.background = colors[i % colors.length];
      dot.style.setProperty("--dx", Math.cos(ang) * dist + "px");
      dot.style.setProperty("--dy", Math.sin(ang) * dist + "px");
      sparkleLayer.appendChild(dot);
      setTimeout(function (node) { node.remove(); }, 600, dot);
    }
  }

  function stopTimer() {
    if (timerId) { clearInterval(timerId); timerId = null; }
  }

  function clearAdvance() {
    if (advanceTimeout) { clearTimeout(advanceTimeout); advanceTimeout = null; }
  }

  function startSpeedTimer() {
    stopTimer();
    roundDurationMs = SPEED_ROUND_SECS * 1000;
    roundDeadline = Date.now() + roundDurationMs;
    lastTickSec = SPEED_ROUND_SECS;
    timerWrap.classList.remove("is-low");
    timerFill.style.width = "100%";
    timerNum.textContent = SPEED_ROUND_SECS + "s";

    timerId = setInterval(function () {
      var leftMs = Math.max(0, roundDeadline - Date.now());
      var leftSec = Math.ceil(leftMs / 1000);
      timerFill.style.width = ((leftMs / roundDurationMs) * 100) + "%";
      timerNum.textContent = leftSec + "s";

      if (leftSec <= 6 && leftSec > 0) {
        timerWrap.classList.add("is-low");
        if (leftSec !== lastTickSec) {
          lastTickSec = leftSec;
          sfx("click");
        }
      }
      if (leftMs <= 0) {
        stopTimer();
        clearAdvance();
        Music.stop();
        sfx("wrong");
        finish("Time's up!");
      }
    }, 80);
  }

  function updateHud() {
    var total = deck.length || 10;
    progressText.textContent = Math.min(index + 1, total) + " / " + total;
    scoreText.textContent = score + " pts";
    streakText.textContent = "×" + streak;
    if (activeMode === "normal") {
      progressFill.style.width = (((locked ? index + 1 : index) / total) * 100) + "%";
      modeTag.textContent = "Normal · 3 Chips";
    } else {
      modeTag.textContent = "Speed · Round " + speedRound + " (" + (speedRound === 1 ? "2 Chips" : "3 Chips") + ")";
    }
  }

  function renderQuestion(withSlide) {
    clearAdvance();
    currentVerb = deck[index];
    locked = false;

    verbStage.classList.remove("is-correct", "is-wrong", "slide-out");
    stageLabel.textContent = "Base form";
    verbWord.textContent = currentVerb.base;
    ruleTip.hidden = true;
    ruleTip.textContent = "";
    feedbackBar.textContent = "";
    feedbackBar.className = "feedback-bar";
    nextBtn.hidden = true;

    var chipCount = (activeMode === "speed" && speedRound === 1) ? 2 : 3;
    var distractors = shuffle(currentVerb.wrong).slice(0, chipCount - 1);
    currentChoices = shuffle([currentVerb.past].concat(distractors));

    chipsWrap.className = "chips-wrap" + (chipCount === 2 ? " is-two" : "");
    chipsWrap.innerHTML = "";
    currentChoices.forEach(function (label, idx) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "chip-btn";
      btn.textContent = label;
      btn.setAttribute("data-idx", String(idx));
      btn.addEventListener("click", function () { pickAnswer(label, btn); });
      chipsWrap.appendChild(btn);
    });

    updateHud();

    if (withSlide) {
      verbStage.classList.remove("slide-in");
      void verbStage.offsetWidth;
      verbStage.classList.add("slide-in");
      setTimeout(function () { verbStage.classList.remove("slide-in"); }, 300);
    }
  }

  function pickAnswer(choice, btn) {
    if (locked || !currentVerb) return;
    locked = true;
    totalAnswered += 1;

    var isCorrect = choice === currentVerb.past;
    var buttons = chipsWrap.querySelectorAll(".chip-btn");
    buttons.forEach(function (b) {
      b.disabled = true;
      if (b.textContent === currentVerb.past) b.classList.add("is-right");
      else if (b === btn && !isCorrect) b.classList.add("is-wrong");
      else b.classList.add("is-dim");
    });

    ruleTip.textContent = currentVerb.base + " → " + currentVerb.past + "  (" + currentVerb.rule + ")";
    ruleTip.hidden = false;

    if (isCorrect) {
      totalCorrect += 1;
      streak += 1;
      if (streak > bestStreak) bestStreak = streak;
      score += (activeMode === "speed" ? (speedRound === 2 ? 120 : 100) : 100) + streak * 10;
      verbStage.classList.add("is-correct");
      feedbackBar.textContent = streak >= 3 ? "Awesome! Streak ×" + streak : "Correct!";
      feedbackBar.className = "feedback-bar ok";
      sfx("correct");
      burstSparkles(btn);
    } else {
      streak = 0;
      mistakes.push({
        prompt: currentVerb.base,
        answer: currentVerb.past,
        picked: choice
      });
      verbStage.classList.add("is-wrong");
      feedbackBar.textContent = "Answer: " + currentVerb.past;
      feedbackBar.className = "feedback-bar bad";
      sfx("wrong");
    }

    updateHud();

    if (activeMode === "speed") {
      advanceTimeout = setTimeout(goNext, isCorrect ? 380 : 780);
    } else {
      nextBtn.textContent = index + 1 >= deck.length ? "See results →" : "Next →";
      nextBtn.hidden = false;
    }
  }

  function goNext() {
    clearAdvance();
    if (index + 1 >= deck.length) {
      if (activeMode === "speed" && speedRound === 1) {
        enterRound2Intermission();
      } else {
        finish();
      }
      return;
    }
    verbStage.classList.add("slide-out");
    setTimeout(function () {
      index += 1;
      renderQuestion(true);
    }, 170);
  }

  function enterRound2Intermission() {
    stopTimer();
    var leftSec = Math.max(0, Math.ceil((roundDeadline - Date.now()) / 1000));
    var bonus = leftSec * 15;
    score += bonus;
    interBonus.textContent = "+" + bonus + " time bonus (" + leftSec + "s left)";
    sfx("win");
    Music.stop();
    show("inter");
  }

  function startSpeedRound2() {
    sfx("click");
    speedRound = 2;
    deck = drawVerbs(SPEED_PER_ROUND);
    index = 0;
    show("game");
    timerWrap.hidden = false;
    normalTrack.hidden = true;
    renderQuestion(true);
    startSpeedTimer();
    Music.start(144);
  }

  function startGame(mode) {
    stopTimer();
    clearAdvance();
    Music.stop();
    sfx("click");

    activeMode = mode || selectedMode;
    speedRound = 1;
    index = 0;
    score = 0;
    streak = 0;
    bestStreak = 0;
    totalAnswered = 0;
    totalCorrect = 0;
    mistakes = [];

    if (activeMode === "speed") {
      totalTargetCount = SPEED_PER_ROUND * 2;
      deck = drawVerbs(SPEED_PER_ROUND);
      timerWrap.hidden = false;
      normalTrack.hidden = true;
      show("game");
      renderQuestion(true);
      startSpeedTimer();
      Music.start(128);
    } else {
      totalTargetCount = NORMAL_COUNT;
      deck = drawVerbs(NORMAL_COUNT);
      timerWrap.hidden = true;
      normalTrack.hidden = false;
      show("game");
      renderQuestion(true);
    }

    try {
      if (window.LAFinish && typeof window.LAFinish.startTimer === "function") {
        window.LAFinish.startTimer();
      }
    } catch (e) {}
  }

  function finish(customTitle) {
    stopTimer();
    clearAdvance();
    Music.stop();

    if (activeMode === "speed" && !customTitle) {
      var leftSec = Math.max(0, Math.ceil((roundDeadline - Date.now()) / 1000));
      score += leftSec * 15;
    }

    if (activeMode === "speed") {
      try {
        var prevBest = Number(localStorage.getItem(BEST_SPEED_KEY) || 0);
        if (score > prevBest) localStorage.setItem(BEST_SPEED_KEY, String(score));
      } catch (e) {}
      paintBestScore();
    }

    var denom = activeMode === "speed" ? Math.max(totalAnswered, totalTargetCount) : NORMAL_COUNT;
    var accuracy = denom ? Math.round((totalCorrect / denom) * 100) : 0;
    var timeMs = 0;
    try {
      if (window.LAFinish && typeof window.LAFinish.stopTimer === "function") {
        timeMs = window.LAFinish.stopTimer() || 0;
      }
    } catch (e) {}

    if (!customTitle) sfx("win");

    $("finalScore").textContent = String(score);
    $("finalAccuracy").textContent = accuracy + "%";
    $("finalStreak").textContent = String(bestStreak);
    $("endTitle").textContent = customTitle || (accuracy === 100 ? "Perfect!" : accuracy >= 80 ? "Awesome!" : "Good practice!");
    $("endSummary").textContent = "You got " + totalCorrect + " of " + (activeMode === "speed" ? totalTargetCount : NORMAL_COUNT) + " verbs right" +
      (activeMode === "speed" ? " in Speed Challenge." : " in Normal Mode.");

    var stars = accuracy >= 90 ? 3 : accuracy >= 70 ? 2 : accuracy >= 40 ? 1 : 0;
    endScreen.querySelectorAll(".end-stars .star").forEach(function (el) {
      var n = Number(el.getAttribute("data-n") || 0);
      el.classList.toggle("is-filled", n <= stars);
      el.textContent = n <= stars ? "★" : "☆";
    });

    if (window.LAFinish && typeof window.LAFinish.show === "function") {
      show("none");
      window.LAFinish.show({
        gameId: GAME_ID,
        gameName: GAME_NAME + (activeMode === "speed" ? " (Speed)" : ""),
        category: "Grammar",
        unit: "AEF Starter · Unit 11A",
        score: totalCorrect,
        total: activeMode === "speed" ? totalTargetCount : NORMAL_COUNT,
        accuracy: accuracy,
        timeMs: timeMs,
        mistakes: mistakes,
        onAgain: function () { startGame(activeMode); },
        onModes: function () { show("start"); },
        backHref: "../",
        sound: !isMuted()
      });
    } else {
      try {
        if (window.LAStars) {
          window.LAStars.recordPlay(GAME_ID);
          window.LAStars.saveFromAccuracy(GAME_ID, accuracy);
          window.LAStars.apply(endScreen);
        }
      } catch (e) {}
      show("end");
    }
  }

  function backToModes() {
    stopTimer();
    clearAdvance();
    Music.stop();
    paintBestScore();
    show("start");
  }

  // Wire UI
  document.querySelectorAll(".mode-card").forEach(function (card) {
    card.addEventListener("click", function () {
      sfx("click");
      selectedMode = card.dataset.mode || "normal";
      document.querySelectorAll(".mode-card").forEach(function (c) {
        var on = c === card;
        c.classList.toggle("is-active", on);
        c.setAttribute("aria-checked", on ? "true" : "false");
      });
      startScreen.classList.toggle("mode-speed-selected", selectedMode === "speed");
    });
  });

  startBtn.addEventListener("click", function () { startGame(selectedMode); });
  startRound2Btn.addEventListener("click", startSpeedRound2);
  nextBtn.addEventListener("click", function () { sfx("click"); goNext(); });
  quitBtn.addEventListener("click", function () { sfx("click"); backToModes(); });
  playAgainBtn.addEventListener("click", function () { startGame(activeMode); });
  changeModeBtn.addEventListener("click", backToModes);
  musicBtn.addEventListener("click", toggleMusic);
  muteBtn.addEventListener("click", toggleMute);
  themeBtn.addEventListener("click", function () {
    sfx("click");
    applyTheme(document.documentElement.getAttribute("data-theme") !== "dark");
  });

  document.addEventListener("keydown", function (e) {
    if (!startScreen.hidden && e.key === "Enter") {
      e.preventDefault();
      startGame(selectedMode);
      return;
    }
    if (!intermissionScreen.hidden && e.key === "Enter") {
      e.preventDefault();
      startSpeedRound2();
      return;
    }
    if (!gameScreen.hidden) {
      if (!locked && (e.key === "1" || e.key === "2" || e.key === "3")) {
        var idx = Number(e.key) - 1;
        var btns = chipsWrap.querySelectorAll(".chip-btn");
        if (btns[idx]) btns[idx].click();
      } else if (locked && !nextBtn.hidden && e.key === "Enter") {
        e.preventDefault();
        goNext();
      }
    }
  });

  window.addEventListener("pagehide", function () { stopTimer(); clearAdvance(); Music.stop(); });

  applyTheme(document.documentElement.getAttribute("data-theme") === "dark");
  paintAudioBtns();
  paintBestScore();
})();
