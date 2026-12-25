/**
 * Free-Time Verbs · AEF Starter Unit 7A
 * Show one sentence at a time with verb chip buttons (walk changed to hike).
 * Word bank: go, go out, hike, meet, play (×4), relax, stay, swim, travel.
 */
(function () {
  "use strict";

  var GAME_ID = "starter-7a-free-time-verbs";
  var GAME_NAME = "Free-Time Verbs";
  var MUTE_KEY = "laFinishMuted";
  var THEME_KEY = "mrsheyhaki-theme";

  var VERBS = [
    { word: "go", max: 1 },
    { word: "go out", max: 1 },
    { word: "hike", max: 1 },
    { word: "meet", max: 1 },
    { word: "play", max: 4 },
    { word: "relax", max: 1 },
    { word: "stay", max: 1 },
    { word: "swim", max: 1 },
    { word: "travel", max: 1 }
  ];

  var ITEMS = [
    {
      num: 1,
      answer: "hike",
      before: "We usually ",
      after: " in the mountains on Sundays. Our dog comes, too!",
      hint: "An outdoor activity in the mountains."
    },
    {
      num: 2,
      answer: "meet",
      before: "I usually ",
      after: " my friends on Friday evening and we have a pizza.",
      hint: "Use this verb with friends."
    },
    {
      num: 3,
      answer: "play",
      before: "Do you ",
      after: " the piano? Yes, but I'm not very good.",
      hint: "Use this verb with musical instruments."
    },
    {
      num: 4,
      answer: "go out",
      before: "We always ",
      after: " on Saturday night.",
      hint: "Two words: leave home for fun at night."
    },
    {
      num: 5,
      answer: "play",
      speakerA: { before: "Does your son ", after: " computer games?" },
      speakerB: "Yes, every evening.",
      hint: "Use this verb with games."
    },
    {
      num: 6,
      answer: "play",
      before: "I ",
      after: " a lot of sports in my free time.",
      hint: "Use this verb with sports."
    },
    {
      num: 7,
      answer: "go",
      before: "I sometimes ",
      after: " to the movies, but I usually watch movies on my laptop at home.",
      hint: "Use this verb before 'to the movies'."
    },
    {
      num: 8,
      answer: "play",
      speakerA: { before: "Does Marie ", after: " tennis?" },
      speakerB: "Yes, she's very good!",
      hint: "Use this verb with ball sports like tennis."
    },
    {
      num: 9,
      answer: "swim",
      before: "I ",
      after: " in the ocean in the summer. It's very good exercise.",
      hint: "You do this in water or the ocean."
    },
    {
      num: 10,
      answer: "relax",
      speakerA: { before: "How do you ", after: " in the evenings?" },
      speakerB: "I read or listen to music.",
      hint: "To rest and feel calm after a busy day."
    },
    {
      num: 11,
      answer: "travel",
      before: "I ",
      after: " a lot for my job. I go to the US and the UK for meetings.",
      hint: "To go to different cities or countries."
    },
    {
      num: 12,
      answer: "stay",
      before: "Do you usually ",
      after: " in a hotel when you go on vacation?",
      hint: "Use this verb before 'in a hotel'."
    }
  ];

  var $ = function (id) { return document.getElementById(id); };

  var startScreen = $("startScreen");
  var gameScreen = $("gameScreen");
  var endScreen = $("endScreen");
  var startBtn = $("startBtn");
  var playAgainBtn = $("playAgainBtn");
  var muteBtn = $("muteBtn");
  var themeBtn = $("themeBtn");
  var progressFill = $("progressFill");
  var roundText = $("roundText");
  var scoreText = $("scoreText");
  var streakText = $("streakText");
  var sentenceCard = $("sentenceCard");
  var itemNum = $("itemNum");
  var sentenceBody = $("sentenceBody");
  var burstLayer = $("burstLayer");
  var speakBtn = $("speakBtn");
  var feedback = $("feedback");
  var verbBank = $("verbBank");
  var hintBtn = $("hintBtn");
  var revealBtn = $("revealBtn");
  var nextBtn = $("nextBtn");

  var mode = "order";
  var deck = [];
  var index = 0;
  var remaining = {};
  var score = 0;
  var streak = 0;
  var bestStreak = 0;
  var firstTryCorrect = 0;
  var wrongOnRound = 0;
  var roundMistakeLogged = false;
  var mistakes = [];
  var locked = false;
  var transitioning = false;
  var autoAdvanceTimer = null;

  function isMuted() {
    try { return localStorage.getItem(MUTE_KEY) === "1"; } catch (e) { return false; }
  }

  function sfx(name) {
    if (isMuted()) return;
    try {
      if (window.LASfx && typeof window.LASfx[name] === "function") {
        window.LASfx[name]();
      }
    } catch (e) {}
  }

  function paintMute() {
    if (!muteBtn) return;
    var m = isMuted();
    muteBtn.textContent = m ? "🔇" : "🔊";
    muteBtn.setAttribute("aria-label", m ? "Unmute sound effects" : "Mute sound effects");
  }

  function toggleMute() {
    try { localStorage.setItem(MUTE_KEY, isMuted() ? "0" : "1"); } catch (e) {}
    paintMute();
    if (!isMuted()) sfx("click");
  }

  function applyTheme(dark) {
    document.documentElement.setAttribute("data-theme", dark ? "dark" : "light");
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", dark ? "#0c111d" : "#f4f6fb");
    if (themeBtn) {
      themeBtn.textContent = dark ? "☀️" : "🌙";
      themeBtn.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
    }
    try { localStorage.setItem(THEME_KEY, dark ? "dark" : "light"); } catch (e) {}
  }

  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i];
      a[i] = a[j];
      a[j] = t;
    }
    return a;
  }

  function show(screen) {
    startScreen.hidden = screen !== "start";
    gameScreen.hidden = screen !== "game";
    endScreen.hidden = screen !== "end";
  }

  function resetRemaining() {
    remaining = {};
    VERBS.forEach(function (v) { remaining[v.word] = v.max; });
  }

  function fullSentenceText(item, filledWord) {
    var w = filledWord || "blank";
    if (item.speakerA) {
      return item.speakerA.before + w + item.speakerA.after + " " + item.speakerB;
    }
    return item.before + w + item.after;
  }

  function promptSummary(item) {
    if (item.speakerA) {
      return item.speakerA.before + "___" + item.speakerA.after;
    }
    return item.before + "___" + item.after;
  }

  function stopSpeech() {
    try {
      if (window.speechSynthesis) window.speechSynthesis.cancel();
    } catch (e) {}
    if (speakBtn) speakBtn.classList.remove("is-speaking");
  }

  function speakCurrent() {
    if (!window.speechSynthesis) return;
    var item = deck[index];
    if (!item) return;
    stopSpeech();
    var text = locked ? fullSentenceText(item, item.answer) : fullSentenceText(item, "...");
    try {
      var u = new SpeechSynthesisUtterance(text);
      u.lang = "en-US";
      u.rate = 0.92;
      u.onstart = function () { if (speakBtn) speakBtn.classList.add("is-speaking"); };
      u.onend = function () { if (speakBtn) speakBtn.classList.remove("is-speaking"); };
      u.onerror = function () { if (speakBtn) speakBtn.classList.remove("is-speaking"); };
      window.speechSynthesis.speak(u);
    } catch (e) {}
  }

  function setFeedback(msg, type) {
    feedback.textContent = msg || "";
    feedback.className = "feedback" + (type ? " " + type : "");
  }

  function fireBurst() {
    if (!burstLayer) return;
    burstLayer.innerHTML = "";
    var colors = ["#10b981", "#f59e0b", "#ea580c", "#38bdf8", "#a855f7"];
    var count = 14;
    for (var i = 0; i < count; i++) {
      var dot = document.createElement("span");
      dot.className = "spark";
      var angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.25;
      var dist = 58 + Math.random() * 68;
      dot.style.setProperty("--dx", Math.round(Math.cos(angle) * dist) + "px");
      dot.style.setProperty("--dy", Math.round(Math.sin(angle) * dist) + "px");
      dot.style.background = colors[i % colors.length];
      dot.style.animationDelay = (Math.random() * 0.05) + "s";
      burstLayer.appendChild(dot);
    }
    setTimeout(function () {
      if (burstLayer) burstLayer.innerHTML = "";
    }, 750);
  }

  function updateStats(bumpStreak) {
    var total = deck.length || ITEMS.length;
    roundText.textContent = Math.min(index + 1, total) + " / " + total;
    scoreText.textContent = score + " pts";
    streakText.textContent = "×" + streak;
    if (bumpStreak) {
      streakText.classList.remove("is-bump");
      void streakText.offsetWidth;
      streakText.classList.add("is-bump");
    }
    if (progressFill) {
      var doneCount = locked ? index + 1 : index;
      progressFill.style.width = ((doneCount / total) * 100) + "%";
    }
  }

  function renderSentence(item, slotText, slotState) {
    itemNum.textContent = "Sentence " + item.num;
    sentenceBody.innerHTML = "";

    function makeSlot() {
      var span = document.createElement("span");
      span.className = "blank-slot" + (slotState ? " " + slotState : "");
      span.textContent = slotText || "_____";
      return span;
    }

    if (item.speakerA) {
      var rowA = document.createElement("div");
      rowA.className = "dialogue-line";
      var spA = document.createElement("span");
      spA.className = "speaker";
      spA.textContent = "A";
      rowA.appendChild(spA);
      rowA.appendChild(document.createTextNode(item.speakerA.before));
      rowA.appendChild(makeSlot());
      rowA.appendChild(document.createTextNode(item.speakerA.after));

      var rowB = document.createElement("div");
      rowB.className = "dialogue-line is-reply";
      var spB = document.createElement("span");
      spB.className = "speaker speaker-b";
      spB.textContent = "B";
      rowB.appendChild(spB);
      rowB.appendChild(document.createTextNode(item.speakerB));

      sentenceBody.appendChild(rowA);
      sentenceBody.appendChild(rowB);
    } else {
      var line = document.createElement("div");
      line.className = "dialogue-line";
      line.appendChild(document.createTextNode(item.before));
      line.appendChild(makeSlot());
      line.appendChild(document.createTextNode(item.after));
      sentenceBody.appendChild(line);
    }
  }

  function renderBank(hintWord) {
    verbBank.innerHTML = "";
    VERBS.forEach(function (v) {
      var left = remaining[v.word] || 0;
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "verb-chip" + (left <= 0 ? " is-used" : "");
      if (hintWord && v.word === hintWord && left > 0) {
        btn.classList.add("is-hint-pulse");
      }
      btn.dataset.word = v.word;
      btn.disabled = locked || transitioning || left <= 0;

      var label = document.createElement("span");
      label.textContent = v.word;
      btn.appendChild(label);

      if (v.max > 1 && left > 0) {
        var badge = document.createElement("span");
        badge.className = "count-badge";
        badge.textContent = "×" + left;
        btn.appendChild(badge);
      }

      btn.setAttribute(
        "aria-label",
        left > 0
          ? v.word + (v.max > 1 ? " (" + left + " left)" : "")
          : v.word + " (used)"
      );
      btn.addEventListener("click", function () { onPick(v.word, btn); });
      verbBank.appendChild(btn);
    });
  }

  function logMistake(item, picked) {
    if (roundMistakeLogged) return;
    roundMistakeLogged = true;
    mistakes.push({
      prompt: promptSummary(item),
      answer: item.answer,
      picked: picked
    });
  }

  function onPick(word, btn) {
    if (locked || transitioning || (remaining[word] || 0) <= 0) return;
    var item = deck[index];
    var isCorrect = word === item.answer;

    if (isCorrect) {
      locked = true;
      remaining[word] = Math.max(0, (remaining[word] || 0) - 1);
      if (wrongOnRound === 0) firstTryCorrect += 1;
      score += wrongOnRound === 0 ? 100 + streak * 10 : 60;
      streak += 1;
      if (streak > bestStreak) bestStreak = streak;

      sfx("correct");
      sentenceCard.classList.remove("is-wrong");
      sentenceCard.classList.add("is-correct");
      renderSentence(item, word, "is-filled-ok");
      renderBank();
      var chosenChip = verbBank.querySelector('.verb-chip[data-word="' + word + '"]');
      if (chosenChip) chosenChip.classList.add("is-correct-flash");
      fireBurst();

      setFeedback(
        streak >= 3 ? "Great streak ×" + streak + "! \"" + word + "\" is right." : "Correct! \"" + word + "\"",
        "ok"
      );
      hintBtn.hidden = true;
      revealBtn.hidden = true;
      nextBtn.hidden = false;
      nextBtn.textContent = index + 1 >= deck.length ? "See results →" : "Next →";
      updateStats(streak >= 2);

      if (autoAdvanceTimer) clearTimeout(autoAdvanceTimer);
      autoAdvanceTimer = setTimeout(function () {
        if (locked && !gameScreen.hidden) goNext();
      }, 950);
    } else {
      wrongOnRound += 1;
      streak = 0;
      logMistake(item, word);
      sfx("wrong");

      btn.classList.remove("is-wrong-flash");
      void btn.offsetWidth;
      btn.classList.add("is-wrong-flash");

      sentenceCard.classList.remove("is-wrong");
      void sentenceCard.offsetWidth;
      sentenceCard.classList.add("is-wrong");
      renderSentence(item, word, "is-filled-bad");

      setFeedback(wrongOnRound >= 2 ? "Hint: " + item.hint : "Not quite — try another verb.", "bad");
      if (wrongOnRound >= 2) revealBtn.hidden = false;
      updateStats(false);

      setTimeout(function () {
        if (!locked) {
          sentenceCard.classList.remove("is-wrong");
          renderSentence(item, "_____", "");
        }
      }, 650);
    }
  }

  function showHint() {
    if (locked || transitioning) return;
    var item = deck[index];
    sfx("click");
    setFeedback("Hint: " + item.hint, "hint");
    if (wrongOnRound >= 1) {
      renderBank(item.answer);
    }
    wrongOnRound = Math.max(wrongOnRound, 1);
  }

  function revealAnswer() {
    if (locked || transitioning) return;
    if (autoAdvanceTimer) { clearTimeout(autoAdvanceTimer); autoAdvanceTimer = null; }
    var item = deck[index];
    logMistake(item, "(shown)");
    locked = true;
    streak = 0;
    remaining[item.answer] = Math.max(0, (remaining[item.answer] || 0) - 1);

    sfx("pop");
    sentenceCard.classList.remove("is-wrong");
    sentenceCard.classList.add("is-correct");
    renderSentence(item, item.answer, "is-filled-ok");
    renderBank();
    var chosenChip = verbBank.querySelector('.verb-chip[data-word="' + item.answer + '"]');
    if (chosenChip) chosenChip.classList.add("is-correct-flash");

    setFeedback("Answer: \"" + item.answer + "\"", "hint");
    hintBtn.hidden = true;
    revealBtn.hidden = true;
    nextBtn.hidden = false;
    nextBtn.textContent = index + 1 >= deck.length ? "See results →" : "Next →";
    updateStats(false);
  }

  function renderCurrentRound(withSlide) {
    locked = false;
    wrongOnRound = 0;
    roundMistakeLogged = false;
    hintBtn.hidden = false;
    revealBtn.hidden = true;
    nextBtn.hidden = true;
    setFeedback("", "");
    sentenceCard.classList.remove("is-correct", "is-wrong", "slide-out");
    renderSentence(deck[index], "_____", "");
    renderBank();
    updateStats(false);

    if (withSlide) {
      sentenceCard.classList.remove("slide-in");
      void sentenceCard.offsetWidth;
      sentenceCard.classList.add("slide-in");
      setTimeout(function () {
        sentenceCard.classList.remove("slide-in");
      }, 360);
    }
  }

  function goNext() {
    if (transitioning) return;
    if (autoAdvanceTimer) { clearTimeout(autoAdvanceTimer); autoAdvanceTimer = null; }
    stopSpeech();

    if (index + 1 >= deck.length) {
      finish();
      return;
    }

    transitioning = true;
    sentenceCard.classList.add("slide-out");
    setTimeout(function () {
      index += 1;
      transitioning = false;
      renderCurrentRound(true);
    }, 230);
  }

  function finish() {
    var total = deck.length;
    var accuracy = total ? Math.round((firstTryCorrect / total) * 100) : 0;
    var timeMs = 0;
    try {
      if (window.LAFinish && typeof window.LAFinish.stopTimer === "function") {
        timeMs = window.LAFinish.stopTimer() || 0;
      }
    } catch (e) {}

    sfx("win");

    $("finalScore").textContent = String(score);
    $("finalAccuracy").textContent = accuracy + "%";
    $("finalStreak").textContent = String(bestStreak);
    $("endTitle").textContent =
      accuracy === 100 ? "Perfect!" : accuracy >= 75 ? "Great job!" : "Good practice!";
    $("endSummary").textContent =
      "You got " + firstTryCorrect + " of " + total + " right on your first try.";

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
        gameName: GAME_NAME,
        category: "Vocabulary",
        unit: "AEF Starter · Unit 7A",
        score: firstTryCorrect,
        total: total,
        accuracy: accuracy,
        timeMs: timeMs,
        mistakes: mistakes,
        onAgain: startGame,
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

  function startGame() {
    if (autoAdvanceTimer) { clearTimeout(autoAdvanceTimer); autoAdvanceTimer = null; }
    stopSpeech();
    sfx("click");
    resetRemaining();
    deck = mode === "shuffle" ? shuffle(ITEMS) : ITEMS.slice();
    index = 0;
    score = 0;
    streak = 0;
    bestStreak = 0;
    firstTryCorrect = 0;
    mistakes = [];
    transitioning = false;

    try {
      if (window.LAFinish && typeof window.LAFinish.startTimer === "function") {
        window.LAFinish.startTimer();
      }
    } catch (e) {}

    show("game");
    renderCurrentRound(true);
  }

  // Mode toggle buttons
  document.querySelectorAll(".mode-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      sfx("click");
      mode = btn.dataset.mode || "order";
      document.querySelectorAll(".mode-btn").forEach(function (b) {
        var on = b === btn;
        b.classList.toggle("is-active", on);
        b.setAttribute("aria-checked", on ? "true" : "false");
      });
    });
  });

  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      sfx("click");
      applyTheme(document.documentElement.getAttribute("data-theme") !== "dark");
    });
  }
  if (muteBtn) muteBtn.addEventListener("click", toggleMute);
  if (speakBtn) {
    if (!window.speechSynthesis) {
      speakBtn.hidden = true;
    } else {
      speakBtn.addEventListener("click", speakCurrent);
    }
  }

  startBtn.addEventListener("click", startGame);
  playAgainBtn.addEventListener("click", startGame);
  hintBtn.addEventListener("click", showHint);
  revealBtn.addEventListener("click", revealAnswer);
  nextBtn.addEventListener("click", goNext);

  document.addEventListener("keydown", function (e) {
    if (!startScreen.hidden && e.key === "Enter") {
      e.preventDefault();
      startGame();
      return;
    }
    if (gameScreen.hidden) return;
    if (e.key === "Enter" && locked && !nextBtn.hidden) {
      e.preventDefault();
      goNext();
      return;
    }
    if (e.key === "r" || e.key === "R") {
      speakCurrent();
      return;
    }
    if (e.key === "h" || e.key === "H") {
      if (!locked) showHint();
      return;
    }
    var n = Number(e.key);
    if (n >= 1 && n <= VERBS.length && !locked && !transitioning) {
      var chip = verbBank.querySelectorAll(".verb-chip")[n - 1];
      if (chip && !chip.disabled) chip.click();
    }
  });

  applyTheme(document.documentElement.getAttribute("data-theme") === "dark");
  paintMute();
})();
