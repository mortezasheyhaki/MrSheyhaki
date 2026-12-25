/**
 * Yesterday's Timeline · AEF Starter Unit 11A
 * 4 relatable adult mini-stories, 6 chronological regular past verbs each.
 */
(function () {
  "use strict";

  var GAME_ID = "starter-11a-yesterdays-timeline";
  var GAME_NAME = "Yesterday's Timeline";
  var MUTE_KEY = "laFinishMuted";
  var THEME_KEY = "mrsheyhaki-theme";

  var host = location.hostname.toLowerCase();
  var savedApi = "";
  try { savedApi = (localStorage.getItem("laAdminApiBase") || "").replace(/\/+$/, ""); } catch (e) {}
  var API = /^(www\.)?mrsheyhaki\.ir$|\.github\.io$/.test(host) ? (savedApi || "https://mrsheyhaki-multiplayer.onrender.com") : "";

  var STORIES = [
    {
      title: "A Weekend Trip",
      icon: "✈️",
      beats: [
        { time: "Thu 8 PM", base: "book", ans: "booked", distractors: ["boked", "bookked"], before: "First, I ", after: " a quiet hotel near the train station.", tip: "Add -ed directly: book → booked." },
        { time: "Fri 5 PM", base: "pack", ans: "packed", distractors: ["paked", "packked"], before: "After work, I ", after: " my weekend bag in ten minutes.", tip: "Add -ed directly: pack → packed." },
        { time: "Sat 10 AM", base: "arrive", ans: "arrived", distractors: ["arriveed", "arived"], before: "We ", after: " at the hotel just before noon.", tip: "Ends in -e, so add only -d: arrive → arrived." },
        { time: "Sat 12 PM", base: "check in", ans: "checked in", distractors: ["check in-ed", "checkeded in"], before: "At the front desk, we ", after: " and got our keys.", tip: "Two-word verb: add -ed to the first word (checked in)." },
        { time: "Sat 3 PM", base: "walk", ans: "walked", distractors: ["wallked", "walkd"], before: "In the afternoon, we ", after: " through the old town.", tip: "Add -ed directly: walk → walked." },
        { time: "Sat 8 PM", base: "relax", ans: "relaxed", distractors: ["relaxxed", "relaxd"], before: "Later, we ", after: " at a small cafe by the river.", tip: "Never double -x: relax → relaxed." }
      ]
    },
    {
      title: "A Busy Monday",
      icon: "💼",
      beats: [
        { time: "08:30 AM", base: "start", ans: "started", distractors: ["startted", "startd"], before: "I ", after: " work early with a strong coffee.", tip: "Add -ed: start → started (/ɪd/ sound)." },
        { time: "08:45 AM", base: "open", ans: "opened", distractors: ["openned", "opend"], before: "I ", after: " my laptop and read the schedule.", tip: "Stress is on the first syllable: open → opened." },
        { time: "10:00 AM", base: "answer", ans: "answered", distractors: ["answerred", "answred"], before: "Before lunch, I ", after: " twelve client emails.", tip: "Do not double r: answer → answered." },
        { time: "11:30 AM", base: "call", ans: "called", distractors: ["caled", "calld"], before: "Then I ", after: " my manager to confirm the meeting.", tip: "Keep both l's and add -ed: call → called." },
        { time: "02:15 PM", base: "talk", ans: "talked", distractors: ["talkd", "tallked"], before: "Our team ", after: " about the new project plan.", tip: "Add -ed directly: talk → talked." },
        { time: "06:00 PM", base: "finish", ans: "finished", distractors: ["finishd", "finishhed"], before: "Finally, I ", after: " my report and went home.", tip: "Add -ed directly: finish → finished." }
      ]
    },
    {
      title: "Moving Apartments",
      icon: "📦",
      beats: [
        { time: "Last month", base: "decide", ans: "decided", distractors: ["decideed", "decid"], before: "Last month, we ", after: " to move closer to downtown.", tip: "Ends in -e, add -d: decide → decided." },
        { time: "Two wks ago", base: "rent", ans: "rented", distractors: ["rentted", "rentd"], before: "We found a sunny flat and ", after: " it right away.", tip: "Add -ed directly: rent → rented (/ɪd/)." },
        { time: "Sat 9 AM", base: "carry", ans: "carried", distractors: ["carryed", "caried"], before: "On Saturday, we ", after: " heavy boxes up the stairs.", tip: "Consonant + y → -ied: carry → carried." },
        { time: "Sat 1 PM", base: "move", ans: "moved", distractors: ["moveed", "movd"], before: "Friends helped while we ", after: " the sofa inside.", tip: "Ends in -e, add -d: move → moved." },
        { time: "Sun 10 AM", base: "clean", ans: "cleaned", distractors: ["cleanned", "cleand"], before: "On Sunday, I ", after: " the kitchen and windows.", tip: "Add -ed directly: clean → cleaned." },
        { time: "Sun 4 PM", base: "paint", ans: "painted", distractors: ["paintted", "paintd"], before: "We ", after: " the living room a warm white.", tip: "Add -ed directly: paint → painted (/ɪd/)." }
      ]
    },
    {
      title: "A Rainy Evening",
      icon: "🌧️",
      beats: [
        { time: "05:30 PM", base: "rain", ans: "rained", distractors: ["rainned", "raind"], before: "It ", after: " heavily when I left the office.", tip: "Two vowels before n → just -ed: rain → rained." },
        { time: "06:15 PM", base: "stay", ans: "stayed", distractors: ["staied", "stayyed"], before: "So I ", after: " home instead of going out.", tip: "Vowel + y → keep y and add -ed: stay → stayed." },
        { time: "07:00 PM", base: "cook", ans: "cooked", distractors: ["cookked", "coked"], before: "I ", after: " fresh pasta with garlic and herbs.", tip: "Add -ed directly: cook → cooked." },
        { time: "08:00 PM", base: "wash", ans: "washed", distractors: ["washd", "washhed"], before: "After dinner, I ", after: " the dishes right away.", tip: "Add -ed directly: wash → washed." },
        { time: "08:30 PM", base: "watch", ans: "watched", distractors: ["watchd", "watchhed"], before: "Then I ", after: " a classic mystery film on TV.", tip: "Add -ed directly: watch → watched." },
        { time: "10:15 PM", base: "listen", ans: "listened", distractors: ["listenned", "listend"], before: "Before bed, I ", after: " to jazz music and fell asleep.", tip: "First-syllable stress: listen → listened." }
      ]
    }
  ];

  var $ = function (id) { return document.getElementById(id); };
  var startScreen = $("startScreen"), gameScreen = $("gameScreen"), endScreen = $("endScreen");
  var muteBtn = $("muteBtn"), themeBtn = $("themeBtn"), startBtn = $("startBtn"), playAgainBtn = $("playAgainBtn");
  var allStoriesCheck = $("allStoriesCheck");
  var storyPill = $("storyPill"), progressFill = $("progressFill"), stepText = $("stepText"), scoreText = $("scoreText");
  var timelineFeed = $("timelineFeed"), timelineEmpty = $("timelineEmpty");
  var timeBadge = $("timeBadge"), baseVerb = $("baseVerb"), beatSentence = $("beatSentence"), chipsRow = $("chipsRow");
  var feedback = $("feedback"), nextStoryBtn = $("nextStoryBtn"), hearStoryBtn = $("hearStoryBtn");

  var selectedStory = 0, playQueue = [], qPos = 0, bPos = 0;
  var totalBeats = 0, doneBeats = 0, firstTryOk = 0, score = 0, streak = 0, bestStreak = 0;
  var wrongOnBeat = false, locked = false, mistakes = [];
  var storyAudio = new Audio(), storyAudioUrl = "";

  function syncViewport() {
    var h = window.visualViewport ? window.visualViewport.height : window.innerHeight;
    document.documentElement.style.setProperty("--yt-vvh", Math.round(h) + "px");
  }
  syncViewport();
  window.addEventListener("resize", syncViewport);
  if (window.visualViewport) window.visualViewport.addEventListener("resize", syncViewport);

  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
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

  function stopStoryAudio() {
    try { storyAudio.pause(); storyAudio.currentTime = 0; } catch (e) {}
    hearStoryBtn.textContent = "🔊 Hear story";
  }

  function updateHud() {
    var story = STORIES[playQueue[qPos]];
    storyPill.textContent = story.icon + " " + story.title;
    stepText.textContent = Math.min(doneBeats + 1, totalBeats) + " / " + totalBeats;
    scoreText.textContent = score + " pts";
    progressFill.style.width = ((doneBeats / totalBeats) * 100) + "%";
  }

  function clearFeed() {
    timelineFeed.innerHTML = "";
    var empty = document.createElement("div");
    empty.className = "timeline-empty";
    empty.id = "timelineEmpty";
    empty.textContent = "Your story unfolds here as you fill each beat.";
    timelineFeed.appendChild(empty);
  }

  function appendBeatToFeed(beat) {
    var empty = timelineFeed.querySelector(".timeline-empty");
    if (empty) empty.remove();
    var row = document.createElement("div");
    row.className = "beat-row";
    var time = document.createElement("div");
    time.className = "beat-time";
    time.textContent = beat.time;
    var text = document.createElement("div");
    text.className = "beat-text";
    var mark = document.createElement("mark");
    mark.textContent = beat.ans;
    text.appendChild(document.createTextNode(beat.before));
    text.appendChild(mark);
    text.appendChild(document.createTextNode(beat.after));
    row.appendChild(time);
    row.appendChild(text);
    timelineFeed.appendChild(row);
    timelineFeed.scrollTop = timelineFeed.scrollHeight;
  }

  function renderBeat() {
    var story = STORIES[playQueue[qPos]];
    var beat = story.beats[bPos];
    locked = false;
    wrongOnBeat = false;
    nextStoryBtn.hidden = true;
    hearStoryBtn.hidden = true;
    stopStoryAudio();

    timeBadge.textContent = beat.time;
    baseVerb.textContent = beat.base;

    beatSentence.innerHTML = "";
    beatSentence.appendChild(document.createTextNode(beat.before));
    var slot = document.createElement("span");
    slot.className = "blank-slot";
    slot.id = "blankSlot";
    slot.textContent = "______";
    beatSentence.appendChild(slot);
    beatSentence.appendChild(document.createTextNode(beat.after));

    chipsRow.innerHTML = "";
    shuffle([beat.ans].concat(beat.distractors)).forEach(function (opt) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "chip-btn";
      btn.textContent = opt;
      btn.addEventListener("click", function () { choose(btn, opt, beat); });
      chipsRow.appendChild(btn);
    });

    feedback.textContent = "Pick the correct past form";
    feedback.className = "feedback";
    updateHud();
  }

  function choose(btn, opt, beat) {
    if (locked) return;
    if (opt === beat.ans) {
      locked = true;
      btn.classList.add("is-correct");
      chipsRow.querySelectorAll("button").forEach(function (b) { b.disabled = true; });
      var slot = $("blankSlot");
      if (slot) { slot.textContent = beat.ans; slot.classList.add("is-filled"); }

      if (!wrongOnBeat) firstTryOk += 1;
      streak += 1;
      if (streak > bestStreak) bestStreak = streak;
      score += wrongOnBeat ? 50 : 100 + streak * 10;
      doneBeats += 1;
      sfx("correct");
      feedback.textContent = "Correct! " + beat.tip;
      feedback.className = "feedback ok";
      appendBeatToFeed(beat);
      progressFill.style.width = ((doneBeats / totalBeats) * 100) + "%";
      scoreText.textContent = score + " pts";

      var story = STORIES[playQueue[qPos]];
      if (bPos + 1 < story.beats.length) {
        setTimeout(function () { bPos += 1; renderBeat(); }, 760);
      } else {
        // Story completed — let player hear it or continue/finish
        storyAudioUrl = "";
        hearStoryBtn.hidden = false;
        nextStoryBtn.hidden = false;
        nextStoryBtn.textContent = qPos + 1 < playQueue.length ? "Next story →" : "See results →";
      }
    } else {
      wrongOnBeat = true;
      streak = 0;
      btn.classList.add("is-wrong");
      btn.disabled = true;
      mistakes.push({ prompt: beat.base + " (" + beat.time + ")", answer: beat.ans, picked: opt });
      sfx("wrong");
      feedback.textContent = "Not quite — " + beat.tip;
      feedback.className = "feedback bad";
    }
  }

  function hearCurrentStory() {
    if (!storyAudio.paused) { stopStoryAudio(); return; }
    var story = STORIES[playQueue[qPos]];
    var fullText = story.beats.map(function (b) { return b.before + b.ans + b.after; }).join(" ");
    if (storyAudioUrl) {
      storyAudio.src = storyAudioUrl;
      hearStoryBtn.textContent = "⏹ Stop";
      storyAudio.play().catch(function () { stopStoryAudio(); });
      return;
    }
    hearStoryBtn.textContent = "Loading…";
    fetch(API + "/api/unit11a/tts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: fullText, voice: "Kore" })
    })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        if (d && d.ok && d.audio) {
          storyAudioUrl = "data:" + (d.mime || "audio/wav") + ";base64," + d.audio;
          storyAudio.src = storyAudioUrl;
          hearStoryBtn.textContent = "⏹ Stop";
          storyAudio.play().catch(function () { stopStoryAudio(); });
        } else {
          hearStoryBtn.textContent = "🔊 Hear story";
        }
      })
      .catch(function () { hearStoryBtn.textContent = "🔊 Hear story"; });
  }
  storyAudio.addEventListener("ended", function () { hearStoryBtn.textContent = "🔊 Hear story"; });

  function finish() {
    stopStoryAudio();
    var accuracy = totalBeats ? Math.round((firstTryOk / totalBeats) * 100) : 0;
    var timeMs = 0;
    try { if (window.LAFinish && LAFinish.stopTimer) timeMs = LAFinish.stopTimer() || 0; } catch (e) {}
    sfx("win");

    $("finalFirst").textContent = firstTryOk + "/" + totalBeats;
    $("finalAccuracy").textContent = accuracy + "%";
    $("finalStreak").textContent = String(bestStreak);
    $("endTitle").textContent = accuracy >= 90 ? "Great storyteller!" : accuracy >= 70 ? "Nice timeline!" : "Good practice!";
    $("endSummary").textContent = "You completed " + totalBeats + " timeline verbs (" + firstTryOk + " right on the first try).";

    var stars = accuracy >= 90 ? 3 : accuracy >= 70 ? 2 : accuracy >= 40 ? 1 : 0;
    endScreen.querySelectorAll(".end-stars .star").forEach(function (el) {
      var n = Number(el.getAttribute("data-n") || 0);
      el.classList.toggle("is-filled", n <= stars);
      el.textContent = n <= stars ? "★" : "☆";
    });

    if (window.LAFinish && LAFinish.show) {
      show("none");
      LAFinish.show({
        gameId: GAME_ID, gameName: GAME_NAME, category: "Grammar", unit: "AEF Starter · Unit 11A",
        score: firstTryOk, total: totalBeats, accuracy: accuracy, timeMs: timeMs, mistakes: mistakes,
        onAgain: startGame, backHref: "../", sound: !isMuted()
      });
    } else {
      try { if (window.LAStars) { LAStars.recordPlay(GAME_ID); LAStars.saveFromAccuracy(GAME_ID, accuracy); LAStars.apply(endScreen); } } catch (e) {}
      show("end");
    }
  }

  function startGame() {
    sfx("click");
    stopStoryAudio();
    playQueue = allStoriesCheck.checked ? [0, 1, 2, 3] : [selectedStory];
    qPos = 0; bPos = 0; doneBeats = 0; firstTryOk = 0; score = 0; streak = 0; bestStreak = 0; mistakes = [];
    totalBeats = playQueue.reduce(function (sum, idx) { return sum + STORIES[idx].beats.length; }, 0);
    clearFeed();
    try { if (window.LAFinish && LAFinish.startTimer) LAFinish.startTimer(); } catch (e) {}
    show("game");
    renderBeat();
  }

  document.querySelectorAll(".story-card").forEach(function (card) {
    card.addEventListener("click", function () {
      sfx("click");
      selectedStory = Number(card.dataset.story || 0);
      allStoriesCheck.checked = false;
      document.querySelectorAll(".story-card").forEach(function (c) {
        c.classList.toggle("is-active", c === card);
        c.setAttribute("aria-checked", c === card ? "true" : "false");
      });
    });
  });

  nextStoryBtn.addEventListener("click", function () {
    sfx("click");
    if (qPos + 1 < playQueue.length) {
      qPos += 1;
      bPos = 0;
      clearFeed();
      renderBeat();
    } else {
      finish();
    }
  });
  hearStoryBtn.addEventListener("click", hearCurrentStory);
  startBtn.addEventListener("click", startGame);
  playAgainBtn.addEventListener("click", startGame);
  muteBtn.addEventListener("click", function () {
    try { localStorage.setItem(MUTE_KEY, isMuted() ? "0" : "1"); } catch (e) {}
    paintMute();
  });
  themeBtn.addEventListener("click", function () {
    applyTheme(document.documentElement.getAttribute("data-theme") !== "dark");
  });

  applyTheme(document.documentElement.getAttribute("data-theme") === "dark");
  paintMute();
})();
