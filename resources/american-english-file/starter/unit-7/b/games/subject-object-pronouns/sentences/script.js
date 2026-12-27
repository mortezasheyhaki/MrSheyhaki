/**
 * Subject vs Object Pronouns — Sentences · AEF Starter Unit 7B (Fixed & Upgraded)
 * - Fixed wrong-answer sfxCorrect() bug
 * - Removed DOMTokenList monkey-patch; uses LASfx cleanly with mute support
 * - Keeps all 16 recorded MP3 files intact
 */
(function () {
  "use strict";

  var GAME_ID = "starter-7b-sentences";
  var GAME_NAME = "Subject vs Object · Sentences (7B)";
  var MUTE_KEY = "laFinishMuted";
  var THEME_KEY = "mrsheyhaki-theme";

  var ITEMS = [
    { prompt: "I love Scarlett.", target: ["I", "love", "her."], nounAudio: "../audio/s1-noun.mp3", pronounAudio: "../audio/s1-pronoun.mp3" },
    { prompt: "I don't like dogs.", target: ["I", "don't", "like", "them."], nounAudio: "../audio/s2-noun.mp3", pronounAudio: "../audio/s2-pronoun.mp3" },
    { prompt: "I like your house.", target: ["I", "like", "it."], nounAudio: "../audio/s3-noun.mp3", pronounAudio: "../audio/s3-pronoun.mp3" },
    { prompt: "Wait for Daniel.", target: ["Wait", "for", "him."], nounAudio: "../audio/s4-noun.mp3", pronounAudio: "../audio/s4-pronoun.mp3" },
    { prompt: "Read the book.", target: ["Read", "it."], nounAudio: "../audio/s5-noun.mp3", pronounAudio: "../audio/s5-pronoun.mp3" },
    { prompt: "I love cats.", target: ["I", "love", "them."], nounAudio: "../audio/s6-noun.mp3", pronounAudio: "../audio/s6-pronoun.mp3" },
    { prompt: "Speak to your mother.", target: ["Speak", "to", "her."], nounAudio: "../audio/s7-noun.mp3", pronounAudio: "../audio/s7-pronoun.mp3" },
    { prompt: "I don't like your brother.", target: ["I", "don't", "like", "him."], nounAudio: "../audio/s8-noun.mp3", pronounAudio: "../audio/s8-pronoun.mp3" }
  ];

  var $ = function (id) { return document.getElementById(id); };
  var promptText = $("promptText");
  var answerLine = $("answerLine");
  var wordBank = $("wordBank");
  var feedback = $("feedback");
  var checkBtn = $("checkBtn");
  var playBtn = $("playPromptBtn");
  var muteBtn = $("muteBtn");
  var themeBtn = $("themeBtn");

  function syncViewport() {
    var apply = function () {
      var h = window.visualViewport ? window.visualViewport.height : window.innerHeight;
      document.documentElement.style.setProperty("--vvh", Math.round(h) + "px");
    };
    apply();
    window.addEventListener("resize", apply);
    if (window.visualViewport) window.visualViewport.addEventListener("resize", apply);
  }
  syncViewport();

  function isMuted() { try { return localStorage.getItem(MUTE_KEY) === "1"; } catch (e) { return false; } }
  function sfx(name) { if (!isMuted()) try { if (window.LASfx && LASfx[name]) LASfx[name](); } catch (e) {} }

  function paintPrefs() {
    var m = isMuted();
    muteBtn.textContent = m ? "🔇" : "🔊";
    muteBtn.classList.toggle("is-off", m);
    var d = document.documentElement.getAttribute("data-theme") === "dark";
    themeBtn.textContent = d ? "☀️" : "🌙";
  }
  paintPrefs();
  muteBtn.addEventListener("click", function () { try { localStorage.setItem(MUTE_KEY, isMuted() ? "0" : "1"); } catch (e) {} paintPrefs(); });
  themeBtn.addEventListener("click", function () {
    var d = document.documentElement.getAttribute("data-theme") !== "dark";
    document.documentElement.setAttribute("data-theme", d ? "dark" : "light");
    try { localStorage.setItem(THEME_KEY, d ? "dark" : "light"); } catch (e) {}
    paintPrefs();
  });

  var order = [];
  var index = 0;
  var built = [];
  var bankOrder = [];
  var score = 0;
  var correctCount = 0;
  var attempts = 0;
  var locked = false;
  var currentAudio = null;

  function shuffle(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function show(screen) {
    $("startScreen").hidden = screen !== "start";
    $("gameScreen").hidden = screen !== "game";
    $("endScreen").hidden = screen !== "end";
  }

  function setFb(msg, type) {
    feedback.textContent = msg || "";
    feedback.className = "feedback" + (type ? " " + type : "");
  }

  function stopAudio() {
    if (currentAudio) {
      try { currentAudio.pause(); currentAudio.currentTime = 0; } catch (e) {}
      currentAudio = null;
    }
    playBtn.classList.remove("playing");
    playBtn.textContent = "▶";
  }

  function playSrc(src, isPrompt) {
    stopAudio();
    var a = new Audio(src);
    currentAudio = a;
    if (isPrompt) {
      playBtn.classList.add("playing");
      playBtn.textContent = "■";
    }
    a.play().catch(function () {
      if (isPrompt) { playBtn.classList.remove("playing"); playBtn.textContent = "▶"; }
    });
    a.onended = function () {
      if (isPrompt) { playBtn.classList.remove("playing"); playBtn.textContent = "▶"; }
      if (currentAudio === a) currentAudio = null;
    };
  }

  function current() { return ITEMS[order[index]]; }

  function renderItem() {
    locked = false;
    built = [];
    var item = current();
    promptText.textContent = item.prompt;
    bankOrder = shuffle(item.target.map(function (w, i) { return { word: w, origIndex: i }; }));

    $("itemText").textContent = (index + 1) + " / " + ITEMS.length;
    $("scoreText").textContent = String(score);
    $("correctText").textContent = String(correctCount);
    setFb("Tap words in order.");
    checkBtn.disabled = true;
    renderBank();
    renderAnswer();
    stopAudio();
  }

  function renderAnswer() {
    answerLine.innerHTML = "";
    built.forEach(function (token, i) {
      var chip = document.createElement("button");
      chip.type = "button";
      chip.className = "built-chip";
      chip.textContent = token.word;
      chip.addEventListener("click", function () {
        if (locked) return;
        sfx("tap");
        built.splice(i, 1);
        renderAnswer();
        renderBank();
        checkBtn.disabled = built.length === 0;
      });
      answerLine.appendChild(chip);
    });
  }

  function renderBank() {
    wordBank.innerHTML = "";
    var used = {};
    built.forEach(function (t) { used[t.origIndex] = true; });
    bankOrder.forEach(function (token) {
      var chip = document.createElement("button");
      chip.type = "button";
      chip.className = "word-chip" + (used[token.origIndex] ? " used" : "");
      chip.textContent = token.word;
      chip.disabled = !!used[token.origIndex];
      chip.addEventListener("click", function () {
        if (locked || used[token.origIndex]) return;
        sfx("tap");
        built.push(token);
        renderAnswer();
        renderBank();
        checkBtn.disabled = false;
        if (built.length === current().target.length) checkAnswer();
      });
      wordBank.appendChild(chip);
    });
  }

  function normalizeWord(w) {
    return String(w || "").toLowerCase().replace(/[.,!?]/g, "").trim();
  }

  function checkAnswer() {
    if (locked) return;
    locked = true;
    attempts += 1;
    var item = current();
    var ok = built.length === item.target.length;
    if (ok) {
      for (var i = 0; i < item.target.length; i++) {
        if (normalizeWord(built[i].word) !== normalizeWord(item.target[i])) {
          ok = false;
          break;
        }
      }
    }

    if (ok) {
      correctCount += 1;
      score += 10;
      sfx("correct");
      $("scoreText").textContent = String(score);
      $("correctText").textContent = String(correctCount);
      setFb("Perfect! " + item.target.join(" "), "ok");
      playSrc(item.pronounAudio, false);
      setTimeout(function () {
        if (index < ITEMS.length - 1) { index += 1; renderItem(); }
        else finish();
      }, 1450);
    } else {
      sfx("wrong");
      setFb("Not quite — try again.", "bad");
      setTimeout(function () {
        locked = false;
        built = [];
        renderAnswer();
        renderBank();
        checkBtn.disabled = true;
      }, 650);
    }
  }

  function finish() {
    stopAudio();
    var acc = attempts ? Math.round((correctCount / attempts) * 100) : 100;
    var stars = acc >= 90 ? 3 : acc >= 70 ? 2 : acc >= 40 ? 1 : 0;
    var timeMs = 0;
    try { if (window.LAFinish && LAFinish.stopTimer) timeMs = LAFinish.stopTimer() || 0; } catch (e) {}
    sfx("win");

    var handled = false;
    try {
      if (window.LAFinish && LAFinish.show) {
        LAFinish.show({
          gameId: GAME_ID,
          gameName: GAME_NAME,
          unit: "AEF Starter · Unit 7B",
          score: correctCount,
          total: Math.max(attempts, ITEMS.length),
          accuracy: acc,
          stars: stars,
          timeMs: timeMs,
          onAgain: startGame,
          onModes: function () { stopAudio(); show("start"); },
          backHref: "../",
          nextHref: "../../object-pronouns-chips/",
          nextLabel: "Next: Object Pronouns",
          sound: !isMuted()
        });
        handled = true;
      }
    } catch (e) {
      console.error("[u7b-sentences] LAFinish error:", e);
    }

    if (!handled) {
      try {
        if (window.LAStars && LAStars.recordPlay) LAStars.recordPlay(GAME_ID);
        if (window.LAStars && LAStars.save) LAStars.save(GAME_ID, stars, score);
      } catch (e) {}

      $("finalScore").textContent = String(score);
      $("finalAccuracy").textContent = acc + "%";
      $("endSummary").textContent = "You finished all " + ITEMS.length + " sentences.";
      $("endTitle").textContent = acc >= 80 ? "Excellent!" : "Well done!";

      document.querySelectorAll("#endScreen .star").forEach(function (s, i) {
        s.classList.toggle("is-filled", i < stars);
        s.textContent = i < stars ? "★" : "☆";
      });
      show("end");
    }
  }

  function startGame() {
    order = shuffle(ITEMS.map(function (_, i) { return i; }));
    index = 0; score = 0; correctCount = 0; attempts = 0;
    show("game");
    renderItem();
    try { if (window.LAFinish && LAFinish.startTimer) LAFinish.startTimer(); } catch (e) {}
  }

  playBtn.addEventListener("click", function () {
    if (locked) return;
    playSrc(current().nounAudio, true);
  });

  checkBtn.addEventListener("click", checkAnswer);
  $("clearBtn").addEventListener("click", function () {
    if (locked) return;
    sfx("tap");
    built = [];
    renderAnswer();
    renderBank();
    checkBtn.disabled = true;
    setFb("Tap words in order.");
  });

  $("startBtn").addEventListener("click", startGame);

  $("playAgainBtn").addEventListener("click", startGame);
  show("start");
})();
