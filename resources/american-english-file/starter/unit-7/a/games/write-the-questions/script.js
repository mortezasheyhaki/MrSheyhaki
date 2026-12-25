/**
 * Write the Questions · AEF Starter Unit 7A
 * 3 conversation parts (Restaurant, On the bus, At the park), 10 writable questions.
 * One part at a time: type the question, press Check, see the reply slide in, then move to the next part.
 */
(function () {
  "use strict";

  var GAME_ID = "starter-7a-write-the-questions";
  var GAME_NAME = "Write the Questions";
  var MUTE_KEY = "laFinishMuted";
  var THEME_KEY = "mrsheyhaki-theme";

  var PARTS = [
    {
      title: "At the Restaurant",
      shortTitle: "Restaurant",
      image: "img/restaurant.jpg",
      audio: "audio/part-1.mp3",
      imageAlt: "A server greeting two women at a cozy restaurant desk",
      intro: [
        {
          side: "left",
          speaker: "Server",
          example: true,
          num: 1,
          prefix: "Good evening. ",
          underlined: "Do you have a reservation",
          suffix: "?",
          promptHint: "have / do / a / reservation / you"
        },
        {
          side: "right",
          speaker: "Woman",
          text: "Yes, we do."
        }
      ],
      questions: [
        {
          num: 2,
          speaker: "Server",
          side: "left",
          prompt: "(your / what's / last name)",
          answer: "What's your last name?",
          accepted: ["what's your last name", "what is your last name"],
          replySpeaker: "Woman",
          replySide: "right",
          reply: "It's Leigh."
        },
        {
          num: 3,
          speaker: "Server",
          side: "left",
          prompt: "(spell / how / it / you / do)",
          answer: "How do you spell it?",
          accepted: ["how do you spell it"],
          replySpeaker: "Woman",
          replySide: "right",
          reply: "L - E - I - G - H"
        }
      ],
      closing: {
        side: "left",
        speaker: "Server",
        text: "Thank you. Your table is by the window. Come with me."
      }
    },
    {
      title: "On the Bus",
      shortTitle: "On the bus",
      image: "img/bus.jpg",
      audio: "audio/part-2.mp3",
      imageAlt: "A smiling woman and man talking on a sunny city bus",
      intro: [],
      questions: [
        {
          num: 4,
          speaker: "Woman",
          side: "left",
          prompt: "(always / take / do / you)",
          tail: "the number 10 bus?",
          answer: "Do you always take",
          fullQuestion: "Do you always take the number 10 bus?",
          accepted: [
            "do you always take",
            "do you always take the number 10 bus"
          ],
          replySpeaker: "Man",
          replySide: "right",
          reply: "Yes, I do."
        },
        {
          num: 5,
          speaker: "Woman",
          side: "left",
          prompt: "(you / where / work / do)",
          answer: "Where do you work?",
          accepted: ["where do you work"],
          replySpeaker: "Man",
          replySide: "right",
          reply: "I work at the university."
        },
        {
          num: 6,
          speaker: "Woman",
          side: "left",
          prompt: "(teacher / you / are / a)",
          answer: "Are you a teacher?",
          accepted: ["are you a teacher"],
          replySpeaker: "Man",
          replySide: "right",
          reply: "Yes, I am."
        },
        {
          num: 7,
          speaker: "Woman",
          side: "left",
          prompt: "(like / your / do / job / you)",
          answer: "Do you like your job?",
          accepted: ["do you like your job"],
          replySpeaker: "Man",
          replySide: "right",
          reply: "Yes, I do. I love it."
        },
        {
          num: 8,
          speaker: "Woman",
          side: "left",
          prompt: "(work / you / what / time / do / finish)",
          answer: "What time do you finish work?",
          accepted: ["what time do you finish work"],
          replySpeaker: "Man",
          replySide: "right",
          reply: "I usually finish at five o'clock."
        }
      ],
      closing: null
    },
    {
      title: "At the Park",
      shortTitle: "At the park",
      image: "img/park.jpg",
      audio: "audio/part-3.mp3",
      imageAlt: "A boy walking his bike and a girl with a skateboard chatting in a sunny park",
      intro: [],
      questions: [
        {
          num: 9,
          speaker: "Boy",
          side: "left",
          prompt: "(do / do / weekend / what / the / you / on)",
          answer: "What do you do on the weekend?",
          accepted: ["what do you do on the weekend"],
          replySpeaker: "Girl",
          replySide: "right",
          reply: "I usually meet my friends."
        },
        {
          num: 10,
          speaker: "Boy",
          side: "left",
          prompt: "(you / do / go / where)",
          answer: "Where do you go?",
          accepted: ["where do you go"],
          replySpeaker: "Girl",
          replySide: "right",
          reply: "To a bar or a club."
        },
        {
          num: 11,
          speaker: "Boy",
          side: "left",
          prompt: "(like / music / what / you / do)",
          answer: "What music do you like?",
          accepted: ["what music do you like"],
          replySpeaker: "Girl",
          replySide: "right",
          reply: "I like hip hop and R&B."
        }
      ],
      closing: null
    }
  ];

  var TOTAL_QUESTIONS = PARTS.reduce(function (sum, p) { return sum + p.questions.length; }, 0);

  var $ = function (id) { return document.getElementById(id); };

  var startScreen = $("startScreen");
  var gameScreen = $("gameScreen");
  var endScreen = $("endScreen");
  var startBtn = $("startBtn");
  var playAgainBtn = $("playAgainBtn");
  var muteBtn = $("muteBtn");
  var themeBtn = $("themeBtn");
  var progressFill = $("progressFill");
  var progText = $("progText");
  var scoreText = $("scoreText");
  var partStepper = $("partStepper");
  var sceneShell = $("sceneShell");
  var sceneImg = $("sceneImg");
  var sceneBadge = $("sceneBadge");
  var sceneTitle = $("sceneTitle");
  var sceneMetaBadge = $("sceneMetaBadge");
  var sceneMetaCount = $("sceneMetaCount");
  var sceneMetaTitle = $("sceneMetaTitle");
  var sceneQDots = $("sceneQDots");
  var dialogueLog = $("dialogueLog");
  var promptBox = $("promptBox");
  var activeSpeaker = $("activeSpeaker");
  var activeNum = $("activeNum");
  var promptWords = $("promptWords");
  var promptTail = $("promptTail");
  var answerForm = $("answerForm");
  var answerInput = $("answerInput");
  var checkBtn = $("checkBtn");
  var feedback = $("feedback");
  var hintBtn = $("hintBtn");
  var revealBtn = $("revealBtn");
  var partDoneBox = $("partDoneBox");
  var partDoneTitle = $("partDoneTitle");
  var partDoneSub = $("partDoneSub");
  var listenPartBtn = $("listenPartBtn");
  var nextPartBtn = $("nextPartBtn");

  var partIdx = 0;
  var qIdx = 0;
  var completedCount = 0;
  var firstTryCorrect = 0;
  var score = 0;
  var wrongOnCurrent = 0;
  var hintLevel = 0;
  var mistakeLogged = false;
  var mistakes = [];
  var transitioning = false;
  var partBusy = false;

  // Keep viewport height synced with mobile keyboard
  function syncViewport() {
    var h = window.visualViewport ? window.visualViewport.height : window.innerHeight;
    document.documentElement.style.setProperty("--wtq-vvh", Math.round(h) + "px");
  }
  syncViewport();
  if (window.visualViewport) {
    window.visualViewport.addEventListener("resize", syncViewport);
    window.visualViewport.addEventListener("scroll", syncViewport);
  }
  window.addEventListener("resize", syncViewport);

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

  function show(screen) {
    startScreen.hidden = screen !== "start";
    gameScreen.hidden = screen !== "game";
    endScreen.hidden = screen !== "end";
  }

  function normalize(str) {
    return String(str || "")
      .replace(/[\u2018\u2019\u02BC`]/g, "'")
      .replace(/[?.!,]/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .toLowerCase();
  }

  var dialogueAudio = new Audio();
  dialogueAudio.preload = "auto";
  var isDialoguePlaying = false;

  function setListenBtnState(playing) {
    isDialoguePlaying = playing;
    if (!listenPartBtn) return;
    listenPartBtn.textContent = playing ? "⏸ Pause" : "🔊 Listen";
    listenPartBtn.setAttribute("aria-label", playing ? "Pause dialogue audio" : "Listen to dialogue");
  }

  function stopAudio() {
    try {
      dialogueAudio.pause();
      dialogueAudio.currentTime = 0;
    } catch (e) {}
    setListenBtnState(false);
  }

  dialogueAudio.addEventListener("ended", function () {
    setListenBtnState(false);
  });
  dialogueAudio.addEventListener("pause", function () {
    setListenBtnState(false);
  });
  dialogueAudio.addEventListener("play", function () {
    setListenBtnState(true);
  });

  function setFeedback(msg, type) {
    feedback.textContent = msg || "";
    feedback.className = "feedback" + (type ? " " + type : "");
  }

  function updateStepper() {
    partStepper.querySelectorAll(".step").forEach(function (el) {
      var p = Number(el.dataset.part);
      el.classList.toggle("is-active", p === partIdx);
      el.classList.toggle("is-done", p < partIdx || (p === partIdx && partDoneBox && !partDoneBox.hidden));
    });
  }

  function updateSceneMeta() {
    var part = PARTS[partIdx];
    if (!part) return;
    if (sceneMetaBadge) sceneMetaBadge.textContent = "Part " + (partIdx + 1) + " of " + PARTS.length;
    if (sceneMetaTitle) sceneMetaTitle.textContent = part.title;
    if (sceneMetaCount) sceneMetaCount.textContent = qIdx + " / " + part.questions.length + " done";
    if (sceneQDots) {
      sceneQDots.innerHTML = "";
      part.questions.forEach(function (q, i) {
        var dot = document.createElement("span");
        dot.className = "q-dot" + (i < qIdx ? " is-done" : i === qIdx ? " is-active" : "");
        dot.textContent = i < qIdx ? "✓" : "Q" + q.num;
        sceneQDots.appendChild(dot);
      });
    }
  }

  function updateProgress() {
    progText.textContent = completedCount + " / " + TOTAL_QUESTIONS;
    scoreText.textContent = score + " pts";
    if (progressFill) {
      progressFill.style.width = ((completedCount / TOTAL_QUESTIONS) * 100) + "%";
    }
    updateStepper();
    updateSceneMeta();
  }

  function scrollLogBottom() {
    requestAnimationFrame(function () {
      dialogueLog.scrollTop = dialogueLog.scrollHeight;
    });
  }

  function appendMsg(opts) {
    var wrap = document.createElement("div");
    wrap.className = "msg " + (opts.side === "right" ? "is-right" : "is-left") + (opts.solved ? " is-solved" : "");

    var meta = document.createElement("div");
    meta.className = "msg-meta";
    var sp = document.createElement("span");
    sp.textContent = opts.speaker;
    meta.appendChild(sp);
    if (opts.example) {
      var ex = document.createElement("span");
      ex.className = "msg-example";
      ex.textContent = "· Example";
      meta.appendChild(ex);
    }

    var bubble = document.createElement("p");
    bubble.className = "msg-bubble";
    if (opts.num) {
      var n = document.createElement("span");
      n.className = "msg-num";
      n.textContent = String(opts.num);
      bubble.appendChild(n);
    }
    if (opts.underlined) {
      if (opts.prefix) bubble.appendChild(document.createTextNode(opts.prefix));
      var ul = document.createElement("span");
      ul.className = "msg-underline";
      ul.textContent = opts.underlined;
      bubble.appendChild(ul);
      if (opts.suffix) bubble.appendChild(document.createTextNode(opts.suffix));
    } else {
      bubble.appendChild(document.createTextNode(opts.text));
    }

    wrap.appendChild(meta);
    wrap.appendChild(bubble);
    dialogueLog.appendChild(wrap);
    scrollLogBottom();
  }

  function renderPart(withSlide) {
    stopAudio();
    var part = PARTS[partIdx];
    qIdx = 0;
    partBusy = false;
    sceneImg.src = part.image;
    sceneImg.alt = part.imageAlt;
    sceneBadge.textContent = "Part " + (partIdx + 1) + " of " + PARTS.length;
    sceneTitle.textContent = part.title;
    dialogueAudio.src = part.audio;
    dialogueAudio.load();

    dialogueLog.innerHTML = "";
    part.intro.forEach(function (line) {
      appendMsg(line);
    });

    partDoneBox.hidden = true;
    promptBox.hidden = false;
    loadActiveQuestion();
    updateProgress();

    if (withSlide) {
      sceneShell.classList.remove("slide-in", "slide-out");
      void sceneShell.offsetWidth;
      sceneShell.classList.add("slide-in");
      setTimeout(function () { sceneShell.classList.remove("slide-in"); }, 400);
    }
  }

  function loadActiveQuestion() {
    var part = PARTS[partIdx];
    var q = part.questions[qIdx];
    wrongOnCurrent = 0;
    hintLevel = 0;
    mistakeLogged = false;
    partBusy = false;

    activeSpeaker.textContent = q.speaker;
    activeNum.textContent = "Question " + q.num;
    promptWords.textContent = q.prompt;

    if (q.tail) {
      promptTail.hidden = false;
      promptTail.textContent = "Ends with: " + q.tail;
    } else {
      promptTail.hidden = true;
      promptTail.textContent = "";
    }

    answerInput.value = "";
    answerInput.disabled = false;
    answerInput.placeholder = q.tail ? "Complete the start of the question…" : "Type the question…";
    checkBtn.disabled = false;
    revealBtn.hidden = true;
    hintBtn.hidden = false;
    promptBox.classList.remove("is-wrong");
    setFeedback("", "");

    // Avoid forcing soft keyboard on mobile initial open
    if (window.innerWidth > 760) {
      setTimeout(function () { try { answerInput.focus(); } catch (e) {} }, 60);
    }
  }

  function logMistake(q, picked) {
    if (mistakeLogged) return;
    mistakeLogged = true;
    mistakes.push({
      prompt: "Q" + q.num + " " + q.prompt,
      answer: q.fullQuestion || q.answer,
      picked: picked || "(empty)"
    });
  }

  function smartWrongMessage(userNorm, q) {
    var targetNorm = normalize(q.accepted[0]);
    var userWords = userNorm.split(" ").filter(Boolean);
    var targetWords = targetNorm.split(" ").filter(Boolean);
    if (!userWords.length) return "Type the question first.";
    if (userWords.length === targetWords.length) {
      var uSorted = userWords.slice().sort().join(" ");
      var tSorted = targetWords.slice().sort().join(" ");
      if (uSorted === tSorted) return "Right words! Check the word order.";
    }
    var missing = targetWords.filter(function (w) { return userWords.indexOf(w) === -1; });
    if (missing.length && missing.length <= 2) {
      return "Check your words — missing or misspelled: \"" + missing[0] + "\".";
    }
    return "Not quite — use all the words in brackets and check word order.";
  }

  function completeCurrentQuestion(q, wasRevealed) {
    partBusy = true;
    answerInput.disabled = true;
    checkBtn.disabled = true;
    hintBtn.hidden = true;
    revealBtn.hidden = true;

    completedCount += 1;
    if (!wasRevealed) {
      if (wrongOnCurrent === 0) firstTryCorrect += 1;
      score += wrongOnCurrent === 0 ? 100 : 65;
    }

    appendMsg({
      side: q.side,
      speaker: q.speaker,
      num: q.num,
      text: q.fullQuestion || q.answer,
      solved: !wasRevealed
    });

    setTimeout(function () {
      appendMsg({
        side: q.replySide,
        speaker: q.replySpeaker,
        text: q.reply
      });

      var part = PARTS[partIdx];
      qIdx += 1;
      if (qIdx < part.questions.length) {
        updateProgress();
        setTimeout(loadActiveQuestion, 300);
      } else {
        if (part.closing) {
          setTimeout(function () {
            appendMsg(part.closing);
            showPartComplete();
          }, 380);
        } else {
          showPartComplete();
        }
      }
    }, 320);
  }

  function showPartComplete() {
    promptBox.hidden = true;
    partDoneBox.hidden = false;
    var isLast = partIdx + 1 >= PARTS.length;
    partDoneTitle.textContent = "Part " + (partIdx + 1) + " complete!";
    partDoneSub.textContent = isLast
      ? "All 3 conversations finished!"
      : "Next up: " + PARTS[partIdx + 1].title + ".";
    nextPartBtn.textContent = isLast ? "See results →" : "Next part →";
    updateProgress();
    sfx("pop");
  }

  function handleCheck(e) {
    e.preventDefault();
    if (partBusy || transitioning) return;

    var part = PARTS[partIdx];
    var q = part.questions[qIdx];
    var raw = answerInput.value;
    var norm = normalize(raw);

    if (!norm) {
      setFeedback("Type the question before checking.", "hint");
      answerInput.focus();
      return;
    }

    var matched = q.accepted.some(function (acc) { return normalize(acc) === norm; });

    if (matched) {
      sfx("correct");
      setFeedback(wrongOnCurrent === 0 ? "Perfect!" : "Correct!", "ok");
      completeCurrentQuestion(q, false);
    } else {
      wrongOnCurrent += 1;
      logMistake(q, raw.trim());
      sfx("wrong");
      promptBox.classList.remove("is-wrong");
      void promptBox.offsetWidth;
      promptBox.classList.add("is-wrong");
      setFeedback(smartWrongMessage(norm, q), "bad");
      if (wrongOnCurrent >= 2) revealBtn.hidden = false;
      try { answerInput.focus(); } catch (err) {}
    }
  }

  function showHint() {
    if (partBusy || transitioning) return;
    var q = PARTS[partIdx].questions[qIdx];
    var words = q.answer.replace(/\?$/, "").split(/\s+/);
    hintLevel = Math.min(words.length - 1, hintLevel + 1);
    sfx("click");
    setFeedback("Starts with: " + words.slice(0, hintLevel).join(" ") + " …", "hint");
    try { answerInput.focus(); } catch (err) {}
  }

  function revealAnswer() {
    if (partBusy || transitioning) return;
    var q = PARTS[partIdx].questions[qIdx];
    logMistake(q, answerInput.value.trim() || "(shown)");
    sfx("pop");
    setFeedback("Answer: " + (q.fullQuestion || q.answer), "hint");
    completeCurrentQuestion(q, true);
  }

  function listenPart() {
    var part = PARTS[partIdx];
    if (!part || !part.audio) return;
    if (isDialoguePlaying) {
      dialogueAudio.pause();
      return;
    }
    if (dialogueAudio.src.indexOf(part.audio) === -1) {
      dialogueAudio.src = part.audio;
    }
    if (dialogueAudio.ended) dialogueAudio.currentTime = 0;
    dialogueAudio.play().catch(function () {
      setListenBtnState(false);
    });
  }

  function goNextPart() {
    if (transitioning) return;
    stopAudio();
    if (partIdx + 1 >= PARTS.length) {
      finish();
      return;
    }
    sfx("click");
    transitioning = true;
    sceneShell.classList.add("slide-out");
    setTimeout(function () {
      partIdx += 1;
      transitioning = false;
      renderPart(true);
    }, 270);
  }

  function finish() {
    var accuracy = TOTAL_QUESTIONS ? Math.round((firstTryCorrect / TOTAL_QUESTIONS) * 100) : 0;
    var timeMs = 0;
    try {
      if (window.LAFinish && typeof window.LAFinish.stopTimer === "function") {
        timeMs = window.LAFinish.stopTimer() || 0;
      }
    } catch (e) {}

    sfx("win");

    $("finalScore").textContent = String(score);
    $("finalAccuracy").textContent = accuracy + "%";
    $("finalFirstTry").textContent = firstTryCorrect + "/" + TOTAL_QUESTIONS;
    $("endTitle").textContent =
      accuracy === 100 ? "Perfect!" : accuracy >= 75 ? "Great job!" : "Good practice!";
    $("endSummary").textContent =
      "You wrote " + firstTryCorrect + " of " + TOTAL_QUESTIONS + " questions right on your first try.";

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
        category: "Grammar",
        unit: "AEF Starter · Unit 7A",
        score: firstTryCorrect,
        total: TOTAL_QUESTIONS,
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
    stopAudio();
    sfx("click");
    partIdx = 0;
    qIdx = 0;
    completedCount = 0;
    firstTryCorrect = 0;
    score = 0;
    mistakes = [];
    transitioning = false;
    partBusy = false;

    try {
      if (window.LAFinish && typeof window.LAFinish.startTimer === "function") {
        window.LAFinish.startTimer();
      }
    } catch (e) {}

    show("game");
    renderPart(true);
  }

  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      sfx("click");
      applyTheme(document.documentElement.getAttribute("data-theme") !== "dark");
    });
  }
  if (muteBtn) muteBtn.addEventListener("click", toggleMute);
  if (listenPartBtn) listenPartBtn.addEventListener("click", listenPart);

  startBtn.addEventListener("click", startGame);
  playAgainBtn.addEventListener("click", startGame);
  answerForm.addEventListener("submit", handleCheck);
  hintBtn.addEventListener("click", showHint);
  revealBtn.addEventListener("click", revealAnswer);
  nextPartBtn.addEventListener("click", goNextPart);

  document.addEventListener("keydown", function (e) {
    if (!startScreen.hidden && e.key === "Enter") {
      e.preventDefault();
      startGame();
    } else if (!gameScreen.hidden && !partDoneBox.hidden && e.key === "Enter") {
      e.preventDefault();
      goNextPart();
    }
  });

  applyTheme(document.documentElement.getAttribute("data-theme") === "dark");
  paintMute();
})();
