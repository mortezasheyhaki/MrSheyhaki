/**
 * Subject vs Object Pronouns — Words · AEF Starter Unit 7B (Upgraded)
 * - Removed DOMTokenList monkey-patch; uses LASfx cleanly with mute support
 * - Keeps all existing recorded MP3 audio files
 * - Fixed theme/viewport sync and clear pair feedback
 */
(function () {
  "use strict";

  var GAME_ID = "starter-7b-words";
  var GAME_NAME = "Subject vs Object · Words (7B)";
  var MUTE_KEY = "laFinishMuted";
  var THEME_KEY = "mrsheyhaki-theme";

  var PRONOUN_PAIRS = [
    { id: "i", left: "I", right: "me", subjectAudio: "../audio/i.mp3", objectAudio: "../audio/me.mp3" },
    { id: "you", left: "you", right: "you", subjectAudio: "../audio/you.mp3", objectAudio: "../audio/you.mp3" },
    { id: "he", left: "he", right: "him", subjectAudio: "../audio/he.mp3", objectAudio: "../audio/him.mp3" },
    { id: "she", left: "she", right: "her", subjectAudio: "../audio/she.mp3", objectAudio: "../audio/her.mp3" },
    { id: "it", left: "it", right: "it", subjectAudio: "../audio/it.mp3", objectAudio: "../audio/it.mp3" },
    { id: "we", left: "we", right: "us", subjectAudio: "../audio/we.mp3", objectAudio: "../audio/us.mp3" },
    { id: "they", left: "they", right: "them", subjectAudio: "../audio/they.mp3", objectAudio: "../audio/them.mp3" }
  ];

  var NOUN_PAIRS = [
    { id: "scarlett", left: "Scarlett", right: "her" },
    { id: "dogs", left: "dogs", right: "them" },
    { id: "house", left: "your house", right: "it" },
    { id: "daniel", left: "Daniel", right: "him" },
    { id: "book", left: "the book", right: "it" },
    { id: "cats", left: "cats", right: "them" },
    { id: "mother", left: "your mother", right: "her" },
    { id: "brother", left: "your brother", right: "him" }
  ];

  var MODE_LABELS = ["Subject → Object", "Audio → Object", "Noun → Object"];
  var AUDIO_PILL_HTML =
    '<span class="audio-pill" aria-hidden="true">' +
    '<svg class="audio-speaker" viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M3 9v6h4l5 5V4L7 9H3z"/></svg>' +
    '<span class="audio-bars"><i></i><i></i><i></i><i></i></span>' +
    "</span>";

  var $ = function (id) { return document.getElementById(id); };
  var pairsGrid = $("pairsGrid");
  var feedback = $("feedback");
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

  var mode = 0;
  var pairs = [];
  var score = 0;
  var correctPairs = 0;
  var attempts = 0;
  var selectedLeft = null;
  var selectedRight = null;
  var matched = {};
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
    document.querySelectorAll(".pair-btn.is-playing").forEach(function (b) { b.classList.remove("is-playing"); });
  }

  function playSrc(src, btn) {
    stopAudio();
    var a = new Audio(src);
    currentAudio = a;
    if (btn) btn.classList.add("is-playing");
    a.play().catch(function () { if (btn) btn.classList.remove("is-playing"); });
    a.onended = function () {
      if (btn) btn.classList.remove("is-playing");
      if (currentAudio === a) currentAudio = null;
    };
  }

  function renderBoard() {
    pairs = mode === 2 ? NOUN_PAIRS.slice() : PRONOUN_PAIRS.slice();
    matched = {};
    selectedLeft = null;
    selectedRight = null;
    locked = false;
    correctPairs = 0;
    attempts = 0;
    score = 0;

    $("promptText").textContent = MODE_LABELS[mode];
    $("scoreText").textContent = "0";
    $("triesText").textContent = "0";
    $("matchedText").textContent = "0 / " + pairs.length;
    setFb("Tap one on each side to match.");

    pairsGrid.className = "pairs-grid pairs-n";
    pairsGrid.style.setProperty("--pair-rows", String(pairs.length));

    var leftOrder = shuffle(pairs);
    var rightOrder = shuffle(pairs);

    pairsGrid.innerHTML = "";
    for (var i = 0; i < pairs.length; i++) {
      var lp = leftOrder[i];
      var rp = rightOrder[i];
      pairsGrid.appendChild(makeBtn({
        id: lp.id, side: "left", label: lp.left, pair: lp,
        audio: mode === 1 ? lp.objectAudio : lp.subjectAudio,
        isAudio: mode === 1
      }));
      pairsGrid.appendChild(makeBtn({
        id: rp.id, side: "right", label: rp.right, pair: rp,
        audio: null, isAudio: false
      }));
    }
  }

  function makeBtn(item) {
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "pair-btn";
    btn.dataset.id = item.id;
    btn.dataset.side = item.side;

    if (item.isAudio) {
      btn.innerHTML = AUDIO_PILL_HTML;
      btn.setAttribute("aria-label", "Play pronoun audio");
    } else {
      btn.textContent = item.label;
    }

    btn.addEventListener("click", function () { onTap(item, btn); });
    return btn;
  }

  function onTap(item, btn) {
    if (locked || matched[item.id + "-" + item.side]) return;
    sfx("tap");

    if (mode === 1 && item.side === "left" && item.audio) {
      playSrc(item.audio, btn);
    }

    if (item.side === "left") {
      if (selectedLeft && selectedLeft.btn !== btn) selectedLeft.btn.classList.remove("selected");
      selectedLeft = { item: item, btn: btn };
      btn.classList.add("selected");
    } else {
      if (selectedRight && selectedRight.btn !== btn) selectedRight.btn.classList.remove("selected");
      selectedRight = { item: item, btn: btn };
      btn.classList.add("selected");
    }

    if (selectedLeft && selectedRight) checkMatch();
  }

  function checkMatch() {
    locked = true;
    attempts += 1;
    $("triesText").textContent = String(attempts);
    var lItem = selectedLeft.item;
    var rItem = selectedRight.item;
    var lBtn = selectedLeft.btn;
    var rBtn = selectedRight.btn;

    // Allow matching noun pairs that share the same object pronoun (e.g., cats/dogs → them)
    var exactId = lItem.id === rItem.id;
    var samePronoun = mode === 2 && lItem.pair && rItem.pair && lItem.pair.right === rItem.pair.right;

    if (exactId || samePronoun) {
      correctPairs += 1;
      score += 10;
      matched[lItem.id + "-left"] = true;
      matched[rItem.id + "-right"] = true;
      lBtn.classList.remove("selected");
      rBtn.classList.remove("selected");
      lBtn.classList.add("matched");
      rBtn.classList.add("matched");
      lBtn.disabled = true;
      rBtn.disabled = true;
      sfx("correct");
      setFb("Match: " + lItem.pair.left + " → " + rItem.pair.right, "ok");
      $("scoreText").textContent = String(score);
      $("matchedText").textContent = correctPairs + " / " + pairs.length;
      selectedLeft = null;
      selectedRight = null;
      locked = false;

      if (correctPairs >= pairs.length) setTimeout(finish, 480);
    } else {
      lBtn.classList.add("wrong");
      rBtn.classList.add("wrong");
      sfx("wrong");
      setFb("Not a match — try again.", "bad");
      setTimeout(function () {
        lBtn.classList.remove("selected", "wrong");
        rBtn.classList.remove("selected", "wrong");
        selectedLeft = null;
        selectedRight = null;
        locked = false;
      }, 420);
    }
  }

  function finish() {
    stopAudio();
    var acc = attempts ? Math.round((correctPairs / attempts) * 100) : 100;
    var stars = acc >= 90 ? 3 : acc >= 70 ? 2 : acc >= 40 ? 1 : 0;
    var timeMs = 0;
    try { if (window.LAFinish && LAFinish.stopTimer) timeMs = LAFinish.stopTimer() || 0; } catch (e) {}
    sfx("win");

    var handled = false;
    try {
      if (window.LAFinish && LAFinish.show) {
        LAFinish.show({
          gameId: GAME_ID,
          gameName: GAME_NAME + " (" + MODE_LABELS[mode] + ")",
          unit: "AEF Starter · Unit 7B",
          score: correctPairs,
          total: Math.max(attempts, correctPairs),
          accuracy: acc,
          stars: stars,
          timeMs: timeMs,
          onAgain: function () {
            renderBoard();
            show("game");
            try { if (window.LAFinish && LAFinish.startTimer) LAFinish.startTimer(); } catch (e) {}
          },
          onModes: function () { stopAudio(); show("start"); },
          backHref: "../",
          nextHref: "../sentences/",
          nextLabel: "Next: Sentences",
          sound: !isMuted()
        });
        handled = true;
      }
    } catch (e) {
      console.error("[u7b-words] LAFinish error:", e);
    }

    if (!handled) {
      try {
        if (window.LAStars && LAStars.recordPlay) LAStars.recordPlay(GAME_ID);
        if (window.LAStars && LAStars.save) LAStars.save(GAME_ID, stars, score);
      } catch (e) {}

      $("finalScore").textContent = String(score);
      $("finalAccuracy").textContent = acc + "%";
      $("finalPairs").textContent = String(correctPairs);
      $("endSummary").textContent = MODE_LABELS[mode] + " — all " + correctPairs + " pairs matched!";
      $("endTitle").textContent = acc >= 80 ? "Excellent!" : "Well done!";

      document.querySelectorAll("#endScreen .star").forEach(function (s, i) {
        s.classList.toggle("is-filled", i < stars);
        s.textContent = i < stars ? "★" : "☆";
      });
      show("end");
    }
  }

  document.querySelectorAll(".mode-tab").forEach(function (tab) {
    tab.addEventListener("click", function () {
      mode = Number(tab.dataset.mode) || 0;
      document.querySelectorAll(".mode-tab").forEach(function (t) {
        t.classList.toggle("active", t === tab);
        t.setAttribute("aria-selected", t === tab ? "true" : "false");
      });
    });
  });

  $("startBtn").addEventListener("click", function () {
    renderBoard();
    show("game");
    try { if (window.LAFinish && LAFinish.startTimer) LAFinish.startTimer(); } catch (e) {}
  });
  $("playAgainBtn").addEventListener("click", function () {
    renderBoard();
    show("game");
    try { if (window.LAFinish && LAFinish.startTimer) LAFinish.startTimer(); } catch (e) {}
  });
  $("backToModes").addEventListener("click", function () { stopAudio(); show("start"); });

  show("start");
})();
