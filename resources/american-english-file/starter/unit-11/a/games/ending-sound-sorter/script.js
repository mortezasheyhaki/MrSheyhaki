/**
 * Ending Sound Sorter · AEF Starter Unit 11A
 * 3-way swipe game: LEFT = /t/, UP = /ɪd/, RIGHT = /d/
 * All 51 regular past verbs from the Unit 11A table.
 */
(function () {
  "use strict";

  var GAME_ID = "starter-11a-ending-sound-sorter";
  var GAME_NAME = "Ending Sound Sorter";
  var MUTE_KEY = "laFinishMuted";
  var THEME_KEY = "mrsheyhaki-theme";

  var host = location.hostname.toLowerCase();
  var savedApi = "";
  try { savedApi = (localStorage.getItem("laAdminApiBase") || "").replace(/\/+$/, ""); } catch (e) {}
  var API = /^(www\.)?mrsheyhaki\.ir$|\.github\.io$/.test(host) ? (savedApi || "https://mrsheyhaki-multiplayer.onrender.com") : "";

  var SOUND_LABEL = { t: "/t/", id: "/ɪd/", d: "/d/" };

  var VERBS = [
    // /ɪd/ (9) — after /t/ or /d/ sound
    { past: "decided", ipa: "/dɪˈsaɪdəd/", s: "id", tip: "ends in /d/ sound → extra syllable /ɪd/" },
    { past: "hated",   ipa: "/ˈheɪtəd/",   s: "id", tip: "ends in /t/ sound → extra syllable /ɪd/" },
    { past: "invited", ipa: "/ɪnˈvaɪtəd/", s: "id", tip: "ends in /t/ sound → extra syllable /ɪd/" },
    { past: "needed",  ipa: "/ˈnidəd/",    s: "id", tip: "ends in /d/ sound → extra syllable /ɪd/" },
    { past: "painted", ipa: "/ˈpeɪntəd/",  s: "id", tip: "ends in /t/ sound → extra syllable /ɪd/" },
    { past: "rented",  ipa: "/ˈrɛntəd/",   s: "id", tip: "ends in /t/ sound → extra syllable /ɪd/" },
    { past: "started", ipa: "/ˈstɑrtəd/",  s: "id", tip: "ends in /t/ sound → extra syllable /ɪd/" },
    { past: "waited",  ipa: "/ˈweɪtəd/",   s: "id", tip: "ends in /t/ sound → extra syllable /ɪd/" },
    { past: "wanted",  ipa: "/ˈwɑntəd/",   s: "id", tip: "ends in /t/ sound → extra syllable /ɪd/" },
    // /t/ (19) — after voiceless sounds
    { past: "asked",      ipa: "/æskt/",     s: "t", tip: "voiceless /k/ → /t/" },
    { past: "booked",     ipa: "/bʊkt/",     s: "t", tip: "voiceless /k/ → /t/" },
    { past: "checked in", ipa: "/tʃɛkt ɪn/", s: "t", tip: "voiceless /k/ → /t/" },
    { past: "cooked",     ipa: "/kʊkt/",     s: "t", tip: "voiceless /k/ → /t/" },
    { past: "finished",   ipa: "/ˈfɪnɪʃt/",  s: "t", tip: "voiceless /ʃ/ → /t/" },
    { past: "helped",     ipa: "/hɛlpt/",    s: "t", tip: "voiceless /p/ → /t/" },
    { past: "liked",      ipa: "/laɪkt/",    s: "t", tip: "voiceless /k/ → /t/" },
    { past: "looked",     ipa: "/lʊkt/",     s: "t", tip: "voiceless /k/ → /t/" },
    { past: "missed",     ipa: "/mɪst/",     s: "t", tip: "voiceless /s/ → /t/" },
    { past: "packed",     ipa: "/pækt/",     s: "t", tip: "voiceless /k/ → /t/" },
    { past: "parked",     ipa: "/pɑrkt/",    s: "t", tip: "voiceless /k/ → /t/" },
    { past: "passed",     ipa: "/pæst/",     s: "t", tip: "voiceless /s/ → /t/" },
    { past: "relaxed",    ipa: "/rɪˈlækst/", s: "t", tip: "voiceless /s/ → /t/" },
    { past: "stopped",    ipa: "/stɑpt/",    s: "t", tip: "voiceless /p/ → /t/" },
    { past: "talked",     ipa: "/tɔkt/",     s: "t", tip: "voiceless /k/ → /t/" },
    { past: "walked",     ipa: "/wɔkt/",     s: "t", tip: "voiceless /k/ → /t/" },
    { past: "washed",     ipa: "/wɑʃt/",     s: "t", tip: "voiceless /ʃ/ → /t/" },
    { past: "watched",    ipa: "/wɑtʃt/",    s: "t", tip: "voiceless /tʃ/ → /t/" },
    { past: "worked",     ipa: "/wərkt/",    s: "t", tip: "voiceless /k/ → /t/" },
    // /d/ (23) — after voiced sounds
    { past: "answered", ipa: "/ˈænsərd/",  s: "d", tip: "voiced /r/ → /d/" },
    { past: "arrived",  ipa: "/əˈraɪvd/",  s: "d", tip: "voiced /v/ → /d/" },
    { past: "called",   ipa: "/kɔld/",     s: "d", tip: "voiced /l/ → /d/" },
    { past: "carried",  ipa: "/ˈkærid/",   s: "d", tip: "vowel sound → /d/" },
    { past: "changed",  ipa: "/tʃeɪndʒd/", s: "d", tip: "voiced /dʒ/ → /d/" },
    { past: "cleaned",  ipa: "/klind/",    s: "d", tip: "voiced /n/ → /d/" },
    { past: "closed",   ipa: "/kloʊzd/",   s: "d", tip: "voiced /z/ → /d/" },
    { past: "cried",    ipa: "/kraɪd/",    s: "d", tip: "vowel sound → /d/" },
    { past: "learned",  ipa: "/lərnd/",    s: "d", tip: "voiced /n/ → /d/" },
    { past: "listened", ipa: "/ˈlɪsnd/",   s: "d", tip: "voiced /n/ → /d/" },
    { past: "lived",    ipa: "/lɪvd/",     s: "d", tip: "voiced /v/ → /d/" },
    { past: "loved",    ipa: "/lʌvd/",     s: "d", tip: "voiced /v/ → /d/" },
    { past: "moved",    ipa: "/muvd/",     s: "d", tip: "voiced /v/ → /d/" },
    { past: "offered",  ipa: "/ˈɔfərd/",   s: "d", tip: "voiced /r/ → /d/" },
    { past: "opened",   ipa: "/ˈoʊpənd/",  s: "d", tip: "voiced /n/ → /d/" },
    { past: "played",   ipa: "/pleɪd/",    s: "d", tip: "vowel sound → /d/" },
    { past: "rained",   ipa: "/reɪnd/",    s: "d", tip: "voiced /n/ → /d/" },
    { past: "snowed",   ipa: "/snoʊd/",    s: "d", tip: "vowel sound → /d/" },
    { past: "stayed",   ipa: "/steɪd/",    s: "d", tip: "vowel sound → /d/" },
    { past: "studied",  ipa: "/ˈstʌdid/",  s: "d", tip: "vowel sound → /d/" },
    { past: "traveled", ipa: "/ˈtrævld/",  s: "d", tip: "voiced /l/ → /d/" },
    { past: "turned",   ipa: "/tərnd/",    s: "d", tip: "voiced /n/ → /d/" },
    { past: "used",     ipa: "/yuzd/",     s: "d", tip: "voiced /z/ → /d/" }
  ];

  var $ = function (id) { return document.getElementById(id); };
  var startScreen = $("startScreen"), gameScreen = $("gameScreen"), endScreen = $("endScreen");
  var muteBtn = $("muteBtn"), themeBtn = $("themeBtn"), startBtn = $("startBtn"), playAgainBtn = $("playAgainBtn");
  var progressFill = $("progressFill"), roundText = $("roundText"), scoreText = $("scoreText"), streakText = $("streakText");
  var swipeCard = $("swipeCard"), swipeStamp = $("swipeStamp"), cardVerb = $("cardVerb"), cardIpa = $("cardIpa"), listenBtn = $("listenBtn");
  var btnLeft = $("btnLeft"), btnUp = $("btnUp"), btnRight = $("btnRight");
  var feedback = $("feedback");

  var targetCount = 12, deck = [], index = 0, score = 0, streak = 0, bestStreak = 0, firstTryOk = 0;
  var wrongOnCard = false, mistakes = [], locked = false;
  var ttsAudio = new Audio(), ttsCache = {};

  function syncViewport() {
    var h = window.visualViewport ? window.visualViewport.height : window.innerHeight;
    document.documentElement.style.setProperty("--ess-vvh", Math.round(h) + "px");
  }
  syncViewport();
  window.addEventListener("resize", syncViewport);
  if (window.visualViewport) window.visualViewport.addEventListener("resize", syncViewport);

  function shuffle(a) {
    var arr = a.slice();
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = arr[i]; arr[i] = arr[j]; arr[j] = tmp;
    }
    return arr;
  }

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

  function setHot(dir) {
    btnLeft.classList.toggle("is-hot", dir === "t");
    btnUp.classList.toggle("is-hot", dir === "id");
    btnRight.classList.toggle("is-hot", dir === "d");
    swipeCard.classList.remove("is-preview-t", "is-preview-id", "is-preview-d");
    if (dir) {
      swipeCard.classList.add("is-preview-" + dir);
      swipeStamp.textContent = SOUND_LABEL[dir];
    }
  }

  function updateHud() {
    roundText.textContent = Math.min(index + 1, deck.length) + " / " + deck.length;
    scoreText.textContent = score + " pts";
    streakText.textContent = "×" + streak;
    progressFill.style.width = ((index / deck.length) * 100) + "%";
  }

  function renderCard() {
    var item = deck[index];
    locked = false;
    wrongOnCard = false;
    swipeCard.style.transform = "";
    swipeCard.className = "swipe-card is-pop";
    cardVerb.textContent = item.past;
    cardIpa.textContent = item.ipa;
    setHot(null);
    updateHud();
    setTimeout(function () { swipeCard.classList.remove("is-pop"); }, 280);
  }

  function commitChoice(choice) {
    if (locked || gameScreen.hidden) return;
    var item = deck[index];
    if (choice === item.s) {
      locked = true;
      if (!wrongOnCard) firstTryOk += 1;
      streak += 1;
      if (streak > bestStreak) bestStreak = streak;
      score += wrongOnCard ? 50 : 100 + streak * 10;
      sfx("correct");
      feedback.textContent = "Yes! " + item.past + " → " + SOUND_LABEL[item.s] + " (" + item.tip + ")";
      feedback.className = "feedback ok";
      setHot(choice);

      var flyClass = choice === "t" ? "is-fly-left" : choice === "id" ? "is-fly-up" : "is-fly-right";
      swipeCard.classList.add(flyClass);
      progressFill.style.width = (((index + 1) / deck.length) * 100) + "%";
      scoreText.textContent = score + " pts";
      streakText.textContent = "×" + streak;

      setTimeout(function () {
        if (index + 1 >= deck.length) finish();
        else { index += 1; renderCard(); }
      }, 270);
    } else {
      wrongOnCard = true;
      streak = 0;
      mistakes.push({ prompt: item.past + " " + item.ipa, answer: SOUND_LABEL[item.s], picked: SOUND_LABEL[choice] });
      sfx("wrong");
      feedback.textContent = "Not " + SOUND_LABEL[choice] + " — try again (" + item.tip + ")";
      feedback.className = "feedback bad";
      setHot(null);
      swipeCard.style.transform = "";
      swipeCard.classList.remove("is-wrong-shake");
      void swipeCard.offsetWidth;
      swipeCard.classList.add("is-wrong-shake", "is-returning");
      updateHud();
    }
  }

  function speakVerb() {
    var item = deck[index];
    if (!item) return;
    var word = item.past;
    if (ttsCache[word]) {
      ttsAudio.src = ttsCache[word];
      ttsAudio.play().catch(function () {});
      return;
    }
    fetch(API + "/api/unit11a/tts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: word, voice: "Kore" })
    })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        if (d && d.ok && d.audio) {
          var src = "data:" + (d.mime || "audio/wav") + ";base64," + d.audio;
          ttsCache[word] = src;
          ttsAudio.src = src;
          ttsAudio.play().catch(function () {});
        }
      })
      .catch(function () {});
  }

  // Pointer drag physics (mouse + touch)
  var dragging = false, sx = 0, sy = 0;
  swipeCard.addEventListener("pointerdown", function (e) {
    if (locked || e.target === listenBtn) return;
    dragging = true;
    sx = e.clientX; sy = e.clientY;
    swipeCard.classList.remove("is-returning", "is-wrong-shake");
    try { swipeCard.setPointerCapture(e.pointerId); } catch (err) {}
  });
  swipeCard.addEventListener("pointermove", function (e) {
    if (!dragging || locked) return;
    var dx = e.clientX - sx, dy = e.clientY - sy;
    var rot = Math.max(-18, Math.min(18, dx * 0.08));
    swipeCard.style.transform = "translate(" + dx + "px, " + dy + "px) rotate(" + rot + "deg)";
    if (dy < -44 && Math.abs(dy) > Math.abs(dx)) setHot("id");
    else if (dx < -44) setHot("t");
    else if (dx > 44) setHot("d");
    else setHot(null);
  });
  function endDrag(e) {
    if (!dragging) return;
    dragging = false;
    var dx = e.clientX - sx, dy = e.clientY - sy;
    if (dy < -65 && Math.abs(dy) > Math.abs(dx)) commitChoice("id");
    else if (dx < -70) commitChoice("t");
    else if (dx > 70) commitChoice("d");
    else {
      setHot(null);
      swipeCard.classList.add("is-returning");
      swipeCard.style.transform = "";
    }
  }
  swipeCard.addEventListener("pointerup", endDrag);
  swipeCard.addEventListener("pointercancel", endDrag);

  function finish() {
    var total = deck.length;
    var accuracy = total ? Math.round((firstTryOk / total) * 100) : 0;
    var timeMs = 0;
    try { if (window.LAFinish && LAFinish.stopTimer) timeMs = LAFinish.stopTimer() || 0; } catch (e) {}
    sfx("win");

    $("finalScore").textContent = String(score);
    $("finalAccuracy").textContent = accuracy + "%";
    $("finalStreak").textContent = String(bestStreak);
    $("endTitle").textContent = accuracy >= 90 ? "Sharp ear!" : accuracy >= 70 ? "Great sorting!" : "Good practice!";
    $("endSummary").textContent = "You got " + firstTryOk + " of " + total + " ending sounds right on the first swipe.";

    var stars = accuracy >= 90 ? 3 : accuracy >= 70 ? 2 : accuracy >= 40 ? 1 : 0;
    endScreen.querySelectorAll(".end-stars .star").forEach(function (el) {
      var n = Number(el.getAttribute("data-n") || 0);
      el.classList.toggle("is-filled", n <= stars);
      el.textContent = n <= stars ? "★" : "☆";
    });

    if (window.LAFinish && LAFinish.show) {
      show("none");
      LAFinish.show({
        gameId: GAME_ID, gameName: GAME_NAME, category: "Pronunciation", unit: "AEF Starter · Unit 11A",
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
    // Balance sounds cleanly across selected count
    deck = shuffle(VERBS).slice(0, Math.min(targetCount, VERBS.length));
    index = 0; score = 0; streak = 0; bestStreak = 0; firstTryOk = 0; mistakes = [];
    feedback.textContent = "Swipe left (/t/), up (/ɪd/), or right (/d/)";
    feedback.className = "feedback";
    try { if (window.LAFinish && LAFinish.startTimer) LAFinish.startTimer(); } catch (e) {}
    show("game");
    renderCard();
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

  btnLeft.addEventListener("click", function () { commitChoice("t"); });
  btnUp.addEventListener("click", function () { commitChoice("id"); });
  btnRight.addEventListener("click", function () { commitChoice("d"); });
  listenBtn.addEventListener("click", function (e) { e.stopPropagation(); speakVerb(); });
  startBtn.addEventListener("click", startGame);
  playAgainBtn.addEventListener("click", startGame);
  muteBtn.addEventListener("click", function () {
    try { localStorage.setItem(MUTE_KEY, isMuted() ? "0" : "1"); } catch (e) {}
    paintMute();
  });
  themeBtn.addEventListener("click", function () {
    applyTheme(document.documentElement.getAttribute("data-theme") !== "dark");
  });

  document.addEventListener("keydown", function (e) {
    if (!startScreen.hidden && e.key === "Enter") { e.preventDefault(); startGame(); return; }
    if (!gameScreen.hidden && !locked) {
      if (e.key === "ArrowLeft") { e.preventDefault(); commitChoice("t"); }
      else if (e.key === "ArrowUp") { e.preventDefault(); commitChoice("id"); }
      else if (e.key === "ArrowRight") { e.preventDefault(); commitChoice("d"); }
    }
  });

  applyTheme(document.documentElement.getAttribute("data-theme") === "dark");
  paintMute();
})();
