// Bob's City Directions — Desktop & Mobile Voice Navigation Game
(function () {
  "use strict";

  var GAME_ID = "starter-pe6-bob-city";
  var MUTE_KEY = "laFinishMuted";
  var THEME_KEY = "mrsheyhaki-theme";

  var canvas = document.getElementById("gameCanvas");
  var ctx = canvas.getContext("2d");
  var gameContainer = document.getElementById("game-container");

  var statusWrap = document.getElementById("statusWrap");
  var statusEl = document.getElementById("status");
  var interimEl = document.getElementById("interimText");
  var micBtn = document.getElementById("mic-btn");
  var micBtnText = document.getElementById("micBtnText");
  var voiceLangSelect = document.getElementById("voiceLang");
  var commandInput = document.getElementById("command-input");
  var submitBtn = document.getElementById("submit-btn");
  var destLabel = document.getElementById("dest-label");
  var hudFacing = document.getElementById("hudFacing");
  var hudMoves = document.getElementById("hudMoves");
  var hudTimer = document.getElementById("hudTimer");
  var hudBestWrap = document.getElementById("hudBestWrap");
  var hudBestTime = document.getElementById("hudBestTime");
  var successOverlay = document.getElementById("success-overlay");
  var successText = document.getElementById("success-text");
  var micSupportTitle = document.getElementById("micSupportTitle");
  var micSupportDesc = document.getElementById("micSupportDesc");
  var startBestRecord = document.getElementById("startBestRecord");
  var soundToggle = document.getElementById("soundToggle");
  var soundToggleText = document.getElementById("soundToggleText");
  var themeToggle = document.getElementById("themeToggle");
  var themeToggleText = document.getElementById("themeToggleText");
  var metaThemeColor = document.getElementById("metaThemeColor");

  var camToggleBtn = document.getElementById("btn-cam-toggle");
  var camToggleLabel = document.getElementById("camToggleLabel");
  var recenterBtn = document.getElementById("btn-recenter");

  var mobileSheetBtn = document.getElementById("btn-mobile-sheet");
  var mobileSheet = document.getElementById("mobileSheet");
  var sheetBackdrop = document.getElementById("sheetBackdrop");
  var sheetCloseBtn = document.getElementById("sheetCloseBtn");
  var sheetChangeBtn = document.getElementById("btn-sheet-change");
  var sheetMenuBtn = document.getElementById("btn-sheet-menu");
  var segLangBtns = document.querySelectorAll(".bc-seg-btn[data-lang]");

  var CELL = 90;
  var COLS = 14;
  var ROWS = 10;
  var WORLD_W = COLS * CELL;
  var WORLD_H = ROWS * CELL;

  // Walkable road grid coordinates
  var roads = new Set([
    "2,2","3,2","4,2","5,2","6,2","7,2","8,2","9,2","10,2","11,2",
    "2,5","3,5","4,5","5,5","6,5","7,5","8,5","9,5","10,5","11,5",
    "2,8","3,8","4,8","5,8","6,8","7,8","8,8","9,8","10,8","11,8",
    "2,1","2,3","2,4","2,6","2,7",
    "7,1","7,3","7,4","7,6","7,7",
    "11,1","11,3","11,4","11,6","11,7",
    "3,1","4,1","5,1","6,1","8,1","9,1","10,1",
    "3,3","4,3","5,3","6,3","8,3","9,3","10,3",
    "3,4","4,4","5,4","6,4","8,4","9,4","10,4",
    "3,6","4,6","5,6","6,6","8,6","9,6","10,6",
    "3,7","4,7","5,7","6,7","8,7","9,7","10,7"
  ]);

  var DEST_ICONS = {
    cross: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
    train: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="3" width="14" height="14" rx="3"/><path d="M5 11h14M9 17l-2 4M15 17l2 4"/><circle cx="9" cy="14" r="1"/><circle cx="15" cy="14" r="1"/></svg>',
    hotel: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 21V5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v16"/><path d="M9 7h2M13 7h2M9 11h2M13 11h2M9 21v-5h6v5"/></svg>',
    parking: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="3" width="16" height="18" rx="3"/><path d="M9 17V7h4a3 3 0 0 1 0 6H9"/></svg>',
    bank: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10h18L12 4 3 10Z"/><path d="M5 10v8M10 10v8M14 10v8M19 10v8M3 20h18"/></svg>',
    gym: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8v8M18 8v8M3 10v4M21 10v4M6 12h12"/></svg>',
    school: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4 3 9l9 5 9-5-9-5Z"/><path d="M6 11v6c0 1.7 2.7 3 6 3s6-1.3 6-3v-6"/></svg>',
    factory: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21V10l6 4V10l6 4V4h4v17H3Z"/></svg>',
    restaurant: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3v7a3 3 0 0 0 6 0V3M9 3v18M17 3v18M17 3c2 2 2 6 0 8"/></svg>',
    theater: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m10 9 5 3-5 3V9Z"/></svg>',
    market: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="19" r="1.5"/><circle cx="17" cy="19" r="1.5"/><path d="M3 4h2l2.4 10.5a1 1 0 0 0 1 .8h9.6a1 1 0 0 0 1-.8L21 8H6"/></svg>',
    book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z"/></svg>'
  };

  var destinations = {
    hospital:    { col: 2, row: 1, name: "Hospital", street: "East Rd · North", icon: "cross" },
    train:       { col: 5, row: 1, name: "Train Station", street: "North Side", icon: "train" },
    hotel:       { col: 10, row: 1, name: "Hotel", street: "North Side", icon: "hotel" },
    parking:     { col: 2, row: 4, name: "Parking Lot", street: "East Rd", icon: "parking" },
    bank:        { col: 4, row: 4, name: "Bank", street: "King St", icon: "bank" },
    gym:         { col: 7, row: 4, name: "Gym", street: "Boston Rd", icon: "gym" },
    school:      { col: 11, row: 3, name: "School", street: "School Rd", icon: "school" },
    factory:     { col: 2, row: 7, name: "Factory", street: "East Rd · South", icon: "factory" },
    restaurant:  { col: 4, row: 7, name: "Italian Restaurant", street: "South Side", icon: "restaurant" },
    theater:     { col: 6, row: 7, name: "Movie Theater", street: "Boston Rd", icon: "theater" },
    supermarket: { col: 9, row: 7, name: "Supermarket", street: "South Side", icon: "market" },
    bookstore:   { col: 11, row: 7, name: "Book Store", street: "School Rd", icon: "book" }
  };

  var startCandidates = [
    { col: 5, row: 5 }, { col: 7, row: 5 }, { col: 4, row: 5 }, { col: 9, row: 5 },
    { col: 3, row: 5 }, { col: 6, row: 8 }, { col: 8, row: 8 }, { col: 5, row: 8 },
    { col: 10, row: 5 }, { col: 7, row: 8 }
  ];

  var sarcasticLines = [
    "Whoa—solid wall right there!",
    "No sidewalks through bricks!",
    "Let's stick to the street!",
    "Dead end! Try turning first.",
    "Wrong way—check the road!",
    "Bricks 1, Bob 0."
  ];

  var player = {
    col: 5,
    row: 5,
    dir: 0,
    pixelX: 0,
    pixelY: 0,
    targetX: 0,
    targetY: 0,
    moving: false,
    progress: 0,
    anim: 0,
    _pc: 5,
    _pr: 5
  };

  var currentDest = null;
  var selectedDestKey = null;
  var gameActive = false;
  var successShown = false;
  var wantListening = false;
  var isListening = false;
  var recognition = null;
  var particles = [];
  var routeHistory = [];
  var commandQueue = [];
  var moveCount = 0;
  var mistakeCount = 0;
  var missionStartTime = 0;
  var missionElapsedMs = 0;
  var queueCooldown = 0;
  var audioCtx = null;
  var bubble = { text: "", timer: 0, alpha: 0 };

  // Camera & Responsive Canvas State
  var dpr = 1;
  var viewW = WORLD_W;
  var viewH = WORLD_H;
  var cameraMode = window.innerWidth <= 720 ? "follow" : "full";
  var cam = { x: WORLD_W / 2, y: WORLD_H / 2, scale: 1 };
  var pan = { x: 0, y: 0, active: false, dragging: false, startX: 0, startY: 0, origX: 0, origY: 0, pointerId: null };

  // ===== MOBILE HELPERS =====

  function isMobileViewport() {
    return window.innerWidth <= 720;
  }

  function haptic(pattern) {
    if (!isMobileViewport() || !navigator.vibrate) return;
    try { navigator.vibrate(pattern); } catch (e) {}
  }

  // ===== THEME & AUDIO PREFERENCES =====

  function isDark() {
    return document.documentElement.getAttribute("data-theme") === "dark";
  }

  function syncThemeBtn() {
    var dark = isDark();
    if (themeToggleText) themeToggleText.textContent = dark ? "Light mode" : "Dark mode";
    if (metaThemeColor) metaThemeColor.setAttribute("content", dark ? "#0b1020" : "#f8fafc");
  }

  if (themeToggle) {
    syncThemeBtn();
    themeToggle.addEventListener("click", function () {
      var next = isDark() ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      try { localStorage.setItem(THEME_KEY, next); } catch (e) {}
      syncThemeBtn();
    });
  }

  function isMuted() {
    try { return localStorage.getItem(MUTE_KEY) === "1"; } catch (e) { return false; }
  }

  function syncSoundBtn() {
    if (!soundToggle) return;
    var muted = isMuted();
    if (soundToggleText) soundToggleText.textContent = muted ? "Muted" : "Sound On";
    soundToggle.setAttribute("aria-pressed", muted ? "true" : "false");
  }

  if (soundToggle) {
    syncSoundBtn();
    soundToggle.addEventListener("click", function () {
      var next = !isMuted();
      try {
        if (next) localStorage.setItem(MUTE_KEY, "1");
        else localStorage.removeItem(MUTE_KEY);
      } catch (e) {}
      syncSoundBtn();
    });
  }

  function initAudio() {
    if (isMuted()) return;
    if (!audioCtx && (window.AudioContext || window.webkitAudioContext)) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume().catch(function () {});
    }
  }

  function playTone(freq, dur, type, vol) {
    if (isMuted() || !audioCtx) return;
    try {
      var o = audioCtx.createOscillator();
      var g = audioCtx.createGain();
      o.type = type || "triangle";
      o.frequency.value = freq;
      g.gain.setValueAtTime(vol || 0.1, audioCtx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
      o.connect(g);
      g.connect(audioCtx.destination);
      o.start();
      o.stop(audioCtx.currentTime + dur);
    } catch (e) {}
  }

  function sfxMove() { playTone(440, 0.065, "triangle", 0.11); setTimeout(function () { playTone(560, 0.055, "triangle", 0.09); }, 55); }
  function sfxTurn() { playTone(340, 0.08, "sine", 0.1); }
  function sfxError() { playTone(165, 0.2, "sawtooth", 0.09); }
  function sfxStart() { playTone(392, 0.09, "triangle", 0.1); setTimeout(function () { playTone(523, 0.14, "triangle", 0.11); }, 95); }
  function sfxSuccess() {
    [523, 659, 784, 1046].forEach(function (f, i) {
      setTimeout(function () { playTone(f, 0.14 + i * 0.03, "triangle", 0.12); }, i * 105);
    });
  }

  // Natural TTS spoken replies via /api/unit11a/tts (respects Sound toggle)
  var bcHost = location.hostname.toLowerCase();
  var bcApi = /^(www\.)?mrsheyhaki\.ir$|\.github\.io$/.test(bcHost) ? "https://mrsheyhaki-multiplayer.onrender.com" : "";
  var bcAudio = new Audio();
  var bcTtsCache = {};
  var bcPlayToken = 0;

  function speakBob(text) {
    if (isMuted() || !text) return;
    var myTok = ++bcPlayToken;
    var lang = (voiceLangSelect && voiceLangSelect.value) || "en-US";
    var voice = lang === "en-GB" ? "Puck" : "Kore";
    var key = voice + "|" + text;
    var playSrc = function (src) {
      if (myTok !== bcPlayToken || isMuted()) return;
      try {
        bcAudio.pause();
        bcAudio.src = src;
        bcAudio.play().catch(function () {});
      } catch (e) {}
    };
    if (bcTtsCache[key]) { playSrc(bcTtsCache[key]); return; }
    fetch(bcApi + "/api/unit11a/tts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: text, voice: voice })
    })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        if (d && d.ok && d.audio) {
          var src = "data:" + (d.mime || "audio/wav") + ";base64," + d.audio;
          bcTtsCache[key] = src;
          playSrc(src);
        }
      })
      .catch(function () {});
  }

  function formatParsedSteps(cmds) {
    var out = [];
    for (var i = 0; i < cmds.length; i++) {
      var c = cmds[i];
      var count = 1;
      while (i + 1 < cmds.length && cmds[i + 1] === c) { count++; i++; }
      out.push(count > 1 ? (c + " ×" + count) : c);
    }
    return out.join(" → ");
  }

  function getNextTurnHint() {
    if (!currentDest || !destinations[currentDest]) return null;
    var d = destinations[currentDest];
    var startKey = player.col + "," + player.row;
    var goalKey = d.col + "," + d.row;
    if (startKey === goalKey) return "You are here!";
    var q = [{ c: player.col, r: player.row, firstStep: null }];
    var seen = {};
    seen[startKey] = true;
    var dirs = [[0, -1], [1, 0], [0, 1], [-1, 0]];
    var firstDir = -1;
    while (q.length) {
      var cur = q.shift();
      for (var dir = 0; dir < 4; dir++) {
        var nc = cur.c + dirs[dir][0];
        var nr = cur.r + dirs[dir][1];
        var key = nc + "," + nr;
        if (seen[key] || !isRoad(nc, nr)) continue;
        seen[key] = true;
        var fs = cur.firstStep === null ? dir : cur.firstStep;
        if (key === goalKey) { firstDir = fs; q = []; break; }
        q.push({ c: nc, r: nr, firstStep: fs });
      }
    }
    if (firstDir === -1) return "Try turning around.";
    var rel = (firstDir - player.dir + 4) % 4;
    if (rel === 0) return "Go straight on!";
    if (rel === 1) return "Turn right, then go straight.";
    if (rel === 3) return "Turn left, then go straight.";
    return "Turn around!";
  }

  var btnHint = document.getElementById("btn-hint");
  if (btnHint) {
    btnHint.addEventListener("click", function () {
      if (!gameActive || successShown) return;
      initAudio();
      var hint = getNextTurnHint();
      if (!hint) return;
      showBubble(hint);
      setStatus("Hint: " + hint, "");
      speakBob(hint);
    });
  }

  // ===== FORMATTING & BEST TIME =====

  function formatMs(ms) {
    if (!ms || !isFinite(ms) || ms <= 0) return "00:00.0";
    var totalTenths = Math.floor(ms / 100);
    var tenths = totalTenths % 10;
    var totalSec = Math.floor(totalTenths / 10);
    var secs = totalSec % 60;
    var mins = Math.floor(totalSec / 60);
    return String(mins).padStart(2, "0") + ":" + String(secs).padStart(2, "0") + "." + tenths;
  }

  function refreshBestSummary() {
    var bestMs = (window.LAStars && window.LAStars.getBestTime) ? window.LAStars.getBestTime(GAME_ID) : 0;
    var stars = (window.LAStars && window.LAStars.getStars) ? window.LAStars.getStars(GAME_ID) : 0;
    if (startBestRecord) {
      if (bestMs > 0 || stars > 0) {
        var parts = [];
        if (stars > 0) parts.push("Best score: " + stars + "/3 ★");
        if (bestMs > 0) parts.push("Fastest route: " + formatMs(bestMs));
        startBestRecord.textContent = parts.join(" · ");
        startBestRecord.hidden = false;
      } else {
        startBestRecord.hidden = true;
      }
    }
    if (hudBestWrap && hudBestTime) {
      if (bestMs > 0) {
        hudBestTime.textContent = formatMs(bestMs);
        hudBestWrap.hidden = false;
      } else {
        hudBestWrap.hidden = true;
      }
    }
  }

  // ===== BOTTOM SHEET & ACCENT SYNC =====

  function openSheet() {
    if (!mobileSheet || !sheetBackdrop) return;
    sheetBackdrop.hidden = false;
    requestAnimationFrame(function () {
      sheetBackdrop.classList.add("open");
      mobileSheet.classList.add("open");
    });
    if (mobileSheetBtn) mobileSheetBtn.setAttribute("aria-expanded", "true");
    mobileSheet.setAttribute("aria-modal", "true");
  }

  function closeSheet() {
    if (!mobileSheet || !sheetBackdrop) return;
    sheetBackdrop.classList.remove("open");
    mobileSheet.classList.remove("open");
    if (mobileSheetBtn) mobileSheetBtn.setAttribute("aria-expanded", "false");
    mobileSheet.setAttribute("aria-modal", "false");
    setTimeout(function () {
      if (!mobileSheet.classList.contains("open")) {
        sheetBackdrop.hidden = true;
      }
    }, 200);
  }

  function syncLangSegments(val) {
    segLangBtns.forEach(function (b) {
      b.classList.toggle("active", b.getAttribute("data-lang") === val);
    });
  }

  if (mobileSheetBtn) {
    mobileSheetBtn.addEventListener("click", function () {
      if (mobileSheet && mobileSheet.classList.contains("open")) closeSheet();
      else openSheet();
    });
  }
  if (sheetCloseBtn) sheetCloseBtn.addEventListener("click", closeSheet);
  if (sheetBackdrop) sheetBackdrop.addEventListener("click", closeSheet);

  segLangBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var val = btn.getAttribute("data-lang");
      if (voiceLangSelect) {
        voiceLangSelect.value = val;
        voiceLangSelect.dispatchEvent(new Event("change"));
      }
      syncLangSegments(val);
    });
  });

  // ===== CAMERA MODE & PANNING =====

  function syncCamToggleUi() {
    if (!camToggleBtn || !camToggleLabel) return;
    var isFollow = cameraMode === "follow";
    camToggleBtn.setAttribute("aria-pressed", isFollow ? "true" : "false");
    camToggleLabel.textContent = isFollow ? "Follow Bob" : "Full Map";
    if (recenterBtn) {
      recenterBtn.hidden = !(isFollow && pan.active);
    }
  }

  function clearPan() {
    pan.x = 0;
    pan.y = 0;
    pan.active = false;
    syncCamToggleUi();
  }

  if (camToggleBtn) {
    syncCamToggleUi();
    camToggleBtn.addEventListener("click", function () {
      cameraMode = cameraMode === "follow" ? "full" : "follow";
      clearPan();
      haptic(8);
    });
  }

  if (recenterBtn) {
    recenterBtn.addEventListener("click", function () {
      clearPan();
      haptic(8);
    });
  }

  if (canvas) {
    canvas.addEventListener("pointerdown", function (e) {
      if (cameraMode !== "follow" || !gameActive) return;
      pan.dragging = true;
      pan.pointerId = e.pointerId;
      pan.startX = e.clientX;
      pan.startY = e.clientY;
      pan.origX = pan.x;
      pan.origY = pan.y;
      try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
    });

    canvas.addEventListener("pointermove", function (e) {
      if (!pan.dragging || e.pointerId !== pan.pointerId) return;
      var dx = (e.clientX - pan.startX) / (cam.scale || 1);
      var dy = (e.clientY - pan.startY) / (cam.scale || 1);
      if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
        pan.active = true;
        pan.x = Math.max(-WORLD_W * 0.65, Math.min(WORLD_W * 0.65, pan.origX - dx));
        pan.y = Math.max(-WORLD_H * 0.65, Math.min(WORLD_H * 0.65, pan.origY - dy));
        syncCamToggleUi();
      }
    });

    function endDrag(e) {
      if (pan.dragging && e.pointerId === pan.pointerId) {
        pan.dragging = false;
        pan.pointerId = null;
      }
    }
    canvas.addEventListener("pointerup", endDrag);
    canvas.addEventListener("pointercancel", endDrag);
  }

  // ===== SCREENS & NAVIGATION =====

  function showScreen(id) {
    closeSheet();
    document.querySelectorAll(".screen").forEach(function (s) {
      s.classList.remove("active");
    });
    var target = document.getElementById(id);
    if (target) target.classList.add("active");
    document.body.classList.toggle("is-playing", id === "game-screen");
    if (id === "game-screen") {
      requestAnimationFrame(function () {
        resize();
      });
    }
  }

  function stopVoice() {
    wantListening = false;
    if (recognition && isListening) {
      try { recognition.stop(); } catch (e) {}
    }
    isListening = false;
    syncMicUi();
  }

  function buildDestGrid() {
    var grid = document.getElementById("dest-grid");
    grid.innerHTML = "";
    selectedDestKey = null;
    document.getElementById("btn-start-mission").disabled = true;

    Object.keys(destinations).forEach(function (key) {
      var d = destinations[key];
      var card = document.createElement("button");
      card.type = "button";
      card.className = "dest-card";
      card.setAttribute("aria-pressed", "false");
      card.innerHTML =
        '<div class="dest-card-top">' +
          '<span class="dest-card-ico" aria-hidden="true">' + (DEST_ICONS[d.icon] || DEST_ICONS.hotel) + "</span>" +
          '<span class="dest-card-street">' + d.street + "</span>" +
        "</div>" +
        '<span class="dest-card-name">' + d.name + "</span>";

      card.addEventListener("click", function () {
        document.querySelectorAll(".dest-card").forEach(function (c) {
          c.classList.remove("selected");
          c.setAttribute("aria-pressed", "false");
        });
        card.classList.add("selected");
        card.setAttribute("aria-pressed", "true");
        selectedDestKey = key;
        document.getElementById("btn-start-mission").disabled = false;
        haptic(8);
      });
      card.addEventListener("dblclick", function () {
        selectedDestKey = key;
        startMission();
      });
      grid.appendChild(card);
    });
  }

  function pickRandomDestKey(excludeKey) {
    var keys = Object.keys(destinations).filter(function (k) { return k !== excludeKey; });
    return keys[Math.floor(Math.random() * keys.length)];
  }

  function goChangeDest() {
    stopVoice();
    gameActive = false;
    closeSheet();
    if (window.LAFinish && window.LAFinish.hide) window.LAFinish.hide();
    buildDestGrid();
    showScreen("dest-screen");
  }

  function goMainMenu() {
    stopVoice();
    gameActive = false;
    closeSheet();
    successOverlay.classList.remove("show");
    if (window.LAFinish && window.LAFinish.hide) window.LAFinish.hide();
    refreshBestSummary();
    showScreen("start-screen");
  }

  document.getElementById("btn-to-dest").addEventListener("click", function () {
    buildDestGrid();
    showScreen("dest-screen");
  });

  document.getElementById("btn-quick-random").addEventListener("click", function () {
    selectedDestKey = pickRandomDestKey(currentDest);
    startMission();
  });

  document.getElementById("btn-random-pick").addEventListener("click", function () {
    selectedDestKey = pickRandomDestKey(selectedDestKey);
    startMission();
  });

  document.getElementById("btn-back").addEventListener("click", function () {
    showScreen("start-screen");
  });

  document.getElementById("btn-start-mission").addEventListener("click", startMission);

  document.getElementById("btn-change-dest").addEventListener("click", goChangeDest);
  if (sheetChangeBtn) sheetChangeBtn.addEventListener("click", goChangeDest);

  document.getElementById("btn-again").addEventListener("click", function () {
    successOverlay.classList.remove("show");
    if (window.LAFinish && window.LAFinish.hide) window.LAFinish.hide();
    buildDestGrid();
    showScreen("dest-screen");
  });

  document.getElementById("btn-quit").addEventListener("click", goMainMenu);
  if (sheetMenuBtn) sheetMenuBtn.addEventListener("click", goMainMenu);

  function startMission() {
    if (!selectedDestKey || !destinations[selectedDestKey]) return;
    initAudio();
    sfxStart();
    if (window.LAFinish && window.LAFinish.hide) window.LAFinish.hide();

    currentDest = selectedDestKey;
    successShown = false;
    gameActive = true;
    particles = [];
    commandQueue = [];
    moveCount = 0;
    mistakeCount = 0;
    bubble.timer = 0;
    successOverlay.classList.remove("show");

    cameraMode = isMobileViewport() ? "follow" : "full";
    clearPan();

    var dest = destinations[currentDest];
    var eligible = startCandidates.filter(function (s) {
      var dist = Math.abs(s.col - dest.col) + Math.abs(s.row - dest.row);
      return dist >= 4;
    });
    var pool = eligible.length ? eligible : startCandidates;
    var start = pool[Math.floor(Math.random() * pool.length)];

    player.col = start.col;
    player.row = start.row;
    player.dir = Math.floor(Math.random() * 4);
    player.moving = false;
    player.progress = 0;
    player.pixelX = player.col * CELL + CELL / 2;
    player.pixelY = player.row * CELL + CELL / 2;
    player.targetX = player.pixelX;
    player.targetY = player.pixelY;
    routeHistory = [{ col: player.col, row: player.row }];

    cam.x = player.pixelX;
    cam.y = player.pixelY;

    missionStartTime = performance.now();
    missionElapsedMs = 0;
    if (window.LAFinish && window.LAFinish.startTimer) window.LAFinish.startTimer();

    updateDestLabel();
    updateHud();
    refreshBestSummary();
    setInterim("");
    setStatus("Guide Bob to the " + dest.name + ". Facing " + dirName(player.dir) + ".", "info");
    showBubble("Let's go to the " + dest.name + "!");
    showScreen("game-screen");
  }

  function updateDestLabel() {
    if (!destLabel || !currentDest) return;
    var dest = destinations[currentDest];
    destLabel.textContent = isMobileViewport() ? dest.name : (dest.name + " (" + dest.street + ")");
  }

  // ===== HUD =====

  function dirName(d) {
    return ["NORTH", "EAST", "SOUTH", "WEST"][d];
  }

  function updateHud() {
    if (hudFacing) hudFacing.textContent = dirName(player.dir);
    if (hudMoves) hudMoves.textContent = String(moveCount);
    if (hudTimer) hudTimer.textContent = formatMs(missionElapsedMs);
  }

  // ===== NATURAL LANGUAGE DIRECTION PARSER =====

  function normalize(t) {
    return String(t || "").toLowerCase().replace(/[^\w\s]/g, " ").replace(/\s+/g, " ").trim();
  }

  function extractStepCount(phrase) {
    if (/\b(five|5)\b/.test(phrase)) return 5;
    if (/\b(four|4)\b/.test(phrase)) return 4;
    if (/\b(three|3)\b/.test(phrase)) return 3;
    if (/\b(two|2|twice)\b/.test(phrase)) return 2;
    return 1;
  }

  function parseSingleClause(clause) {
    var t = normalize(clause);
    if (!t) return [];

    if (
      t.includes("turn around") ||
      t.includes("u turn") ||
      t.includes("go back") ||
      t === "around" ||
      t === "back"
    ) {
      return ["around"];
    }

    if (t.includes("left") || t === "l") {
      return ["left"];
    }

    if (t.includes("right") || t === "r") {
      return ["right"];
    }

    if (
      t.includes("straight") ||
      t.includes("ahead") ||
      t.includes("forward") ||
      t === "go" ||
      t === "go on" ||
      t === "keep going" ||
      t === "walk" ||
      t === "move" ||
      /\bblock(s)?\b/.test(t) ||
      /\bstep(s)?\b/.test(t) ||
      t === "up"
    ) {
      var n = extractStepCount(t);
      var out = [];
      for (var i = 0; i < n; i++) out.push("straight");
      return out;
    }

    return [];
  }

  function parseCommands(raw) {
    var cleaned = normalize(raw);
    if (!cleaned) return [];
    var parts = cleaned.split(/\b(?:and then|then|and|after that)\b/g);
    var actions = [];
    parts.forEach(function (part) {
      var cmds = parseSingleClause(part);
      for (var i = 0; i < cmds.length; i++) actions.push(cmds[i]);
    });
    return actions;
  }

  // ===== MOVEMENT & ARRIVAL =====

  function isRoad(c, r) {
    return roads.has(c + "," + r);
  }

  function getNext(col, row, dir) {
    var d = [[0, -1], [1, 0], [0, 1], [-1, 0]];
    return { col: col + d[dir][0], row: row + d[dir][1] };
  }

  function showBubble(text) {
    bubble.text = text;
    bubble.timer = 3.2;
    bubble.alpha = 1;
  }

  function setStatus(msg, type) {
    if (statusEl) statusEl.textContent = msg;
    if (statusWrap) {
      statusWrap.className = "bc-transcript";
      if (type === "success") statusWrap.classList.add("is-success");
      else if (type === "error") statusWrap.classList.add("is-error");
      else if (type === "listening" || isListening) statusWrap.classList.add("is-listening");
    }
  }

  function setInterim(msg) {
    if (!interimEl) return;
    interimEl.textContent = msg ? ("Hearing: “" + msg + "”") : "";
  }

  function queueCommands(cmds, rawLabel) {
    if (!gameActive || successShown) return;
    if (!cmds || !cmds.length) {
      mistakeCount++;
      sfxError();
      haptic([18, 28, 18]);
      showBubble("Try “go straight on”, “turn left”, or “turn right”.");
      setStatus("Didn't catch a direction in “" + rawLabel + "”.", "error");
      updateHud();
      return;
    }

    if (pan.active) clearPan();
    if (cmds.length > 1) {
      setStatus("Understood: " + formatParsedSteps(cmds), isListening ? "listening" : "");
    }
    cmds.forEach(function (c) { commandQueue.push(c); });
    if (!player.moving) {
      processNextQueuedCommand();
    }
  }

  function processNextQueuedCommand() {
    if (!gameActive || successShown || player.moving || !commandQueue.length) return;
    var cmd = commandQueue.shift();
    executeSingleCommand(cmd);
  }

  function executeSingleCommand(cmd) {
    if (!gameActive || player.moving || successShown) return;
    initAudio();

    if (cmd === "left") {
      player.dir = (player.dir + 3) % 4;
      moveCount++;
      sfxTurn();
      haptic(10);
      showBubble("Turning left!");
      setStatus("Turned LEFT · facing " + dirName(player.dir) + ".", isListening ? "listening" : "");
      updateHud();
      queueCooldown = 0.2;
      return;
    }

    if (cmd === "right") {
      player.dir = (player.dir + 1) % 4;
      moveCount++;
      sfxTurn();
      haptic(10);
      showBubble("Turning right!");
      setStatus("Turned RIGHT · facing " + dirName(player.dir) + ".", isListening ? "listening" : "");
      updateHud();
      queueCooldown = 0.2;
      return;
    }

    if (cmd === "around") {
      player.dir = (player.dir + 2) % 4;
      moveCount++;
      sfxTurn();
      haptic(12);
      showBubble("Turning around!");
      setStatus("Turned AROUND · facing " + dirName(player.dir) + ".", isListening ? "listening" : "");
      updateHud();
      queueCooldown = 0.22;
      return;
    }

    if (cmd === "straight") {
      var next = getNext(player.col, player.row, player.dir);
      if (!isRoad(next.col, next.row)) {
        commandQueue = [];
        mistakeCount++;
        sfxError();
        haptic([20, 30, 20]);
        showBubble(sarcasticLines[Math.floor(Math.random() * sarcasticLines.length)]);
        setStatus("Blocked! No road ahead — try turning left or right.", "error");
        speakBob("Blocked! Try turning left or right.");
        updateHud();
        return;
      }
      moveCount++;
      player.moving = true;
      player.progress = 0;
      player.targetX = next.col * CELL + CELL / 2;
      player.targetY = next.row * CELL + CELL / 2;
      player._pc = next.col;
      player._pr = next.row;
      sfxMove();
      haptic(10);
      setStatus("Walking straight " + dirName(player.dir).toLowerCase() + "…", isListening ? "listening" : "");
      updateHud();
    }
  }

  function spawnParticles(x, y, color, n) {
    for (var i = 0; i < (n || 20); i++) {
      particles.push({
        x: x,
        y: y,
        vx: (Math.random() - 0.5) * 6.5,
        vy: (Math.random() - 0.5) * 6.5 - 2.2,
        life: 1,
        color: color,
        size: 3 + Math.random() * 4.5
      });
    }
  }

  function checkArrival() {
    if (!currentDest) return;
    var d = destinations[currentDest];
    if (player.col === d.col && player.row === d.row) {
      successShown = true;
      gameActive = false;
      commandQueue = [];
      closeSheet();
      stopVoice();
      missionElapsedMs = Math.max(200, Math.round(performance.now() - missionStartTime));
      var stopVal = (window.LAFinish && window.LAFinish.stopTimer) ? window.LAFinish.stopTimer() : 0;
      if (stopVal > 0) missionElapsedMs = stopVal;

      sfxSuccess();
      haptic([18, 35, 30]);
      spawnParticles(player.pixelX, player.pixelY, "#fbbf24", 26);
      spawnParticles(player.pixelX, player.pixelY, "#10b981", 18);
      showBubble("We made it to the " + d.name + "!");
      setStatus("Bob arrived at the " + d.name + " in " + formatMs(missionElapsedMs) + "!", "success");
      speakBob("We made it to the " + d.name + "!");
      updateHud();

      var accuracy = Math.max(45, Math.min(100, 100 - mistakeCount * 12));
      if (window.LAFinish && window.LAFinish.show) {
        window.LAFinish.show({
          gameId: GAME_ID,
          score: accuracy,
          total: 100,
          accuracy: accuracy,
          ringLabel: "Route Accuracy",
          timeMs: missionElapsedMs,
          onAgain: function () {
            selectedDestKey = pickRandomDestKey(currentDest);
            startMission();
          },
          onModes: function () {
            buildDestGrid();
            showScreen("dest-screen");
          },
          backHref: "../games/"
        });
      } else {
        successText.textContent = "Bob reached the " + d.name + " in " + formatMs(missionElapsedMs) + " (" + moveCount + " moves).";
        successOverlay.classList.add("show");
      }
      refreshBestSummary();
    }
  }

  // ===== WEB SPEECH RECOGNITION =====

  function syncMicUi() {
    if (!micBtn || !micBtnText) return;
    micBtn.classList.toggle("is-listening", isListening);
    if (!isListening) micBtn.classList.remove("is-hearing");
    micBtnText.textContent = isListening ? (isMobileViewport() ? "Listening…" : "Listening — Tap to Stop") : "Start Voice";
  }

  function setupSpeech() {
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      if (micSupportTitle) micSupportTitle.textContent = "Tap & Keyboard Controls Ready";
      if (micSupportDesc) micSupportDesc.textContent = "Your browser doesn't expose Web Speech Recognition. Use the tap pad, keyboard arrows, or text box to guide Bob.";
      if (micBtn) {
        micBtn.disabled = true;
        micBtnText.textContent = "Voice unavailable";
      }
      return;
    }

    if (micSupportTitle) micSupportTitle.textContent = "Voice Recognition Ready";
    if (micSupportDesc) micSupportDesc.textContent = "Speak English directions aloud via your microphone—or use tap controls, keyboard arrows, and text anytime.";

    recognition = new SR();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;
    recognition.lang = voiceLangSelect ? voiceLangSelect.value : "en-US";

    recognition.onstart = function () {
      isListening = true;
      syncMicUi();
      setStatus("Listening… say “go straight on”, “turn left”, or “turn right”.", "listening");
    };

    recognition.onspeechstart = function () {
      if (micBtn) micBtn.classList.add("is-hearing");
    };

    recognition.onspeechend = function () {
      if (micBtn) micBtn.classList.remove("is-hearing");
    };

    recognition.onend = function () {
      isListening = false;
      setInterim("");
      syncMicUi();
      if (wantListening && gameActive && !successShown) {
        setTimeout(function () {
          if (wantListening && gameActive && !successShown) {
            try {
              recognition.lang = voiceLangSelect ? voiceLangSelect.value : "en-US";
              recognition.start();
            } catch (e) {}
          }
        }, 180);
      }
    };

    recognition.onerror = function (e) {
      if (e.error === "not-allowed" || e.error === "service-not-allowed") {
        wantListening = false;
        setStatus("Microphone permission blocked — use tap buttons or Type.", "error");
      } else if (e.error === "no-speech" || e.error === "aborted") {
        return;
      } else {
        setStatus("Voice hiccup (" + e.error + ") — try again or tap controls.", "error");
      }
      isListening = false;
      setInterim("");
      syncMicUi();
    };

    recognition.onresult = function (ev) {
      var interim = "";
      for (var i = ev.resultIndex; i < ev.results.length; i++) {
        var res = ev.results[i];
        var transcript = res[0] ? res[0].transcript : "";
        if (res.isFinal) {
          setInterim("");
          if (micBtn) micBtn.classList.remove("is-hearing");
          var cmds = parseCommands(transcript);
          queueCommands(cmds, transcript.trim());
        } else {
          interim += transcript + " ";
        }
      }
      if (interim.trim()) {
        setInterim(interim.trim());
        if (micBtn) micBtn.classList.add("is-hearing");
      }
    };
  }

  if (micBtn) {
    micBtn.addEventListener("click", function () {
      initAudio();
      haptic(10);
      if (!recognition) setupSpeech();
      if (!recognition) return;
      if (wantListening || isListening) {
        stopVoice();
        setStatus("Voice paused. Tap “Start Voice” to resume.", "");
      } else {
        wantListening = true;
        recognition.lang = voiceLangSelect ? voiceLangSelect.value : "en-US";
        try { recognition.start(); } catch (e) {}
      }
    });
  }

  if (voiceLangSelect) {
    voiceLangSelect.addEventListener("change", function () {
      syncLangSegments(voiceLangSelect.value);
      if (recognition) {
        recognition.lang = voiceLangSelect.value;
        if (isListening) {
          try { recognition.stop(); } catch (e) {}
        }
      }
    });
  }

  // Tap phrase buttons
  document.querySelectorAll(".bc-phrase-btn[data-cmd]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      if (!gameActive || successShown) return;
      var cmd = btn.getAttribute("data-cmd");
      var labelEl = btn.querySelector(".bc-cmd-label");
      var label = labelEl ? labelEl.textContent.trim() : btn.textContent.trim();
      queueCommands([cmd], label);
    });
  });

  // Text command submit
  function submitText() {
    if (!gameActive || successShown) return;
    var raw = (commandInput.value || "").trim();
    if (!raw) return;
    commandInput.value = "";
    var cmds = parseCommands(raw);
    queueCommands(cmds, raw);
    if (isMobileViewport()) {
      closeSheet();
      commandInput.blur();
    }
  }

  if (submitBtn) submitBtn.addEventListener("click", submitText);
  if (commandInput) {
    commandInput.addEventListener("keydown", function (e) {
      if (e.key === "Enter") {
        e.preventDefault();
        submitText();
      }
    });
  }

  // Keyboard navigation shortcuts (when not typing inside input)
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && mobileSheet && mobileSheet.classList.contains("open")) {
      closeSheet();
      return;
    }
    if (!gameActive || successShown) return;
    var tag = document.activeElement && document.activeElement.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
    if (e.key === "ArrowUp" || e.key === "w" || e.key === "W") {
      e.preventDefault();
      queueCommands(["straight"], "Go straight");
    } else if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
      e.preventDefault();
      queueCommands(["left"], "Turn left");
    } else if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
      e.preventDefault();
      queueCommands(["right"], "Turn right");
    } else if (e.key === "ArrowDown" || e.key === "s" || e.key === "S") {
      e.preventDefault();
      queueCommands(["around"], "Turn around");
    }
  });

  // ===== HIGH-DPI RESPONSIVE CANVAS & CAMERA =====

  function resize() {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    var rect = gameContainer ? gameContainer.getBoundingClientRect() : null;
    if (rect && rect.width > 40 && rect.height > 40) {
      viewW = Math.round(rect.width);
      viewH = Math.round(rect.height);
    } else {
      viewW = WORLD_W;
      viewH = WORLD_H;
    }
    canvas.width = Math.round(viewW * dpr);
    canvas.height = Math.round(viewH * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    updateDestLabel();
    syncMicUi();
  }

  function updateCamera(dt) {
    if (cameraMode === "full") {
      cam.scale = Math.min(viewW / WORLD_W, viewH / WORLD_H);
      cam.x = WORLD_W / 2;
      cam.y = WORLD_H / 2;
      return;
    }

    // Follow Bob zoom: crisp street-level view (~5.5–6.5 cells wide on phone)
    var targetScale = Math.max(0.58, Math.min(1.28, Math.max(viewW / 540, viewH / 440)));
    cam.scale += (targetScale - cam.scale) * Math.min(1, dt * 10);

    var lookDirs = [[0, -34], [34, 0], [0, 34], [-34, 0]];
    var look = pan.active ? [0, 0] : lookDirs[player.dir];
    var tx = player.pixelX + look[0] + pan.x;
    var ty = player.pixelY + look[1] + pan.y;

    var halfW = (viewW / cam.scale) / 2;
    var halfH = (viewH / cam.scale) / 2;

    if (halfW * 2 >= WORLD_W) {
      tx = WORLD_W / 2;
    } else {
      tx = Math.max(halfW, Math.min(WORLD_W - halfW, tx));
    }

    if (halfH * 2 >= WORLD_H) {
      ty = WORLD_H / 2;
    } else {
      ty = Math.max(halfH, Math.min(WORLD_H - halfH, ty));
    }

    var smooth = pan.dragging ? 0.5 : Math.min(1, dt * 7.5);
    cam.x += (tx - cam.x) * smooth;
    cam.y += (ty - cam.y) * smooth;
  }

  function roundRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function palette() {
    if (isDark()) {
      return {
        grass: "#162c2b",
        grassAlt: "#1b3634",
        skyTop: "#0e172c",
        skyBot: "#152538",
        sidewalk: "#283548",
        road: "#1e293b",
        roadBorder: "#334155",
        dash: "#f59e0b",
        labelBg: "rgba(15, 23, 42, 0.85)",
        labelText: "#f1f5f9",
        streetText: "rgba(226, 232, 240, 0.58)",
        treeCrown: "#15803d",
        treeLight: "#22c55e"
      };
    }
    return {
      grass: "#84cc6c",
      grassAlt: "#72bf59",
      skyTop: "#cfe8fa",
      skyBot: "#b3deba",
      sidewalk: "#d5dce5",
      road: "#475569",
      roadBorder: "#64748b",
      dash: "#fbbf24",
      labelBg: "rgba(255, 255, 255, 0.92)",
      labelText: "#0f172a",
      streetText: "rgba(255, 255, 255, 0.78)",
      treeCrown: "#2f855a",
      treeLight: "#48bb78"
    };
  }

  function drawBackground(pal) {
    ctx.fillStyle = pal.grass;
    ctx.fillRect(-200, -200, WORLD_W + 400, WORLD_H + 400);

    var g = ctx.createLinearGradient(0, 0, 0, 145);
    g.addColorStop(0, pal.skyTop);
    g.addColorStop(1, pal.skyBot);
    ctx.fillStyle = g;
    ctx.fillRect(-200, -200, WORLD_W + 400, 340);

    // Subtle city block lawns
    ctx.fillStyle = pal.grassAlt;
    roundRect(10.1 * CELL, 2.35 * CELL, 2.55 * CELL, 2.1 * CELL, 12);
    ctx.fill();
    roundRect(3.15 * CELL, 2.25 * CELL, 3.65 * CELL, 2.5 * CELL, 12);
    ctx.fill();
    roundRect(7.9 * CELL, 5.25 * CELL, 2.9 * CELL, 2.5 * CELL, 12);
    ctx.fill();
  }

  function drawTree(x, y, scale, pal) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.fillStyle = "rgba(0,0,0,0.18)";
    ctx.beginPath();
    ctx.ellipse(2, 12, 14, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#6b4423";
    ctx.fillRect(-3, 2, 6, 10);
    ctx.fillStyle = pal.treeCrown;
    ctx.beginPath();
    ctx.arc(0, -6, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = pal.treeLight;
    ctx.beginPath();
    ctx.arc(-4, -9, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawRoads(pal) {
    ctx.fillStyle = pal.sidewalk;
    roads.forEach(function (key) {
      var parts = key.split(",").map(Number);
      roundRect(parts[0] * CELL - 2, parts[1] * CELL - 2, CELL + 4, CELL + 4, 12);
      ctx.fill();
    });

    ctx.fillStyle = pal.road;
    roads.forEach(function (key) {
      var parts = key.split(",").map(Number);
      roundRect(parts[0] * CELL + 3, parts[1] * CELL + 3, CELL - 6, CELL - 6, 8);
      ctx.fill();
    });

    ctx.fillStyle = "rgba(255,255,255,0.22)";
    [2, 5, 8].forEach(function (r) {
      [2, 7, 11].forEach(function (c) {
        if (!isRoad(c, r)) return;
        for (var i = -18; i <= 18; i += 12) {
          ctx.fillRect(c * CELL + CELL / 2 + i - 3, r * CELL + 8, 6, 12);
          ctx.fillRect(c * CELL + CELL / 2 + i - 3, (r + 1) * CELL - 20, 6, 12);
        }
      });
    });

    ctx.strokeStyle = pal.dash;
    ctx.lineWidth = 2.5;
    ctx.setLineDash([10, 12]);
    ctx.beginPath();
    [2, 5, 8].forEach(function (r) {
      for (var c = 0; c < COLS; c++) {
        if (isRoad(c, r) && isRoad(c + 1, r)) {
          ctx.moveTo(c * CELL + CELL / 2, r * CELL + CELL / 2);
          ctx.lineTo((c + 1) * CELL + CELL / 2, r * CELL + CELL / 2);
        }
      }
    });
    [2, 7, 11].forEach(function (c) {
      for (var r = 0; r < ROWS; r++) {
        if (isRoad(c, r) && isRoad(c, r + 1)) {
          ctx.moveTo(c * CELL + CELL / 2, r * CELL + CELL / 2);
          ctx.lineTo(c * CELL + CELL / 2, (r + 1) * CELL + CELL / 2);
        }
      }
    });
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.font = '700 11px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = "center";
    ctx.fillStyle = pal.streetText;
    ctx.fillText("NORTH STREET", 5.2 * CELL, 2 * CELL + 18);
    ctx.fillText("KING STREET", 5.2 * CELL, 5 * CELL + 18);
    ctx.fillText("SOUTH STREET", 5.2 * CELL, 8 * CELL + 18);

    ctx.save();
    ctx.translate(2 * CELL + 14, 3.5 * CELL);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText("EAST RD", 0, 0);
    ctx.restore();

    ctx.save();
    ctx.translate(7 * CELL + 14, 3.5 * CELL);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText("BOSTON RD", 0, 0);
    ctx.restore();

    ctx.save();
    ctx.translate(11 * CELL + 14, 5.5 * CELL);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText("SCHOOL RD", 0, 0);
    ctx.restore();
  }

  function drawRouteTrail() {
    if (routeHistory.length < 2) return;
    ctx.save();
    ctx.strokeStyle = isDark() ? "rgba(45, 212, 191, 0.55)" : "rgba(109, 40, 217, 0.45)";
    ctx.lineWidth = 5;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.setLineDash([4, 10]);
    ctx.beginPath();
    routeHistory.forEach(function (pt, idx) {
      var px = pt.col * CELL + CELL / 2;
      var py = pt.row * CELL + CELL / 2;
      if (idx === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.lineTo(player.pixelX, player.pixelY);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  function drawBuilding(opts, pal) {
    var x = opts.x, y = opts.y, w = opts.w, h = opts.h;
    var isTarget = opts.key && opts.key === currentDest;

    ctx.fillStyle = "rgba(0,0,0,0.2)";
    roundRect(x + 4, y + 6, w, h, 7);
    ctx.fill();

    if (isTarget) {
      ctx.save();
      ctx.strokeStyle = "#fbbf24";
      ctx.lineWidth = 4;
      roundRect(x - 4, y - 4, w + 8, h + 8, 9);
      ctx.stroke();
      ctx.restore();
    }

    roundRect(x, y, w, h, 7);
    ctx.fillStyle = opts.body;
    ctx.fill();
    ctx.strokeStyle = isDark() ? "#0f172a" : "#334155";
    ctx.lineWidth = 1.6;
    ctx.stroke();

    if (opts.style === "gable") {
      ctx.fillStyle = opts.roof;
      ctx.beginPath();
      ctx.moveTo(x - 5, y + 2);
      ctx.lineTo(x + w / 2, y - 18);
      ctx.lineTo(x + w + 5, y + 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.fillStyle = opts.roof;
      roundRect(x - 3, y - 7, w + 6, 10, 4);
      ctx.fill();
      ctx.stroke();
    }

    ctx.fillStyle = isDark() ? "rgba(251, 191, 36, 0.55)" : "rgba(56, 130, 196, 0.6)";
    var cols = Math.max(2, Math.floor((w - 16) / 22));
    var rows = Math.max(1, Math.floor((h - 24) / 22));
    var gapX = (w - 16) / cols;
    for (var r = 0; r < rows; r++) {
      for (var c = 0; c < cols; c++) {
        roundRect(x + 10 + c * gapX, y + 10 + r * 20, Math.min(13, gapX - 6), 11, 2);
        ctx.fill();
      }
    }

    if (opts.badge === "cross") {
      ctx.fillStyle = "#dc2626";
      ctx.fillRect(x + w / 2 - 3, y + 8, 6, 16);
      ctx.fillRect(x + w / 2 - 8, y + 13, 16, 6);
    } else if (opts.badge === "awning") {
      ctx.fillStyle = "#dc2626";
      ctx.fillRect(x + 8, y + h - 22, w - 16, 7);
    }

    var dw = Math.min(18, w * 0.22);
    var dh = Math.min(20, h * 0.26);
    ctx.fillStyle = "#3b2314";
    roundRect(x + w / 2 - dw / 2, y + h - dh, dw, dh, 3);
    ctx.fill();

    if (opts.label) {
      ctx.font = '700 10.5px "Plus Jakarta Sans", sans-serif';
      var tw = ctx.measureText(opts.label).width;
      var lw = tw + 14;
      var lh = 19;
      var lx = x + w / 2 - lw / 2;
      var ly = y + h + 5;
      ctx.fillStyle = isTarget ? "#fbbf24" : pal.labelBg;
      roundRect(lx, ly, lw, lh, 6);
      ctx.fill();
      ctx.fillStyle = isTarget ? "#0f172a" : pal.labelText;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(opts.label, x + w / 2, ly + lh / 2 + 0.5);
      ctx.textBaseline = "alphabetic";
    }
  }

  function drawBuildings(pal) {
    drawTree(0.55 * CELL, 2.3 * CELL, 0.95, pal);
    drawTree(0.55 * CELL, 5.2 * CELL, 1.05, pal);
    drawTree(12.9 * CELL, 2.8 * CELL, 1.0, pal);
    drawTree(12.9 * CELL, 5.4 * CELL, 0.9, pal);
    drawTree(10.55 * CELL, 4.15 * CELL, 0.85, pal);
    drawTree(12.35 * CELL, 4.15 * CELL, 0.85, pal);

    drawBuilding({ key: "hospital", x: 1.15 * CELL, y: 0.28 * CELL, w: 1.85 * CELL, h: 1.15 * CELL, body: "#e0f2fe", roof: "#0284c7", label: "HOSPITAL", badge: "cross" }, pal);
    drawBuilding({ key: "train", x: 4.05 * CELL, y: 0.3 * CELL, w: 2.25 * CELL, h: 1.1 * CELL, body: "#fca5a5", roof: "#991b1b", label: "TRAIN STATION" }, pal);
    drawBuilding({ key: "hotel", x: 9.25 * CELL, y: 0.28 * CELL, w: 2.1 * CELL, h: 1.15 * CELL, body: "#fde68a", roof: "#b45309", label: "HOTEL" }, pal);

    drawBuilding({ key: "parking", x: 1.1 * CELL, y: 3.18 * CELL, w: 1.75 * CELL, h: 1.18 * CELL, body: "#94a3b8", roof: "#475569", label: "PARKING LOT" }, pal);
    drawBuilding({ key: "bank", x: 3.35 * CELL, y: 3.25 * CELL, w: 1.55 * CELL, h: 1.12 * CELL, body: "#e2d4b7", roof: "#785a32", label: "BANK", style: "gable" }, pal);
    drawBuilding({ key: "gym", x: 6.3 * CELL, y: 3.25 * CELL, w: 1.5 * CELL, h: 1.12 * CELL, body: "#e2e8f0", roof: "#475569", label: "GYM" }, pal);
    drawBuilding({ key: "school", x: 10.55 * CELL, y: 2.55 * CELL, w: 1.75 * CELL, h: 1.15 * CELL, body: "#fed7aa", roof: "#9a3412", label: "SCHOOL", style: "gable" }, pal);

    drawBuilding({ key: "factory", x: 1.1 * CELL, y: 6.22 * CELL, w: 1.85 * CELL, h: 1.2 * CELL, body: "#64748b", roof: "#334155", label: "FACTORY" }, pal);
    drawBuilding({ key: "restaurant", x: 3.35 * CELL, y: 6.3 * CELL, w: 1.5 * CELL, h: 1.12 * CELL, body: "#ffedd5", roof: "#b45309", label: "ITALIAN REST.", style: "gable", badge: "awning" }, pal);
    drawBuilding({ key: "theater", x: 5.3 * CELL, y: 6.26 * CELL, w: 1.75 * CELL, h: 1.14 * CELL, body: "#fef3c7", roof: "#7c3aed", label: "MOVIE THEATER" }, pal);
    drawBuilding({ key: "supermarket", x: 8.2 * CELL, y: 6.22 * CELL, w: 1.85 * CELL, h: 1.16 * CELL, body: "#dcfce7", roof: "#15803d", label: "SUPERMARKET" }, pal);
    drawBuilding({ key: "bookstore", x: 10.45 * CELL, y: 6.28 * CELL, w: 1.68 * CELL, h: 1.14 * CELL, body: "#dbeafe", roof: "#1d4ed8", label: "BOOK STORE", style: "gable" }, pal);
  }

  function drawHighlight() {
    if (!currentDest || successShown) return;
    var d = destinations[currentDest];
    var x = d.col * CELL + CELL / 2;
    var y = d.row * CELL + CELL / 2;
    var pulse = Math.sin(performance.now() / 220);

    ctx.save();
    ctx.fillStyle = "rgba(251, 191, 36, 0.22)";
    ctx.beginPath();
    ctx.arc(x, y, 28 + pulse * 3, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#fbbf24";
    ctx.lineWidth = 3;
    ctx.setLineDash([7, 5]);
    ctx.beginPath();
    ctx.arc(x, y, 24 + pulse * 2.5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    var pinY = y - 22 + pulse * 3.5;
    ctx.fillStyle = "#f59e0b";
    ctx.beginPath();
    ctx.arc(x, pinY, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(x, pinY, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawBob() {
    var x = player.pixelX;
    var y = player.pixelY;
    var bobY = player.moving ? Math.sin(player.anim * 0.42) * 2.6 : 0;
    var swing = player.moving ? Math.sin(player.anim * 0.36) * 6 : 0;

    ctx.save();
    ctx.translate(x, y + bobY);

    ctx.save();
    ctx.rotate(player.dir * Math.PI / 2);
    var grad = ctx.createRadialGradient(0, -10, 4, 0, -46, 44);
    grad.addColorStop(0, "rgba(251, 191, 36, 0.42)");
    grad.addColorStop(1, "rgba(251, 191, 36, 0)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-22, -52);
    ctx.lineTo(22, -52);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    ctx.fillStyle = "rgba(0,0,0,0.32)";
    ctx.beginPath();
    ctx.ellipse(0, 22, 14, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#2563eb";
    ctx.lineWidth = 5.5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-6, 8);
    ctx.lineTo(-6 + swing, 20);
    ctx.moveTo(6, 8);
    ctx.lineTo(6 - swing, 20);
    ctx.stroke();

    ctx.fillStyle = "#5a3a1a";
    roundRect(-10, 17, 9, 6, 2);
    ctx.fill();
    roundRect(1, 17, 9, 6, 2);
    ctx.fill();

    ctx.fillStyle = "#1e293b";
    roundRect(-12, -8, 24, 18, 5);
    ctx.fill();
    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = "#f8fafc";
    roundRect(-7, -6, 14, 10, 3);
    ctx.fill();

    ctx.fillStyle = "#f5d0a9";
    ctx.beginPath();
    ctx.arc(0, -16, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#1e293b";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = "#2a1a0a";
    ctx.beginPath();
    ctx.arc(0, -20, 10.5, Math.PI, 0);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(-8.5, -16, 3.8, 6.8, -0.3, 0, Math.PI * 2);
    ctx.ellipse(8.5, -16, 3.8, 6.8, 0.3, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#0f172a";
    ctx.beginPath();
    ctx.arc(-4, -17, 1.9, 0, Math.PI * 2);
    ctx.arc(4, -17, 1.9, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(0, -14, 3.8, 0.2, Math.PI - 0.2);
    ctx.stroke();

    ctx.save();
    ctx.rotate(player.dir * Math.PI / 2);
    ctx.fillStyle = "#fbbf24";
    ctx.beginPath();
    ctx.moveTo(0, -35);
    ctx.lineTo(-8, -24);
    ctx.lineTo(8, -24);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.restore();

    ctx.restore();
  }

  function drawBubble() {
    if (bubble.timer <= 0 || !bubble.text) return;
    ctx.save();
    ctx.globalAlpha = bubble.alpha;
    ctx.font = '700 13px "Plus Jakarta Sans", sans-serif';
    var tw = ctx.measureText(bubble.text).width;
    var bw = Math.min(270, Math.max(90, tw + 26));
    var bh = 34;
    var px = player.pixelX;
    var py = player.pixelY - 46;
    var bx = Math.max(12, Math.min(WORLD_W - bw - 12, px - bw / 2));
    var by = Math.max(12, py - bh);
    var tipX = Math.max(bx + 14, Math.min(bx + bw - 14, px));

    ctx.fillStyle = "#ffffff";
    roundRect(bx, by, bw, bh, 11);
    ctx.fill();
    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = 1.8;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(tipX - 6, by + bh);
    ctx.lineTo(tipX, by + bh + 9);
    ctx.lineTo(tipX + 6, by + bh);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#0f172a";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(bubble.text, bx + bw / 2, by + bh / 2);
    ctx.restore();
  }

  function drawParticles() {
    for (var i = particles.length - 1; i >= 0; i--) {
      var p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.13;
      p.life -= 0.018;
      if (p.life <= 0) {
        particles.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.globalAlpha = p.life;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  // Screen-space Compass Rose (always crisp at top-right of map)
  function drawCompassScreen() {
    var compact = viewW < 500;
    var half = compact ? 24 : 31;
    var cx = viewW - half - 10;
    var cy = half + 10;

    ctx.save();
    ctx.fillStyle = "rgba(15, 23, 42, 0.8)";
    roundRect(cx - half, cy - half, half * 2, half * 2, 12);
    ctx.fill();
    ctx.strokeStyle = "rgba(251, 191, 36, 0.78)";
    ctx.lineWidth = 1.6;
    ctx.stroke();

    ctx.fillStyle = "#fbbf24";
    ctx.font = compact ? '700 8.5px "Plus Jakarta Sans", sans-serif' : '700 9.5px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = "center";
    var offset = compact ? 15 : 20;
    ctx.fillText("N", cx, cy - offset + 1);
    ctx.fillText("E", cx + offset, cy + 3);
    ctx.fillText("S", cx, cy + offset + 4);
    ctx.fillText("W", cx - offset, cy + 3);

    ctx.translate(cx, cy);
    ctx.rotate(player.dir * Math.PI / 2);
    ctx.fillStyle = "#ef4444";
    ctx.beginPath();
    ctx.moveTo(0, compact ? -10 : -13);
    ctx.lineTo(compact ? -4.5 : -5.5, compact ? 5 : 6.5);
    ctx.lineTo(compact ? 4.5 : 5.5, compact ? 5 : 6.5);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Screen-space Target Edge Indicator when Destination is off-screen in Follow mode
  function drawOffscreenTargetArrow() {
    if (cameraMode !== "follow" || !currentDest || successShown) return;
    var d = destinations[currentDest];
    var tx = d.col * CELL + CELL / 2;
    var ty = d.row * CELL + CELL / 2;

    var sx = viewW / 2 + (tx - cam.x) * cam.scale;
    var sy = viewH / 2 + (ty - cam.y) * cam.scale;
    var pad = 26;

    if (sx >= pad && sx <= viewW - pad && sy >= pad && sy <= viewH - pad) {
      return; // On screen already
    }

    var ang = Math.atan2(sy - viewH / 2, sx - viewW / 2);
    var cos = Math.cos(ang);
    var sin = Math.sin(ang);
    var maxX = viewW / 2 - 26;
    var maxY = viewH / 2 - 26;
    var tX = cos !== 0 ? Math.abs(maxX / cos) : Infinity;
    var tY = sin !== 0 ? Math.abs(maxY / sin) : Infinity;
    var dist = Math.min(tX, tY);
    var ix = viewW / 2 + cos * dist;
    var iy = viewH / 2 + sin * dist;

    ctx.save();
    ctx.translate(ix, iy);
    ctx.rotate(ang);
    ctx.fillStyle = "#f59e0b";
    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(13, 0);
    ctx.lineTo(-9, -8);
    ctx.lineTo(-5, 0);
    ctx.lineTo(-9, 8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  function ease(t) {
    return t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
  }

  function update(dt) {
    if (gameActive && !successShown) {
      missionElapsedMs = Math.max(0, performance.now() - missionStartTime);
      if (hudTimer) hudTimer.textContent = formatMs(missionElapsedMs);
    }

    if (bubble.timer > 0) {
      bubble.timer -= dt;
      bubble.alpha = Math.min(1, bubble.timer * 2);
      if (bubble.timer <= 0) bubble.text = "";
    }

    if (player.moving) {
      player.progress += dt * 2.55;
      player.anim += dt * 60;
      if (player.progress >= 1) {
        player.progress = 1;
        player.moving = false;
        player.col = player._pc;
        player.row = player._pr;
        player.pixelX = player.targetX;
        player.pixelY = player.targetY;
        routeHistory.push({ col: player.col, row: player.row });
        checkArrival();
        if (!successShown) {
          setStatus("Moved forward · facing " + dirName(player.dir) + ".", isListening ? "listening" : "");
          queueCooldown = 0.08;
        }
      } else {
        var sx = player.col * CELL + CELL / 2;
        var sy = player.row * CELL + CELL / 2;
        var t = ease(player.progress);
        player.pixelX = sx + (player.targetX - sx) * t;
        player.pixelY = sy + (player.targetY - sy) * t;
      }
    } else {
      player.pixelX = player.col * CELL + CELL / 2;
      player.pixelY = player.row * CELL + CELL / 2;
      if (queueCooldown > 0) {
        queueCooldown -= dt;
      } else if (commandQueue.length > 0) {
        processNextQueuedCommand();
      }
    }

    updateCamera(dt);
  }

  function draw() {
    var pal = palette();
    ctx.fillStyle = pal.grass;
    ctx.fillRect(0, 0, viewW, viewH);

    ctx.save();
    ctx.translate(viewW / 2, viewH / 2);
    ctx.scale(cam.scale, cam.scale);
    ctx.translate(-cam.x, -cam.y);

    drawBackground(pal);
    drawRoads(pal);
    drawRouteTrail();
    drawBuildings(pal);
    drawHighlight();
    drawBob();
    drawBubble();
    drawParticles();

    ctx.restore();

    drawOffscreenTargetArrow();
    drawCompassScreen();
  }

  var lastFrame = performance.now();
  function loop(now) {
    var dt = Math.min((now - lastFrame) / 1000, 0.05);
    lastFrame = now;
    update(dt);
    draw();
    requestAnimationFrame(loop);
  }

  window.addEventListener("resize", function () {
    if (document.getElementById("game-screen").classList.contains("active")) {
      resize();
    }
  });

  resize();
  setupSpeech();
  refreshBestSummary();
  requestAnimationFrame(loop);
})();
