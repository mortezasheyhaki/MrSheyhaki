/**
 * Listening Dictation · AEF Starter Unit 11A
 * 12 real natural MP3 recordings (audio/s01.mp3 … s12.mp3) with 1x / 0.78x speed toggle.
 */
(function () {
  "use strict";

  var GAME_ID = "starter-11a-listening-dictation";
  var GAME_NAME = "Listening Dictation";
  var MUTE_KEY = "laFinishMuted";
  var THEME_KEY = "mrsheyhaki-theme";

  var ITEMS = [
    { file: "audio/s01.mp3", before: "I ", after: " a nice hotel near the station.", ans: "booked", base: "book", tip: "book → booked (/t/ sound)" },
    { file: "audio/s02.mp3", before: "We ", after: " at the airport very late.", ans: "arrived", base: "arrive", tip: "arrive → arrived (add -d, /d/ sound)" },
    { file: "audio/s03.mp3", before: "She ", after: " two heavy bags to the room.", ans: "carried", base: "carry", tip: "carry → carried (y → ied)" },
    { file: "audio/s04.mp3", before: "He ", after: " at the front desk at six.", ans: "checked in", base: "check in", tip: "check in → checked in" },
    { file: "audio/s05.mp3", before: "I ", after: " English for two hours last night.", ans: "studied", base: "study", tip: "study → studied (y → ied)" },
    { file: "audio/s06.mp3", before: "The bus ", after: " right in front of the cafe.", ans: "stopped", base: "stop", tip: "stop → stopped (double p)" },
    { file: "audio/s07.mp3", before: "We ", after: " at home and cooked pasta.", ans: "stayed", base: "stay", tip: "stay → stayed (vowel + y → keep y)" },
    { file: "audio/s08.mp3", before: "I ", after: " ten emails before lunch.", ans: "answered", base: "answer", tip: "answer → answered (one r)" },
    { file: "audio/s09.mp3", before: "They ", after: " to a bright apartment downtown.", ans: "moved", base: "move", tip: "move → moved (add -d)" },
    { file: "audio/s10.mp3", before: "He ", after: " for his friend in the rain.", ans: "waited", base: "wait", tip: "wait → waited (/ɪd/ sound)" },
    { file: "audio/s11.mp3", before: "We ", after: " by train across the country.", ans: "traveled", base: "travel", tip: "travel → traveled (American spelling)" },
    { file: "audio/s12.mp3", before: "She ", after: " to music and relaxed after work.", ans: "listened", base: "listen", tip: "listen → listened (silent t)" }
  ];

  var $ = function (id) { return document.getElementById(id); };
  var startScreen = $("startScreen"), gameScreen = $("gameScreen"), endScreen = $("endScreen");
  var muteBtn = $("muteBtn"), themeBtn = $("themeBtn"), startBtn = $("startBtn"), playAgainBtn = $("playAgainBtn");
  var progressFill = $("progressFill"), roundText = $("roundText"), scoreText = $("scoreText");
  var playerBox = document.querySelector(".player-box"), playBtn = $("playBtn"), playIcon = $("playIcon"), playerTitle = $("playerTitle");
  var dictForm = $("dictForm"), sentenceText = $("sentenceText"), hintLine = $("hintLine");
  var checkBtn = $("checkBtn"), hintBtn = $("hintBtn"), revealBtn = $("revealBtn"), nextBtn = $("nextBtn"), feedback = $("feedback");

  var targetCount = 12, deck = [], idx = 0, score = 0, streak = 0, bestStreak = 0, firstTryOk = 0;
  var missesOnItem = 0, hintLevel = 0, solved = false, playbackRate = 1, mistakes = [];
  var blankInput = null;

  var audio = new Audio();
  audio.preload = "auto";

  function syncViewport() {
    var h = window.visualViewport ? window.visualViewport.height : window.innerHeight;
    document.documentElement.style.setProperty("--ld-vvh", Math.round(h) + "px");
  }
  syncViewport();
  window.addEventListener("resize", syncViewport);
  if (window.visualViewport) window.visualViewport.addEventListener("resize", syncViewport);

  function shuffle(a) {
    var arr = a.slice();
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = arr[i]; arr[i] = arr[j]; arr[j] = t;
    }
    return arr;
  }
  function norm(s) { return String(s || "").trim().toLowerCase().replace(/\s+/g, " "); }
  function isMuted() { try { return localStorage.getItem(MUTE_KEY) === "1"; } catch (e) { return false; } }
  function sfx(n) { if (!isMuted()) try { if (window.LASfx && LASfx[n]) LASfx[n](); } catch (e) {} }
  function paintMute() {
    var m = isMuted();
    muteBtn.textContent = m ? "🔇" : "🔊";
    muteBtn.setAttribute("aria-label", m ? "Unmute" : "Mute");
  }
  function applyTheme(dark) {
    document.documentElement.setAttribute("data-theme", dark ? "dark" : "light");
    themeBtn.textContent = dark ? "☀️" : "🌙";
    try { localStorage.setItem(THEME_KEY, dark ? "dark" : "light"); } catch (e) {}
  }

  function show(s) {
    startScreen.hidden = s !== "start";
    gameScreen.hidden = s !== "game";
    endScreen.hidden = s !== "end";
  }

  function setPlayingUi(on) {
    playerBox.classList.toggle("is-playing", on);
    playIcon.textContent = on ? "⏹" : "▶";
    playerTitle.textContent = on ? "Playing sentence…" : "Tap to replay";
  }

  function stopAudio() {
    try { audio.pause(); audio.currentTime = 0; } catch (e) {}
    setPlayingUi(false);
  }

  function playCurrent() {
    var item = deck[idx];
    if (!item) return;
    if (!audio.paused && audio.getAttribute("data-file") === item.file) {
      stopAudio();
      return;
    }
    stopAudio();
    audio.setAttribute("data-file", item.file);
    audio.src = item.file;
    audio.preservesPitch = true;
    audio.playbackRate = playbackRate;
    setPlayingUi(true);
    audio.play().catch(function () {
      setPlayingUi(false);
      playerTitle.textContent = "Tap play to listen";
    });
  }

  audio.addEventListener("ended", function () { setPlayingUi(false); });
  audio.addEventListener("error", function () {
    setPlayingUi(false);
    playerTitle.textContent = "Audio unavailable";
  });

  function updateHud() {
    roundText.textContent = Math.min(idx + 1, deck.length) + " / " + deck.length;
    scoreText.textContent = score + " pts";
    progressFill.style.width = ((idx / deck.length) * 100) + "%";
  }

  function renderItem() {
    var item = deck[idx];
    solved = false;
    missesOnItem = 0;
    hintLevel = 0;

    sentenceText.innerHTML = "";
    sentenceText.appendChild(document.createTextNode(item.before));
    blankInput = document.createElement("input");
    blankInput.type = "text";
    blankInput.className = "blank-input";
    blankInput.placeholder = "verb…";
    blankInput.autocomplete = "off";
    blankInput.autocapitalize = "none";
    blankInput.spellcheck = false;
    blankInput.setAttribute("aria-label", "Missing regular past verb");
    sentenceText.appendChild(blankInput);
    sentenceText.appendChild(document.createTextNode(item.after));

    hintLine.hidden = true;
    hintLine.textContent = "";
    checkBtn.hidden = false;
    hintBtn.hidden = false;
    revealBtn.hidden = true;
    nextBtn.hidden = true;
    feedback.textContent = "Listen carefully and type the past-tense verb.";
    feedback.className = "feedback";
    updateHud();
    playCurrent();
    setTimeout(function () { if (blankInput) blankInput.focus(); }, 60);
  }

  function markSolved(item, revealed) {
    solved = true;
    blankInput.value = item.ans;
    blankInput.disabled = true;
    blankInput.classList.remove("is-wrong");
    blankInput.classList.add("is-correct");
    checkBtn.hidden = true;
    hintBtn.hidden = true;
    revealBtn.hidden = true;
    nextBtn.hidden = false;
    nextBtn.textContent = idx + 1 >= deck.length ? "See results →" : "Next →";
    progressFill.style.width = (((idx + 1) / deck.length) * 100) + "%";

    if (!revealed) {
      if (missesOnItem === 0) firstTryOk += 1;
      streak += 1;
      if (streak > bestStreak) bestStreak = streak;
      score += missesOnItem === 0 ? 100 + streak * 10 : 50;
      sfx("correct");
      feedback.textContent = "Correct! " + item.tip;
      feedback.className = "feedback ok";
    } else {
      streak = 0;
      mistakes.push({ prompt: item.before + "___" + item.after, answer: item.ans, picked: "(revealed)" });
      feedback.textContent = "Answer: " + item.ans + " — " + item.tip;
      feedback.className = "feedback bad";
    }
    scoreText.textContent = score + " pts";
  }

  function handleCheck(e) {
    if (e) e.preventDefault();
    var item = deck[idx];
    if (!item) return;
    if (solved) { advance(); return; }
    var typed = norm(blankInput.value);
    if (!typed) { blankInput.focus(); return; }

    if (typed === item.ans) {
      markSolved(item, false);
    } else {
      missesOnItem += 1;
      streak = 0;
      mistakes.push({ prompt: item.before + "___" + item.after, answer: item.ans, picked: typed });
      sfx("wrong");
      blankInput.classList.remove("is-wrong");
      void blankInput.offsetWidth;
      blankInput.classList.add("is-wrong");
      feedback.textContent = "Not quite — replay it or tap Hint.";
      feedback.className = "feedback bad";
      if (missesOnItem >= 2) revealBtn.hidden = false;
      blankInput.select();
    }
  }

  function showHint() {
    var item = deck[idx];
    if (!item || solved) return;
    hintLevel += 1;
    hintLine.hidden = false;
    if (hintLevel === 1) {
      hintLine.textContent = "Base verb: " + item.base;
    } else {
      var mask = item.ans.split(" ").map(function (w) {
        return w.slice(0, 2) + "_".repeat(Math.max(1, w.length - 2));
      }).join(" ");
      hintLine.textContent = "Base verb: " + item.base + "  ·  Starts with: " + mask;
    }
  }

  function advance() {
    sfx("click");
    stopAudio();
    if (idx + 1 >= deck.length) finish();
    else { idx += 1; renderItem(); }
  }

  function finish() {
    stopAudio();
    var total = deck.length;
    var accuracy = total ? Math.round((firstTryOk / total) * 100) : 0;
    var timeMs = 0;
    try { if (window.LAFinish && LAFinish.stopTimer) timeMs = LAFinish.stopTimer() || 0; } catch (e) {}
    sfx("win");

    $("finalFirst").textContent = firstTryOk + "/" + total;
    $("finalAccuracy").textContent = accuracy + "%";
    $("finalStreak").textContent = String(bestStreak);
    $("endTitle").textContent = accuracy >= 90 ? "Sharp listener!" : accuracy >= 70 ? "Great ear!" : "Good practice!";
    $("endSummary").textContent = "You got " + firstTryOk + " of " + total + " verbs right on the first try.";

    var stars = accuracy >= 90 ? 3 : accuracy >= 70 ? 2 : accuracy >= 40 ? 1 : 0;
    endScreen.querySelectorAll(".end-stars .star").forEach(function (el) {
      var n = Number(el.getAttribute("data-n") || 0);
      el.classList.toggle("is-filled", n <= stars);
      el.textContent = n <= stars ? "★" : "☆";
    });

    if (window.LAFinish && LAFinish.show) {
      show("none");
      LAFinish.show({
        gameId: GAME_ID, gameName: GAME_NAME, category: "Listening", unit: "AEF Starter · Unit 11A",
        score: firstTryOk, total: total, accuracy: accuracy, timeMs: timeMs, mistakes: mistakes,
        onAgain: startGame, backHref: "../", sound: !isMuted()
      });
    } else {
      try { if (window.LAStars) { LAStars.recordPlay(GAME_ID); LAStars.saveFromAccuracy(GAME_ID, accuracy); LAStars.apply(endScreen); } } catch (e) {}
      show("end");
    }
  }

  function startGame() {
    sfx("click");
    deck = shuffle(ITEMS).slice(0, Math.min(targetCount, ITEMS.length));
    idx = 0; score = 0; streak = 0; bestStreak = 0; firstTryOk = 0; mistakes = [];
    try { if (window.LAFinish && LAFinish.startTimer) LAFinish.startTimer(); } catch (e) {}
    show("game");
    renderItem();
  }

  document.querySelectorAll(".set-btn").forEach(function (b) {
    b.addEventListener("click", function () {
      sfx("click");
      targetCount = Number(b.dataset.count || 12);
      document.querySelectorAll(".set-btn").forEach(function (x) {
        x.classList.toggle("is-active", x === b);
        x.setAttribute("aria-checked", x === b ? "true" : "false");
      });
    });
  });

  document.querySelectorAll(".speed-btn").forEach(function (b) {
    b.addEventListener("click", function () {
      playbackRate = Number(b.dataset.rate || 1);
      audio.playbackRate = playbackRate;
      document.querySelectorAll(".speed-btn").forEach(function (x) {
        x.classList.toggle("is-active", x === b);
      });
    });
  });

  playBtn.addEventListener("click", playCurrent);
  dictForm.addEventListener("submit", handleCheck);
  hintBtn.addEventListener("click", showHint);
  revealBtn.addEventListener("click", function () { markSolved(deck[idx], true); });
  nextBtn.addEventListener("click", advance);
  startBtn.addEventListener("click", startGame);
  playAgainBtn.addEventListener("click", startGame);
  muteBtn.addEventListener("click", function () {
    try { localStorage.setItem(MUTE_KEY, isMuted() ? "0" : "1"); } catch (e) {}
    paintMute();
  });
  themeBtn.addEventListener("click", function () {
    applyTheme(document.documentElement.getAttribute("data-theme") !== "dark");
  });
  window.addEventListener("pagehide", stopAudio);

  applyTheme(document.documentElement.getAttribute("data-theme") === "dark");
  paintMute();
})();
