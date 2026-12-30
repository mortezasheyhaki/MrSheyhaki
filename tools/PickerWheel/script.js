/**
 * Picker Wheel — TV-friendly classroom tool
 * Large labels, big result, used lockout, drag spin
 */
(function () {
  "use strict";

  var STORAGE_KEY = "picker-wheel-items-v2";
  var COLORS = [
    "#ef4444", "#f59e0b", "#10b981", "#3b82f6", "#8b5cf6",
    "#ec4899", "#14b8a6", "#f97316", "#6366f1", "#06b6d4",
    "#a855f7", "#eab308", "#22c55e", "#e11d48", "#0ea5e9"
  ];

  var items = [];
  var rotation = 0;
  var isSpinning = false;
  var lastIndex = -1;
  var logicalSize = 500;

  var canvas = document.getElementById("wheel");
  var ctx = canvas.getContext("2d");
  var spinBtn = document.getElementById("spinBtn");
  var markUsedBtn = document.getElementById("markUsedBtn");
  var resetUsedBtn = document.getElementById("resetUsedBtn");
  var itemList = document.getElementById("itemList");
  var itemCountEl = document.getElementById("itemCount");
  var usedCountEl = document.getElementById("usedCount");
  var addForm = document.getElementById("addForm");
  var itemInput = document.getElementById("itemInput");
  var addManyBtn = document.getElementById("addManyBtn");
  var shuffleBtn = document.getElementById("shuffleBtn");
  var clearBtn = document.getElementById("clearBtn");
  var resultOverlay = document.getElementById("resultOverlay");
  var resultCard = resultOverlay ? resultOverlay.querySelector(".result-card") : null;
  var resultPhoto = document.getElementById("resultPhoto");
  var resultWord = document.getElementById("resultWord");
  var overlayMarkBtn = document.getElementById("overlayMarkBtn");
  var overlayCloseBtn = document.getElementById("overlayCloseBtn");
  var photoInput = document.getElementById("photoInput");
  var draftPhoto = document.getElementById("draftPhoto");
  var draftPhotoImg = document.getElementById("draftPhotoImg");
  var draftPhotoClear = document.getElementById("draftPhotoClear");
  var muteBtn = document.getElementById("muteBtn");
  var muteIcon = document.getElementById("muteIcon");
  var muteLabel = document.getElementById("muteLabel");

  // Pending draft photo when user picks 1 image to pair with a name
  var pendingPhoto = null; // { dataUrl, fallbackName }

  /* ---------- Sound effects (Web Audio API, zero external files) ---------- */
  var MUTE_KEY = "picker-wheel-muted-v1";
  var isMuted = false;
  var audioCtx = null;
  var lastTickAt = 0;
  var lastTickIndex = -1;

  try {
    isMuted = localStorage.getItem(MUTE_KEY) === "1";
  } catch (e) {}

  function updateMuteUI() {
    if (!muteBtn) return;
    muteBtn.classList.toggle("is-muted", isMuted);
    muteBtn.setAttribute("aria-pressed", isMuted ? "true" : "false");
    if (muteIcon) muteIcon.textContent = isMuted ? "🔇" : "🔊";
    if (muteLabel) muteLabel.textContent = isMuted ? "Muted" : "Sound on";
  }

  function ensureAudioCtx() {
    if (isMuted) return null;
    try {
      if (!audioCtx) {
        var Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return null;
        audioCtx = new Ctx();
      }
      if (audioCtx.state === "suspended") {
        audioCtx.resume().catch(function () {});
      }
      return audioCtx;
    } catch (e) {
      return null;
    }
  }

  function playTone(freq, endFreq, duration, type, volume, delay) {
    var ctxA = ensureAudioCtx();
    if (!ctxA) return;
    try {
      var t = ctxA.currentTime + (delay || 0);
      var osc = ctxA.createOscillator();
      var gain = ctxA.createGain();
      osc.type = type || "triangle";
      osc.frequency.setValueAtTime(freq, t);
      if (endFreq && endFreq !== freq) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), t + duration);
      }
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(volume || 0.08, t + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
      osc.connect(gain);
      gain.connect(ctxA.destination);
      osc.start(t);
      osc.stop(t + duration + 0.02);
    } catch (e) {}
  }

  function playTick(speedFactor) {
    if (isMuted) return;
    var now = performance.now();
    if (now - lastTickAt < 34) return;
    lastTickAt = now;
    var s = Math.max(0, Math.min(1, speedFactor == null ? 0.5 : speedFactor));
    // Crisp wooden peg click — higher pitch & slightly brighter at faster spin speeds
    playTone(540 + s * 220, 200 + s * 60, 0.045, "triangle", 0.065 + s * 0.035, 0);
  }

  function checkSliceTick(speedFactor) {
    if (items.length < 2) return;
    var idx = indexAtPointer();
    if (idx !== lastTickIndex) {
      lastTickIndex = idx;
      playTick(speedFactor);
      if (window.MSHaptics && typeof window.MSHaptics.tap === "function") window.MSHaptics.tap();
      else if (navigator && typeof navigator.vibrate === "function") { try { navigator.vibrate(6); } catch (e) {} }
    }
  }

  function playWin() {
    if (window.MSHaptics && typeof window.MSHaptics.win === "function") window.MSHaptics.win();
    else if (navigator && typeof navigator.vibrate === "function") { try { navigator.vibrate([22, 35, 22]); } catch (e) {} }
    if (isMuted) return;
    // Warm cheerful major triad chime: C5 -> E5 -> G5 -> C6
    var notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach(function (f, i) {
      playTone(f, f * 1.003, i === 3 ? 0.55 : 0.28, "triangle", i === 3 ? 0.11 : 0.08, i * 0.085);
    });
  }

  function playMarkUsed() {
    if (isMuted) return;
    playTone(440, 330, 0.11, "sine", 0.07, 0);
    playTone(330, 220, 0.14, "sine", 0.06, 0.08);
  }

  function playAdd() {
    if (isMuted) return;
    playTone(520, 680, 0.075, "sine", 0.055, 0);
  }

  function playShuffle() {
    if (isMuted) return;
    playTone(340, 500, 0.06, "triangle", 0.05, 0);
    playTone(460, 660, 0.07, "triangle", 0.05, 0.055);
  }

  if (muteBtn) {
    updateMuteUI();
    muteBtn.addEventListener("click", function () {
      isMuted = !isMuted;
      try { localStorage.setItem(MUTE_KEY, isMuted ? "1" : "0"); } catch (e) {}
      updateMuteUI();
      if (!isMuted) playAdd();
    });
  }

  /* ---------- IndexedDB image store (local browser, high capacity) ---------- */
  var IMG_DB_NAME = "picker-wheel-media-v1";
  var IMG_STORE = "images";
  var imgDbPromise = null;
  var imgCache = {}; // { [imageId]: { dataUrl, img, ready } }

  function openImgDb() {
    if (imgDbPromise) return imgDbPromise;
    imgDbPromise = new Promise(function (resolve) {
      if (!window.indexedDB) { resolve(null); return; }
      try {
        var req = indexedDB.open(IMG_DB_NAME, 1);
        req.onupgradeneeded = function () {
          var db = req.result;
          if (!db.objectStoreNames.contains(IMG_STORE)) db.createObjectStore(IMG_STORE);
        };
        req.onsuccess = function () { resolve(req.result); };
        req.onerror = function () { resolve(null); };
      } catch (e) { resolve(null); }
    });
    return imgDbPromise;
  }

  function newImageId() {
    return "img_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 8);
  }

  function cacheDataUrl(imageId, dataUrl, onLoad) {
    if (!imageId || !dataUrl) return;
    var entry = imgCache[imageId];
    if (entry && entry.dataUrl === dataUrl) {
      if (entry.ready && onLoad) onLoad(entry.img);
      return;
    }
    var im = new Image();
    entry = { dataUrl: dataUrl, img: im, ready: false };
    imgCache[imageId] = entry;
    im.onload = function () {
      entry.ready = true;
      if (onLoad) onLoad(im);
      if (!isSpinning) drawWheel();
    };
    im.src = dataUrl;
  }

  function putImage(imageId, dataUrl) {
    cacheDataUrl(imageId, dataUrl);
    return openImgDb().then(function (db) {
      if (!db) return false;
      return new Promise(function (resolve) {
        try {
          var tx = db.transaction(IMG_STORE, "readwrite");
          tx.objectStore(IMG_STORE).put(dataUrl, imageId);
          tx.oncomplete = function () { resolve(true); };
          tx.onerror = function () { resolve(false); };
        } catch (e) { resolve(false); }
      });
    });
  }

  function fetchImage(imageId) {
    if (!imageId) return Promise.resolve(null);
    if (imgCache[imageId] && imgCache[imageId].dataUrl) {
      return Promise.resolve(imgCache[imageId].dataUrl);
    }
    return openImgDb().then(function (db) {
      if (!db) return null;
      return new Promise(function (resolve) {
        try {
          var tx = db.transaction(IMG_STORE, "readonly");
          var req = tx.objectStore(IMG_STORE).get(imageId);
          req.onsuccess = function () {
            var val = req.result || null;
            if (val) cacheDataUrl(imageId, val);
            resolve(val);
          };
          req.onerror = function () { resolve(null); };
        } catch (e) { resolve(null); }
      });
    });
  }

  function deleteImageFromDb(imageId) {
    if (!imageId) return;
    delete imgCache[imageId];
    openImgDb().then(function (db) {
      if (!db) return;
      try {
        var tx = db.transaction(IMG_STORE, "readwrite");
        tx.objectStore(IMG_STORE).delete(imageId);
      } catch (e) {}
    });
  }

  function isImageUsedAnywhere(imageId) {
    for (var i = 0; i < items.length; i++) {
      if (items[i].imageId === imageId) return true;
    }
    for (var j = 0; j < lists.length; j++) {
      var arr = lists[j].items || [];
      for (var k = 0; k < arr.length; k++) {
        if (arr[k] && typeof arr[k] === "object" && arr[k].imageId === imageId) return true;
      }
    }
    return false;
  }

  function gcImage(imageId) {
    if (imageId && !isImageUsedAnywhere(imageId)) deleteImageFromDb(imageId);
  }

  function preloadItemImages() {
    var ids = [];
    items.forEach(function (it) {
      if (it.imageId) {
        if (it.imageData) cacheDataUrl(it.imageId, it.imageData);
        else ids.push(it.imageId);
      }
    });
    if (!ids.length) return;
    Promise.all(ids.map(fetchImage)).then(function () {
      renderList();
      if (!isSpinning) drawWheel();
    });
  }

  function compressImageFile(file) {
    return new Promise(function (resolve, reject) {
      var reader = new FileReader();
      reader.onerror = function () { reject(new Error("read failed")); };
      reader.onload = function () {
        var img = new Image();
        img.onerror = function () { reject(new Error("invalid image")); };
        img.onload = function () {
          var maxSide = 360;
          var w = img.naturalWidth || img.width;
          var h = img.naturalHeight || img.height;
          if (!w || !h) { reject(new Error("empty image")); return; }
          var scale = Math.min(1, maxSide / Math.max(w, h));
          var tw = Math.max(1, Math.round(w * scale));
          var th = Math.max(1, Math.round(h * scale));
          var off = document.createElement("canvas");
          off.width = tw;
          off.height = th;
          var octx = off.getContext("2d");
          octx.drawImage(img, 0, 0, tw, th);
          var url = off.toDataURL("image/webp", 0.82);
          if (!url || url.indexOf("data:image/webp") !== 0) {
            url = off.toDataURL("image/jpeg", 0.82);
          }
          resolve(url);
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  function nameFromFilename(filename) {
    var base = String(filename || "Picture").replace(/\.[^/.]+$/, "");
    base = base.replace(/[_-]+/g, " ").replace(/\s+/g, " ").trim();
    if (!base) return "Picture";
    return base.replace(/\b\w/g, function (c) { return c.toUpperCase(); }).slice(0, 60);
  }

  function setDraftPhoto(dataUrl, fallbackName) {
    if (!dataUrl) {
      pendingPhoto = null;
      if (draftPhoto) draftPhoto.hidden = true;
      if (draftPhotoImg) draftPhotoImg.removeAttribute("src");
      return;
    }
    pendingPhoto = { dataUrl: dataUrl, fallbackName: fallbackName || "Picture" };
    if (draftPhotoImg) draftPhotoImg.src = dataUrl;
    if (draftPhoto) draftPhoto.hidden = false;
  }

  function getItemImageUrl(it) {
    if (!it || !it.imageId) return null;
    if (imgCache[it.imageId] && imgCache[it.imageId].dataUrl) return imgCache[it.imageId].dataUrl;
    if (it.imageData) return it.imageData;
    return null;
  }

  function normalizeLoadedItem(x) {
    if (typeof x === "string") return { text: x, used: false, imageId: null, photoPath: null };
    if (!x || typeof x !== "object") return null;
    return {
      text: String(x.text || ""),
      used: !!x.used,
      imageId: x.imageId ? String(x.imageId) : null,
      photoPath: x.photoPath ? String(x.photoPath) : null,
      imageData: x.imageData ? String(x.imageData) : undefined
    };
  }

  function save() {
    var serial = items.map(function (it) {
      var obj = { text: it.text, used: !!it.used };
      if (it.imageId) obj.imageId = it.imageId;
      if (it.photoPath) obj.photoPath = it.photoPath;
      if (it.imageData) obj.imageData = it.imageData;
      return obj;
    });
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(serial)); } catch (e) {}
    if (listSelect) renderLists();
  }

  function load() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length) {
          items = parsed.map(normalizeLoadedItem).filter(function (x) { return x && x.text; });
          preloadItemImages();
          return;
        }
      }
    } catch (e) {}
    try {
      var old = localStorage.getItem("picker-wheel-items");
      if (old) {
        var arr = JSON.parse(old);
        if (Array.isArray(arr)) {
          items = arr.map(function (s) { return { text: String(s), used: false, imageId: null }; });
          save();
        }
      }
    } catch (e2) {}
  }

  function activeItems() {
    return items.filter(function (it) { return !it.used; });
  }

  function updateEmptyClass() {
    var stage = document.querySelector(".stage");
    if (stage) stage.classList.toggle("is-empty", items.length < 1);
  }

  function updateUsedCount() {
    updateEmptyClass();
    var used = items.filter(function (x) { return x.used; }).length;
    var active = items.length - used;
    usedCountEl.textContent = used
      ? used + " used · " + active + " still available"
      : active + " available";
    spinBtn.disabled = isSpinning || active < 1;
    resetUsedBtn.disabled = used < 1;
  }

  // Splits text into lines that fit maxW at the current ctx.font. Honours line breaks you typed.
  function wrapToWidth(text, maxW) {
    var out = [];
    String(text).split("\n").forEach(function (para) {
      var words = para.split(/\s+/).filter(Boolean);
      if (!words.length) { out.push(""); return; }
      var cur = words[0];
      for (var i = 1; i < words.length; i++) {
        var trial = cur + " " + words[i];
        if (ctx.measureText(trial).width <= maxW) cur = trial;
        else { out.push(cur); cur = words[i]; }
      }
      out.push(cur);
    });
    return out;
  }

  // Picks the largest font size where the wrapped label fits the slice. Smaller sizes are tried only when needed.
  function fitLabel(text, maxW, maxBlockH, fontMax) {
    var px = fontMax;
    for (; px >= 12; px--) {
      ctx.font = "800 " + px + "px \"Plus Jakarta Sans\", system-ui, sans-serif";
      var lines = wrapToWidth(text, maxW);
      var fitsWidth = lines.every(function (l) { return ctx.measureText(l).width <= maxW; });
      var fitsHeight = lines.length * px * 1.2 <= maxBlockH;
      if (fitsWidth && fitsHeight) return { px: px, lines: lines };
    }
    ctx.font = "800 12px \"Plus Jakarta Sans\", system-ui, sans-serif";
    var fallback = wrapToWidth(text, maxW).slice(0, 3);
    return { px: 12, lines: fallback };
  }

  function drawWheel() {
    var size = logicalSize;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, size, size);

    var cx = size / 2;
    var cy = size / 2;
    var radius = size / 2 - 4;
    var n = items.length;

    // Empty: plain circle only — no text (hub is CSS, hint is HTML)
    if (n < 1) {
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.fillStyle = "#e5e7eb";
      ctx.fill();
      return;
    }

    var arc = (Math.PI * 2) / n;
    var startBase = -Math.PI / 2 + (rotation * Math.PI) / 180;

    for (var i = 0; i < n; i++) {
      var start = startBase + i * arc;
      var end = start + arc;
      var used = items[i].used;

      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, radius, start, end);
      ctx.closePath();
      ctx.fillStyle = used ? "#9ca3af" : COLORS[i % COLORS.length];
      ctx.globalAlpha = used ? 0.4 : 1;
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.strokeStyle = "rgba(255,255,255,0.9)";
      ctx.lineWidth = 3;
      ctx.stroke();

      var mid = start + arc / 2;
      var label = items[i].text;
      var imgEntry = items[i].imageId ? imgCache[items[i].imageId] : null;
      var hasPhoto = Boolean(imgEntry && imgEntry.ready && imgEntry.img);

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(mid);
      var ang = ((mid % (Math.PI * 2)) + Math.PI * 3) % (Math.PI * 2) - Math.PI;
      var flip = ang > Math.PI / 2 || ang < -Math.PI / 2;
      if (flip) ctx.rotate(Math.PI);

      if (hasPhoto) {
        var outerR = radius * 0.72;
        var arcSpanAtImg = arc * outerR;
        var imgR = Math.max(12, Math.min(radius * 0.165, arcSpanAtImg * 0.42));
        var imgX = flip ? -outerR : outerR;

        // Draw circular photo medallion with crisp white frame
        ctx.save();
        ctx.globalAlpha = used ? 0.35 : 1;
        ctx.beginPath();
        ctx.arc(imgX, 0, imgR, 0, Math.PI * 2);
        ctx.closePath();
        ctx.fillStyle = "#ffffff";
        ctx.fill();
        ctx.clip();

        var iw = imgEntry.img.naturalWidth || imgEntry.img.width;
        var ih = imgEntry.img.naturalHeight || imgEntry.img.height;
        var side = Math.min(iw, ih);
        var sx = (iw - side) / 2;
        var sy = (ih - side) / 2;
        ctx.drawImage(imgEntry.img, sx, sy, side, side, imgX - imgR, -imgR, imgR * 2, imgR * 2);
        ctx.restore();

        ctx.beginPath();
        ctx.arc(imgX, 0, imgR, 0, Math.PI * 2);
        ctx.strokeStyle = used ? "rgba(255,255,255,0.45)" : "#ffffff";
        ctx.lineWidth = Math.max(2, Math.min(4, imgR * 0.1));
        ctx.stroke();

        // Draw crisp name tucked cleanly inside the inner slice space
        var textSpace = Math.max(40, outerR - imgR - radius * 0.19);
        var textCenter = (outerR - imgR + radius * 0.17) / 2;
        var textX = flip ? -textCenter : textCenter;
        var fontMaxP = Math.min(26, Math.max(12, Math.floor(radius / (n > 20 ? 12 : n > 12 ? 9.5 : 7.2))));
        var arcLenP = arc * textCenter;
        var layoutP = fitLabel(label, textSpace, Math.min(arcLenP * 0.78, imgR * 1.4), fontMaxP);
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.font = "800 " + layoutP.px + "px \"Plus Jakarta Sans\", system-ui, sans-serif";
        ctx.fillStyle = used ? "rgba(255,255,255,0.45)" : "#ffffff";
        ctx.shadowColor = "rgba(0,0,0,0.4)";
        ctx.shadowBlur = 4;
        var lineHP = layoutP.px * 1.15;
        var topP = -((layoutP.lines.length - 1) * lineHP) / 2;
        for (var kp = 0; kp < layoutP.lines.length; kp++) {
          ctx.fillText(layoutP.lines[kp], textX, topP + kp * lineHP);
        }
      } else {
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        var maxW = radius * 0.55;
        var fontMax = Math.min(44, Math.max(18, Math.floor(radius / (n > 24 ? 9 : n > 16 ? 7 : n > 10 ? 5.2 : 4))));
        var arcLen = arc * (radius * 0.62);
        var maxBlockH = Math.min(arcLen * 0.8, radius * 0.6);
        var layout = fitLabel(label, maxW, maxBlockH, fontMax);
        ctx.font = "800 " + layout.px + "px \"Plus Jakarta Sans\", system-ui, sans-serif";
        ctx.fillStyle = used ? "rgba(255,255,255,0.45)" : "#ffffff";
        ctx.shadowColor = "rgba(0,0,0,0.3)";
        ctx.shadowBlur = 4;
        var textR = flip ? -(radius * 0.62) : radius * 0.62;
        var lineH = layout.px * 1.2;
        var top = -((layout.lines.length - 1) * lineH) / 2;
        for (var k = 0; k < layout.lines.length; k++) {
          ctx.fillText(layout.lines[k], textR, top + k * lineH);
        }
      }
      ctx.restore();
    }

    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(15,23,42,0.1)";
    ctx.lineWidth = 8;
    ctx.stroke();
  }

  function setupCanvas() {
    var wrap = document.querySelector(".wheel-wrap");
    var max = 500;
    if (wrap) {
      var r = wrap.getBoundingClientRect();
      max = Math.floor(Math.min(r.width || 500, r.height || 500));
    }
    if (!max || max < 200) max = Math.min(500, window.innerWidth - 48);
    max = Math.max(260, Math.min(max, 520));
    logicalSize = max;

    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.style.width = max + "px";
    canvas.style.height = max + "px";
    canvas.width = Math.round(max * dpr);
    canvas.height = Math.round(max * dpr);
    drawWheel();
  }

  function renderList() {
    itemList.innerHTML = "";
    items.forEach(function (it, i) {
      var li = document.createElement("li");
      li.className = "item-row" + (it.used ? " is-used" : "");

      var swatch = document.createElement("span");
      swatch.className = "swatch";
      swatch.style.background = it.used ? "#9ca3af" : COLORS[i % COLORS.length];

      var thumbBtn = document.createElement("button");
      thumbBtn.type = "button";
      thumbBtn.className = "item-thumb-btn";
      var thumbUrl = getItemImageUrl(it);
      if (thumbUrl) {
        var imgEl = document.createElement("img");
        imgEl.src = thumbUrl;
        imgEl.alt = it.text;
        thumbBtn.appendChild(imgEl);
        thumbBtn.title = "Change picture";
      } else {
        thumbBtn.textContent = "📷";
        thumbBtn.title = "Add a picture";
      }
      thumbBtn.setAttribute("aria-label", (thumbUrl ? "Change picture for " : "Add picture for ") + it.text);
      thumbBtn.addEventListener("click", function () {
        pickPhotoForItem(i);
      });

      var text = document.createElement("span");
      text.className = "item-text";
      text.textContent = it.text;
      text.classList.toggle("is-multiline", it.text.indexOf("\n") !== -1);
      text.title = "Click to rename";
      text.addEventListener("click", function () {
        var next = prompt("Rename item", it.text);
        if (next == null) return;
        next = next.trim();
        if (!next) return;
        items[i].text = next;
        save();
        renderList();
        drawWheel();
      });

      var rowKids = [swatch, thumbBtn, text];
      if (it.imageId) {
        var rmPic = document.createElement("button");
        rmPic.type = "button";
        rmPic.className = "item-photo-clear";
        rmPic.textContent = "No pic";
        rmPic.title = "Remove picture";
        rmPic.addEventListener("click", function () {
          var oldId = items[i].imageId;
          items[i].imageId = null;
          items[i].photoPath = null;
          delete items[i].imageData;
          save();
          gcImage(oldId);
          renderList();
          drawWheel();
        });
        rowKids.push(rmPic);
      }

      var toggle = document.createElement("button");
      toggle.type = "button";
      toggle.className = "item-toggle";
      toggle.textContent = it.used ? "Restore" : "Use";
      toggle.addEventListener("click", function () {
        items[i].used = !items[i].used;
        save();
        renderList();
        drawWheel();
        updateUsedCount();
      });

      var remove = document.createElement("button");
      remove.type = "button";
      remove.className = "item-remove";
      remove.setAttribute("aria-label", "Remove");
      remove.textContent = "×";
      remove.addEventListener("click", function () {
        var oldId = items[i].imageId;
        items.splice(i, 1);
        save();
        gcImage(oldId);
        renderList();
        setupCanvas();
        updateUsedCount();
      });

      rowKids.push(toggle, remove);
      li.append.apply(li, rowKids);
      itemList.appendChild(li);
    });
    itemCountEl.textContent = String(items.length);
    updateUsedCount();
  }

  function indexAtPointer() {
    var n = items.length;
    if (n < 1) return -1;
    var deg = ((rotation % 360) + 360) % 360;
    var slice = 360 / n;
    return Math.floor(((360 - deg) % 360) / slice) % n;
  }

  function pulseWheel(done) {
    var wrap = document.querySelector(".wheel-wrap");
    if (!wrap) { if (done) done(); return; }
    wrap.classList.remove("is-settle");
    void wrap.offsetWidth;
    wrap.classList.add("is-settle");
    setTimeout(function () {
      wrap.classList.remove("is-settle");
      if (done) done();
    }, 420);
  }

  function burstConfetti() {
    var layer = document.getElementById("confettiLayer");
    if (!layer) return;
    layer.innerHTML = "";
    var colors = ["#a78bfa", "#f472b6", "#34d399", "#fbbf24", "#60a5fa", "#f87171"];
    for (var i = 0; i < 48; i++) {
      var p = document.createElement("span");
      p.className = "confetti-piece";
      p.style.left = 40 + Math.random() * 20 + "%";
      p.style.top = 35 + Math.random() * 15 + "%";
      p.style.background = colors[i % colors.length];
      p.style.setProperty("--dx", Math.random() * 360 - 180 + "px");
      p.style.setProperty("--dy", Math.random() * 280 + 80 + "px");
      p.style.setProperty("--rot", Math.random() * 720 - 360 + "deg");
      p.style.setProperty("--delay", Math.random() * 0.15 + "s");
      p.style.setProperty("--size", 6 + Math.random() * 8 + "px");
      layer.appendChild(p);
    }
    setTimeout(function () { layer.innerHTML = ""; }, 1800);
  }

  function showResult(item) {
    var obj = typeof item === "string" ? { text: item, imageId: null } : (item || { text: "" });
    resultWord.textContent = obj.text;
    var photoUrl = getItemImageUrl(obj);
    if (resultPhoto) {
      if (photoUrl) {
        resultPhoto.src = photoUrl;
        resultPhoto.alt = obj.text;
        resultPhoto.hidden = false;
        resultPhoto.classList.remove("pop");
        void resultPhoto.offsetWidth;
        resultPhoto.classList.add("pop");
        if (resultCard) resultCard.classList.add("has-photo");
      } else {
        resultPhoto.hidden = true;
        resultPhoto.removeAttribute("src");
        if (resultCard) resultCard.classList.remove("has-photo");
      }
    }
    resultOverlay.hidden = false;
    resultOverlay.classList.remove("is-closing");
    resultOverlay.classList.add("is-open");
    markUsedBtn.disabled = false;
    resultWord.classList.remove("pop");
    void resultWord.offsetWidth;
    resultWord.classList.add("pop");
    playWin();
    burstConfetti();
  }

  function hideResult() {
    if (resultOverlay.hidden) return;
    resultOverlay.classList.add("is-closing");
    resultOverlay.classList.remove("is-open");
    setTimeout(function () {
      resultOverlay.hidden = true;
      resultOverlay.classList.remove("is-closing");
    }, 280);
  }

  function markLastUsed() {
    if (lastIndex < 0 || lastIndex >= items.length) return;
    items[lastIndex].used = true;
    save();
    renderList();
    drawWheel();
    updateUsedCount();
    hideResult();
    playMarkUsed();
    markUsedBtn.disabled = true;
  }

  function spin() {
    var active = activeItems();
    if (isSpinning || active.length < 1) return;
    isSpinning = true;
    spinBtn.disabled = true;
    hideResult();

    var pick = active[Math.floor(Math.random() * active.length)];
    var targetIndex = items.indexOf(pick);
    var n = items.length;
    var slice = 360 / n;
    var targetDeg = (360 - (targetIndex + 0.5) * slice) % 360;
    var current = ((rotation % 360) + 360) % 360;
    var delta = (targetDeg - current + 360) % 360;
    var extraTurns = 5 + Math.floor(Math.random() * 3);
    var finalRotation = rotation + extraTurns * 360 + delta;
    var start = rotation;
    var change = finalRotation - start;
    var duration = 5600;
    var t0 = performance.now();

    function easeOutQuint(t) {
      return 1 - Math.pow(1 - t, 5);
    }

    lastTickIndex = indexAtPointer();
    ensureAudioCtx();

    function frame(now) {
      var p = Math.min(1, (now - t0) / duration);
      rotation = start + change * easeOutQuint(p);
      drawWheel();
      checkSliceTick(1 - p);
      if (p < 1) {
        requestAnimationFrame(frame);
      } else {
        rotation = finalRotation;
        drawWheel();
        isSpinning = false;
        lastIndex = targetIndex;
        pulseWheel(function () {
          showResult(items[targetIndex]);
          updateUsedCount();
        });
      }
    }
    requestAnimationFrame(frame);
  }

  /* Drag spin */
  var drag = { active: false, lastAngle: 0, lastTime: 0, velocity: 0, moved: false };

  function pointerAngle(clientX, clientY) {
    var rect = canvas.getBoundingClientRect();
    var cx = rect.left + rect.width / 2;
    var cy = rect.top + rect.height / 2;
    return (Math.atan2(clientX - cx, cy - clientY) * 180) / Math.PI;
  }

  function onPointerDown(x, y) {
    if (isSpinning) return;
    drag.active = true;
    drag.moved = false;
    drag.lastAngle = pointerAngle(x, y);
    drag.lastTime = performance.now();
    drag.velocity = 0;
    lastTickIndex = indexAtPointer();
    ensureAudioCtx();
    canvas.style.cursor = "grabbing";
  }

  function onPointerMove(x, y) {
    if (!drag.active || isSpinning) return;
    var now = performance.now();
    var ang = pointerAngle(x, y);
    var delta = ang - drag.lastAngle;
    if (delta > 180) delta -= 360;
    if (delta < -180) delta += 360;
    if (Math.abs(delta) > 0.4) drag.moved = true;
    rotation += delta;
    var dt = Math.max(1, now - drag.lastTime);
    var v = (delta / dt) * 2.8;
    drag.velocity = drag.velocity * 0.5 + v * 0.5;
    if (drag.velocity > 4.5) drag.velocity = 4.5;
    if (drag.velocity < -4.5) drag.velocity = -4.5;
    drag.lastAngle = ang;
    drag.lastTime = now;
    drawWheel();
    checkSliceTick(Math.min(1, Math.abs(drag.velocity) / 4));
  }

  function snapToPointerAndReveal() {
    var n = items.length;
    if (n < 1) {
      isSpinning = false;
      updateUsedCount();
      return;
    }
    var idx = indexAtPointer();
    if (items[idx] && items[idx].used) {
      var found = -1;
      for (var d = 1; d < n; d++) {
        var a = (idx + d) % n;
        var b = (idx - d + n) % n;
        if (!items[a].used) { found = a; break; }
        if (!items[b].used) { found = b; break; }
      }
      if (found >= 0) idx = found;
    }
    var slice = 360 / n;
    var targetDeg = (360 - (idx + 0.5) * slice) % 360;
    var current = ((rotation % 360) + 360) % 360;
    var delta = targetDeg - current;
    if (delta > 180) delta -= 360;
    if (delta < -180) delta += 360;
    var start = rotation;
    var t0 = performance.now();
    isSpinning = true;
    function snapFrame(now) {
      var p = Math.min(1, (now - t0) / 380);
      var e = 1 - Math.pow(1 - p, 3);
      rotation = start + delta * e;
      drawWheel();
      if (p < 1) {
        requestAnimationFrame(snapFrame);
      } else {
        rotation = start + delta;
        drawWheel();
        isSpinning = false;
        lastIndex = idx;
        if (items[idx] && !items[idx].used) {
          pulseWheel(function () {
            showResult(items[idx]);
            updateUsedCount();
          });
        } else updateUsedCount();
      }
    }
    requestAnimationFrame(snapFrame);
  }

  function coastFromDrag() {
    drag.velocity *= 1.8;
    if (drag.velocity > 5) drag.velocity = 5;
    if (drag.velocity < -5) drag.velocity = -5;
    if (Math.abs(drag.velocity) < 0.03 || items.length < 1) {
      if (drag.moved) snapToPointerAndReveal();
      else { isSpinning = false; updateUsedCount(); }
      return;
    }
    isSpinning = true;
    spinBtn.disabled = true;
    hideResult();
    var last = performance.now();
    function coast(now) {
      var dt = Math.min(32, now - last);
      last = now;
      rotation += drag.velocity * dt;
      drag.velocity *= Math.pow(0.985, dt / 16);
      drawWheel();
      checkSliceTick(Math.min(1, Math.abs(drag.velocity) / 4));
      if (Math.abs(drag.velocity) > 0.015) requestAnimationFrame(coast);
      else snapToPointerAndReveal();
    }
    requestAnimationFrame(coast);
  }

  function onPointerUp() {
    if (!drag.active) return;
    drag.active = false;
    canvas.style.cursor = "grab";
    if (!isSpinning) coastFromDrag();
  }

  canvas.style.cursor = "grab";
  canvas.style.touchAction = "none";
  canvas.addEventListener("mousedown", function (e) {
    e.preventDefault();
    onPointerDown(e.clientX, e.clientY);
  });
  window.addEventListener("mousemove", function (e) {
    if (drag.active) onPointerMove(e.clientX, e.clientY);
  });
  window.addEventListener("mouseup", onPointerUp);
  canvas.addEventListener("touchstart", function (e) {
    if (e.touches.length !== 1) return;
    e.preventDefault();
    onPointerDown(e.touches[0].clientX, e.touches[0].clientY);
  }, { passive: false });
  canvas.addEventListener("touchmove", function (e) {
    if (!drag.active || e.touches.length !== 1) return;
    e.preventDefault();
    onPointerMove(e.touches[0].clientX, e.touches[0].clientY);
  }, { passive: false });
  canvas.addEventListener("touchend", function (e) {
    e.preventDefault();
    onPointerUp();
  }, { passive: false });
  canvas.addEventListener("touchcancel", onPointerUp);

  var MAX_ITEMS_ON_WHEEL = 40;
  var MAX_ITEM_CHARS = 300;

  // Trims each line and drops blank lines at the start and end. Keeps line breaks inside the item.
  function cleanItem(raw) {
    var lines = String(raw || "").replace(/\r/g, "").split("\n").map(function (l) { return l.trim(); });
    while (lines.length && !lines[0]) lines.shift();
    while (lines.length && !lines[lines.length - 1]) lines.pop();
    return lines.join("\n").slice(0, MAX_ITEM_CHARS);
  }

  function addItemsAndRefresh(newTexts) {
    var room = MAX_ITEMS_ON_WHEEL - items.length;
    var toAdd = newTexts.slice(0, Math.max(0, room));
    toAdd.forEach(function (t) { items.push({ text: t, used: false }); });
    save();
    renderList();
    setupCanvas();
    return { added: toAdd.length, skipped: newTexts.length - toAdd.length };
  }

  // Enter adds the item. Shift+Enter is a normal new line inside the same item.
  itemInput.addEventListener("keydown", function (e) {
    if (e.key !== "Enter") return;
    if (e.shiftKey) return;            // Shift+Enter: new line
    e.preventDefault();
    addFromBox();
  });

  function addFromBox() {
    var text = cleanItem(itemInput.value);
    if (!text && pendingPhoto) text = pendingPhoto.fallbackName;
    if (!text) return;
    if (items.length >= MAX_ITEMS_ON_WHEEL) { alert("Maximum " + MAX_ITEMS_ON_WHEEL + " items."); return; }

    if (pendingPhoto) {
      var imgId = newImageId();
      var dataUrl = pendingPhoto.dataUrl;
      var newItem = { text: text, used: false, imageId: imgId };
      items.push(newItem);
      setDraftPhoto(null);
      putImage(imgId, dataUrl).then(function (stored) {
        if (!stored) newItem.imageData = dataUrl;
        save();
        renderList();
        setupCanvas();
      });
      save();
      renderList();
      setupCanvas();
    } else {
      addItemsAndRefresh([text]);
    }
    playAdd();
    itemInput.value = "";
    itemInput.focus();
  }

  function pickPhotoForItem(itemIdx) {
    var picker = document.createElement("input");
    picker.type = "file";
    picker.accept = "image/*";
    picker.addEventListener("change", function () {
      var file = picker.files && picker.files[0];
      if (!file || !items[itemIdx]) return;
      compressImageFile(file).then(function (dataUrl) {
        var oldId = items[itemIdx].imageId;
        var imgId = newImageId();
        items[itemIdx].imageId = imgId;
        items[itemIdx].photoPath = null;
        delete items[itemIdx].imageData;
        return putImage(imgId, dataUrl).then(function (stored) {
          if (!stored) items[itemIdx].imageData = dataUrl;
          save();
          gcImage(oldId);
          renderList();
          drawWheel();
        });
      }).catch(function () {
        alert("Could not read that image. Please try another photo.");
      });
    });
    picker.click();
  }

  if (draftPhotoClear) {
    draftPhotoClear.addEventListener("click", function () {
      setDraftPhoto(null);
    });
  }

  function flashPasteFeedback() {
    if (!itemInput) return;
    itemInput.classList.remove("is-pasted");
    void itemInput.offsetWidth;
    itemInput.classList.add("is-pasted");
    setTimeout(function () { itemInput.classList.remove("is-pasted"); }, 650);
  }

  function isGenericImageFilename(name) {
    return /^(image|picture|pasted|blob|screenshot|capture)(\s*\(\d+\))?(\.[^/.]+)?$/i.test(String(name || "").trim());
  }

  function handleImageFiles(rawFiles, opts) {
    opts = opts || {};
    var files = Array.prototype.slice.call(rawFiles || []).filter(function (f) {
      return f && /^image\//.test(f.type);
    });
    if (!files.length) return false;

    // Single photo: attach preview so user can type/confirm its exact name
    if (files.length === 1) {
      var rawName = files[0].name || "";
      var generic = opts.fromPaste && (!rawName || isGenericImageFilename(rawName));
      var fallback = generic ? "Picture" : nameFromFilename(rawName);
      compressImageFile(files[0]).then(function (dataUrl) {
        setDraftPhoto(dataUrl, fallback);
        if (opts.fromPaste) flashPasteFeedback();
        if (!generic && !itemInput.value.trim()) {
          itemInput.value = fallback;
          itemInput.focus();
          itemInput.select();
        } else {
          itemInput.focus();
        }
      }).catch(function () {
        alert("Could not read that image. Please try another photo.");
      });
      return true;
    }

    // Multiple photos: compress and add all immediately using clean filenames
    var room = MAX_ITEMS_ON_WHEEL - items.length;
    if (room <= 0) { alert("Maximum " + MAX_ITEMS_ON_WHEEL + " items."); return true; }
    var batch = files.slice(0, room);
    var skipped = files.length - batch.length;
    Promise.all(batch.map(function (file, idx) {
      var raw = file.name || "";
      var label = (opts.fromPaste && (!raw || isGenericImageFilename(raw)))
        ? ("Picture " + (idx + 1))
        : nameFromFilename(raw);
      return compressImageFile(file).then(function (dataUrl) {
        return { name: label, dataUrl: dataUrl };
      }).catch(function () { return null; });
    })).then(function (results) {
      var valid = results.filter(Boolean);
      return Promise.all(valid.map(function (entry) {
        var imgId = newImageId();
        var newItem = { text: entry.name, used: false, imageId: imgId };
        items.push(newItem);
        return putImage(imgId, entry.dataUrl).then(function (stored) {
          if (!stored) newItem.imageData = entry.dataUrl;
        });
      })).then(function () {
        if (opts.fromPaste) flashPasteFeedback();
        save();
        renderList();
        setupCanvas();
        if (skipped > 0) {
          alert("Added " + valid.length + " pictures. The wheel holds up to " + MAX_ITEMS_ON_WHEEL + ", so " + skipped + " were skipped.");
        }
      });
    });
    return true;
  }

  function extractClipboardImages(clipboardData) {
    if (!clipboardData) return [];
    var files = [];
    var seen = [];
    function pushUnique(f) {
      if (!f || !/^image\//.test(f.type || "")) return;
      var sig = (f.name || "") + ":" + (f.size || 0) + ":" + (f.type || "") + ":" + (f.lastModified || 0);
      if (seen.indexOf(sig) !== -1) return;
      seen.push(sig);
      files.push(f);
    }
    if (clipboardData.items && clipboardData.items.length) {
      for (var i = 0; i < clipboardData.items.length; i++) {
        var it = clipboardData.items[i];
        if (it && it.kind === "file" && /^image\//.test(it.type || "")) {
          pushUnique(it.getAsFile());
        }
      }
    }
    if (!files.length && clipboardData.files && clipboardData.files.length) {
      for (var j = 0; j < clipboardData.files.length; j++) {
        pushUnique(clipboardData.files[j]);
      }
    }
    return files;
  }

  function shouldIgnoreGlobalPaste(target) {
    if (!target || target === itemInput) return false;
    var id = target.id || "";
    if (id === "listNameInput" || id === "laUsernameInput" || id === "laPasswordInput") return true;
    return false;
  }

  document.addEventListener("paste", function (e) {
    if (shouldIgnoreGlobalPaste(e.target)) return;
    if (resultOverlay && !resultOverlay.hidden) return;
    var imgs = extractClipboardImages(e.clipboardData || window.clipboardData);
    if (!imgs.length) return;
    e.preventDefault();
    handleImageFiles(imgs, { fromPaste: true });
  });

  if (addForm) {
    var dragDepth = 0;
    addForm.addEventListener("dragenter", function (e) {
      if (!e.dataTransfer || !e.dataTransfer.types) return;
      if (Array.prototype.indexOf.call(e.dataTransfer.types, "Files") === -1) return;
      e.preventDefault();
      dragDepth++;
      addForm.classList.add("is-dragover");
    });
    addForm.addEventListener("dragover", function (e) {
      if (!e.dataTransfer || !e.dataTransfer.types) return;
      if (Array.prototype.indexOf.call(e.dataTransfer.types, "Files") === -1) return;
      e.preventDefault();
    });
    addForm.addEventListener("dragleave", function () {
      dragDepth = Math.max(0, dragDepth - 1);
      if (dragDepth === 0) addForm.classList.remove("is-dragover");
    });
    addForm.addEventListener("drop", function (e) {
      dragDepth = 0;
      addForm.classList.remove("is-dragover");
      if (!e.dataTransfer || !e.dataTransfer.files || !e.dataTransfer.files.length) return;
      var imgs = Array.prototype.slice.call(e.dataTransfer.files).filter(function (f) {
        return f && /^image\//.test(f.type || "");
      });
      if (!imgs.length) return;
      e.preventDefault();
      handleImageFiles(imgs, { fromPaste: false });
    });
  }

  if (photoInput) {
    photoInput.addEventListener("change", function () {
      var files = photoInput.files;
      photoInput.value = "";
      handleImageFiles(files, { fromPaste: false });
    });
  }

  addForm.addEventListener("submit", function (e) {
    e.preventDefault();
    addFromBox();
  });

  addManyBtn.addEventListener("click", function () {
    var lines = String(itemInput.value || "").split("\n").map(function (l) { return l.trim(); }).filter(Boolean);
    if (!lines.length) { itemInput.focus(); return; }
    var result = addItemsAndRefresh(lines.map(function (l) { return l.slice(0, MAX_ITEM_CHARS); }));
    if (result.added > 0) playAdd();
    itemInput.value = "";
    itemInput.focus();
    if (result.skipped > 0) alert("Added " + result.added + " items. The wheel holds up to " + MAX_ITEMS_ON_WHEEL + ", so " + result.skipped + " were not added.");
  });

  spinBtn.addEventListener("click", spin);
  markUsedBtn.addEventListener("click", markLastUsed);
  overlayMarkBtn.addEventListener("click", markLastUsed);
  overlayCloseBtn.addEventListener("click", hideResult);
  resultOverlay.addEventListener("click", function (e) {
    if (e.target === resultOverlay) hideResult();
  });
  resetUsedBtn.addEventListener("click", function () {
    items.forEach(function (it) { it.used = false; });
    save();
    renderList();
    drawWheel();
    updateUsedCount();
  });
  shuffleBtn.addEventListener("click", function () {
    for (var i = items.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = items[i]; items[i] = items[j]; items[j] = tmp;
    }
    playShuffle();
    save();
    renderList();
    setupCanvas();
  });
  clearBtn.addEventListener("click", function () {
    if (!items.length) return;
    if (!confirm("Clear all items?")) return;
    var oldIds = items.map(function (it) { return it.imageId; }).filter(Boolean);
    items = [];
    save();
    oldIds.forEach(gcImage);
    renderList();
    setupCanvas();
    hideResult();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") hideResult();
  });


  /* ---------- saved lists (This device + Learning Arcade Supabase sync) ---------- */
  var LISTS_KEY = "picker-wheel-lists-v1";
  var MAX_ITEMS = 40;
  var lists = [];
  var currentListId = null;

  var cloudApi = window.PickerWheelCloud || null;
  var cloudPlayer = null;
  var cloudLists = [];
  var currentCloudListId = null;
  var storageMode = "device"; // "device" | "cloud"
  var cloudBusy = false;

  var listSelect = document.getElementById("listSelect");
  var loadListBtn = document.getElementById("loadListBtn");
  var deleteListBtn = document.getElementById("deleteListBtn");
  var listNameInput = document.getElementById("listNameInput");
  var saveListBtn = document.getElementById("saveListBtn");
  var updateListBtn = document.getElementById("updateListBtn");
  var editingLabel = document.getElementById("editingLabel");
  var listMsg = document.getElementById("listMsg");
  var savedCount = document.getElementById("savedCount");

  var laSignedOut = document.getElementById("laSignedOut");
  var laSignedIn = document.getElementById("laSignedIn");
  var laToggleLoginBtn = document.getElementById("laToggleLoginBtn");
  var laLoginForm = document.getElementById("laLoginForm");
  var laUsernameInput = document.getElementById("laUsernameInput");
  var laPasswordInput = document.getElementById("laPasswordInput");
  var laLoginSubmitBtn = document.getElementById("laLoginSubmitBtn");
  var laAuthMsg = document.getElementById("laAuthMsg");
  var laAvatar = document.getElementById("laAvatar");
  var laAvatarFallback = document.getElementById("laAvatarFallback");
  var laUserName = document.getElementById("laUserName");
  var laUserHandle = document.getElementById("laUserHandle");
  var laSignOutBtn = document.getElementById("laSignOutBtn");
  var tabCloud = document.getElementById("tabCloud");
  var tabDevice = document.getElementById("tabDevice");

  function newListId() {
    return "l" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  }

  function loadLists() {
    lists = [];
    try {
      var raw = localStorage.getItem(LISTS_KEY);
      var parsed = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(parsed)) return;
      parsed.forEach(function (l) {
        if (!l || !l.name || !Array.isArray(l.items)) return;
        var norm = l.items.map(function (x) {
          if (typeof x === "string") return { text: x.trim() };
          if (!x || typeof x !== "object") return null;
          var obj = { text: String(x.text != null ? x.text : "").trim() };
          if (x.imageId) obj.imageId = String(x.imageId);
          return obj;
        }).filter(function (x) { return x && x.text; }).slice(0, MAX_ITEMS);
        if (!norm.length) return;
        lists.push({ id: String(l.id || newListId()), name: String(l.name).slice(0, 40), items: norm, savedAt: Number(l.savedAt) || 0 });
      });
    } catch (e) { lists = []; }
  }

  function persistLists() {
    try { localStorage.setItem(LISTS_KEY, JSON.stringify(lists)); } catch (e) {}
  }

  function findList(id) {
    for (var i = 0; i < lists.length; i++) if (lists[i].id === id) return lists[i];
    return null;
  }

  function findCloudList(id) {
    for (var i = 0; i < cloudLists.length; i++) if (cloudLists[i].id === id) return cloudLists[i];
    return null;
  }

  function currentTexts() {
    return items.map(function (it) {
      var obj = { text: it.text };
      if (it.imageId) obj.imageId = it.imageId;
      return obj;
    });
  }

  function setListMsg(text, isError) {
    listMsg.textContent = text || "";
    listMsg.classList.toggle("is-error", !!isError);
  }

  function setAuthFormOpen(open) {
    if (laLoginForm) laLoginForm.hidden = !open;
    if (laToggleLoginBtn) {
      laToggleLoginBtn.setAttribute("aria-expanded", open ? "true" : "false");
      laToggleLoginBtn.textContent = open ? "Hide sign in" : "Sign in to sync";
    }
    if (open && laUsernameInput) {
      setTimeout(function () { laUsernameInput.focus(); }, 30);
    }
  }

  function updateAccountUI() {
    var signedIn = !!cloudPlayer;
    if (laSignedOut) laSignedOut.hidden = signedIn;
    if (laSignedIn) laSignedIn.hidden = !signedIn;
    if (signedIn) {
      var dn = cloudPlayer.displayName || cloudPlayer.username || "Player";
      var un = cloudPlayer.username || "";
      if (laUserName) laUserName.textContent = dn;
      if (laUserHandle) laUserHandle.textContent = un ? "@" + un : "";
      if (cloudPlayer.avatarUrl && laAvatar) {
        laAvatar.src = cloudPlayer.avatarUrl;
        laAvatar.hidden = false;
        if (laAvatarFallback) laAvatarFallback.hidden = true;
      } else {
        if (laAvatar) { laAvatar.hidden = true; laAvatar.removeAttribute("src"); }
        if (laAvatarFallback) {
          laAvatarFallback.textContent = String(dn).charAt(0).toUpperCase() || "U";
          laAvatarFallback.hidden = false;
        }
      }
      setAuthFormOpen(false);
    }
  }

  function updateTabUI() {
    if (tabCloud) {
      tabCloud.classList.toggle("is-active", storageMode === "cloud");
      tabCloud.setAttribute("aria-selected", storageMode === "cloud" ? "true" : "false");
    }
    if (tabDevice) {
      tabDevice.classList.toggle("is-active", storageMode === "device");
      tabDevice.setAttribute("aria-selected", storageMode === "device" ? "true" : "false");
    }
  }

  function renderLists() {
    updateTabUI();
    var isCloud = storageMode === "cloud";
    var source = isCloud ? cloudLists : lists;
    var activeId = isCloud ? currentCloudListId : currentListId;
    var finder = isCloud ? findCloudList : findList;

    var pick = finder(listSelect.value) ? listSelect.value : (finder(activeId) ? activeId : "");
    listSelect.innerHTML = "";
    var placeholder = document.createElement("option");
    placeholder.value = "";
    if (isCloud && !cloudPlayer) {
      placeholder.textContent = "Sign in to view account lists…";
    } else if (!source.length) {
      placeholder.textContent = isCloud ? "No account lists yet" : "No saved lists yet";
    } else {
      placeholder.textContent = isCloud ? "Choose an account list…" : "Choose a saved list…";
    }
    placeholder.selected = !pick;
    listSelect.appendChild(placeholder);
    source.forEach(function (l) {
      var opt = document.createElement("option");
      opt.value = l.id;
      var count = typeof l.itemCount === "number" ? l.itemCount : (l.items ? l.items.length : 0);
      opt.textContent = (isCloud ? "☁ " : "") + l.name + " (" + count + ")";
      opt.selected = l.id === pick;
      listSelect.appendChild(opt);
    });
    listSelect.disabled = cloudBusy || (isCloud && !cloudPlayer) || !source.length;
    var chosen = finder(listSelect.value);
    loadListBtn.disabled = cloudBusy || !chosen;
    deleteListBtn.disabled = cloudBusy || !chosen;
    savedCount.textContent = source.length
      ? source.length + (source.length === 1 ? " list" : " lists")
      : "";

    var current = finder(activeId);
    saveListBtn.textContent = isCloud ? "Save to account" : "Save as…";
    updateListBtn.textContent = isCloud ? "Update cloud" : "Update";
    updateListBtn.hidden = !current;
    editingLabel.hidden = !current;
    editingLabel.textContent = current
      ? (isCloud ? "Account: “" + current.name + "”" : "Editing “" + current.name + "”")
      : "";
    updateListBtn.disabled = cloudBusy || !current || !items.length || (isCloud && !cloudPlayer);
    saveListBtn.disabled = cloudBusy || !items.length || (isCloud && !cloudPlayer);
  }

  function gatherItemsForCloud(reuseExistingPaths) {
    return Promise.all(items.map(function (it) {
      if (reuseExistingPaths && it.photoPath) {
        return Promise.resolve({ text: it.text, used: !!it.used, photoPath: it.photoPath, photoData: null });
      }
      var cached = getItemImageUrl(it);
      if (cached) return Promise.resolve({ text: it.text, used: !!it.used, photoPath: null, photoData: cached });
      if (it.imageId) {
        return fetchImage(it.imageId).then(function (url) {
          return { text: it.text, used: !!it.used, photoPath: null, photoData: url || null };
        });
      }
      return Promise.resolve({ text: it.text, used: !!it.used, photoPath: null, photoData: null });
    }));
  }

  function refreshCloudLists(preserveSelection) {
    if (!cloudApi || !cloudPlayer) {
      cloudLists = [];
      renderLists();
      return Promise.resolve();
    }
    cloudBusy = true;
    renderLists();
    return cloudApi.listWheels().then(function (rows) {
      cloudLists = rows || [];
      if (preserveSelection && currentCloudListId && !findCloudList(currentCloudListId)) {
        currentCloudListId = null;
      }
    }).catch(function (err) {
      setListMsg(cloudApi.mapError ? cloudApi.mapError(err) : String(err.message || err), true);
    }).then(function () {
      cloudBusy = false;
      renderLists();
    });
  }

  function saveList() {
    var name = listNameInput.value.trim();
    if (!name) { setListMsg("Give the list a name first, e.g. Starter 1 Students.", true); listNameInput.focus(); return; }
    if (!items.length) { setListMsg("Add some items before saving.", true); return; }

    if (storageMode === "cloud") {
      if (!cloudApi || !cloudPlayer) {
        setListMsg("Please sign in with your Learning Arcade account first.", true);
        setAuthFormOpen(true);
        return;
      }
      var existingCloud = null;
      cloudLists.forEach(function (l) { if (l.name.toLowerCase() === name.toLowerCase()) existingCloud = l; });
      if (existingCloud && !confirm("“" + existingCloud.name + "” already exists in your account. Replace it?")) return;

      cloudBusy = true;
      setListMsg("Uploading list & photos to your account…", false);
      renderLists();
      gatherItemsForCloud(!!existingCloud).then(function (payload) {
        return cloudApi.saveWheel({
          id: existingCloud ? existingCloud.id : undefined,
          name: existingCloud ? existingCloud.name : name,
          items: payload,
          previousItems: existingCloud ? existingCloud.items : []
        });
      }).then(function (res) {
        // Store returned photoPaths onto current items so future updates skip re-uploading unchanged photos
        res.items.forEach(function (savedIt, idx) {
          if (items[idx] && savedIt && savedIt.photoPath) {
            items[idx].photoPath = savedIt.photoPath;
          }
        });
        currentCloudListId = res.id;
        currentListId = null;
        save();
        listNameInput.value = "";
        return refreshCloudLists(false).then(function () {
          listSelect.value = res.id;
          renderLists();
          var msg = (existingCloud ? "Updated “" : "Saved “") + res.name + "” in your account.";
          if (res.droppedPhotos > 0) msg += " (" + res.droppedPhotos + " photo(s) skipped — too large.)";
          setListMsg(msg, false);
        });
      }).catch(function (err) {
        cloudBusy = false;
        renderLists();
        setListMsg(cloudApi.mapError ? cloudApi.mapError(err) : String(err.message || err), true);
      });
      return;
    }

    var existing = null;
    lists.forEach(function (l) { if (l.name.toLowerCase() === name.toLowerCase()) existing = l; });
    if (existing) {
      if (!confirm("“" + existing.name + "” already exists. Replace it with the items on the wheel?")) return;
      var prevIds = (existing.items || []).map(function (x) { return x && x.imageId; }).filter(Boolean);
      existing.items = currentTexts();
      existing.savedAt = Date.now();
      currentListId = existing.id;
      persistLists();
      prevIds.forEach(gcImage);
    } else {
      var created = { id: newListId(), name: name.slice(0, 40), items: currentTexts(), savedAt: Date.now() };
      lists.push(created);
      currentListId = created.id;
      persistLists();
    }
    listNameInput.value = "";
    renderLists();
    setListMsg("Saved “" + (existing ? existing.name : name) + "”.", false);
  }

  function updateCurrentList() {
    if (storageMode === "cloud") {
      var cl = findCloudList(currentCloudListId);
      if (!cl || !cloudApi || !cloudPlayer) return;
      if (!items.length) { setListMsg("Add some items before updating.", true); return; }
      cloudBusy = true;
      setListMsg("Updating “" + cl.name + "” in your account…", false);
      renderLists();
      gatherItemsForCloud(true).then(function (payload) {
        return cloudApi.saveWheel({
          id: cl.id,
          name: cl.name,
          items: payload,
          previousItems: cl.items
        });
      }).then(function (res) {
        res.items.forEach(function (savedIt, idx) {
          if (items[idx] && savedIt && savedIt.photoPath) {
            items[idx].photoPath = savedIt.photoPath;
          }
        });
        save();
        return refreshCloudLists(false).then(function () {
          listSelect.value = res.id;
          renderLists();
          var msg = "Updated “" + res.name + "” in your account.";
          if (res.droppedPhotos > 0) msg += " (" + res.droppedPhotos + " photo(s) skipped — too large.)";
          setListMsg(msg, false);
        });
      }).catch(function (err) {
        cloudBusy = false;
        renderLists();
        setListMsg(cloudApi.mapError ? cloudApi.mapError(err) : String(err.message || err), true);
      });
      return;
    }

    var l = findList(currentListId);
    if (!l) return;
    if (!items.length) { setListMsg("Add some items before updating.", true); return; }
    var prevIds = (l.items || []).map(function (x) { return x && x.imageId; }).filter(Boolean);
    l.items = currentTexts();
    l.savedAt = Date.now();
    persistLists();
    prevIds.forEach(gcImage);
    renderLists();
    setListMsg("Updated “" + l.name + "”.", false);
  }

  function loadSelectedList() {
    if (storageMode === "cloud") {
      var cl = findCloudList(listSelect.value);
      if (!cl || !cloudApi || !cloudPlayer) return;
      if (items.length && !confirm("Replace the items on the wheel with “" + cl.name + "”?")) return;
      cloudBusy = true;
      setListMsg("Loading “" + cl.name + "” from your account…", false);
      renderLists();
      cloudApi.loadWheelItemsWithPhotos(cl).then(function (loaded) {
        var oldIds = items.map(function (it) { return it.imageId; }).filter(Boolean);
        var nextItems = [];
        return Promise.all(loaded.map(function (ci) {
          if (ci.photoData) {
            var imgId = newImageId();
            var obj = { text: ci.text, used: !!ci.used, imageId: imgId, photoPath: ci.photoPath || null };
            nextItems.push(obj);
            return putImage(imgId, ci.photoData).then(function (stored) {
              if (!stored) obj.imageData = ci.photoData;
            });
          }
          nextItems.push({ text: ci.text, used: !!ci.used, imageId: null, photoPath: null });
          return Promise.resolve();
        })).then(function () {
          items = nextItems;
          currentCloudListId = cl.id;
          currentListId = null;
          save();
          oldIds.forEach(gcImage);
          preloadItemImages();
          renderList();
          setupCanvas();
          setListMsg("Loaded “" + cl.name + "” (" + items.length + " items) from your account.", false);
        });
      }).catch(function (err) {
        setListMsg(cloudApi.mapError ? cloudApi.mapError(err) : String(err.message || err), true);
      }).then(function () {
        cloudBusy = false;
        renderLists();
      });
      return;
    }

    var l = findList(listSelect.value);
    if (!l) return;
    if (items.length && !confirm("Replace the items on the wheel with “" + l.name + "”?")) return;
    var oldIds = items.map(function (it) { return it.imageId; }).filter(Boolean);
    items = l.items.map(function (entry) {
      if (typeof entry === "string") return { text: entry, used: false, imageId: null, photoPath: null };
      return { text: entry.text, used: false, imageId: entry.imageId || null, photoPath: null };
    });
    currentListId = l.id;
    currentCloudListId = null;
    save();
    oldIds.forEach(gcImage);
    preloadItemImages();
    renderList();
    setupCanvas();
    renderLists();
    setListMsg("Loaded “" + l.name + "” with " + l.items.length + " items.", false);
  }

  function deleteSelectedList() {
    if (storageMode === "cloud") {
      var cl = findCloudList(listSelect.value);
      if (!cl || !cloudApi || !cloudPlayer) return;
      if (!confirm("Delete “" + cl.name + "” from your account? The items on the wheel stay as they are.")) return;
      cloudBusy = true;
      renderLists();
      cloudApi.deleteWheel(cl).then(function () {
        if (currentCloudListId === cl.id) currentCloudListId = null;
        return refreshCloudLists(false).then(function () {
          setListMsg("Deleted “" + cl.name + "” from your account.", false);
        });
      }).catch(function (err) {
        cloudBusy = false;
        renderLists();
        setListMsg(cloudApi.mapError ? cloudApi.mapError(err) : String(err.message || err), true);
      });
      return;
    }

    var l = findList(listSelect.value);
    if (!l) return;
    if (!confirm("Delete the saved list “" + l.name + "”? The items on the wheel stay as they are.")) return;
    var oldIds = (l.items || []).map(function (x) { return x && x.imageId; }).filter(Boolean);
    lists = lists.filter(function (x) { return x.id !== l.id; });
    if (currentListId === l.id) currentListId = null;
    persistLists();
    oldIds.forEach(gcImage);
    renderLists();
    setListMsg("Deleted “" + l.name + "”.", false);
  }

  function submitAccountLogin() {
    if (!cloudApi) return;
    var username = laUsernameInput ? laUsernameInput.value.trim() : "";
    var password = laPasswordInput ? laPasswordInput.value : "";
    if (!username || !password) {
      if (laAuthMsg) laAuthMsg.textContent = "Enter your username and password.";
      return;
    }
    if (laAuthMsg) laAuthMsg.textContent = "";
    if (laLoginSubmitBtn) laLoginSubmitBtn.disabled = true;
    cloudApi.login(username, password).then(function (res) {
      if (!res || !res.ok) {
        if (laAuthMsg) laAuthMsg.textContent = (res && res.error) || "Sign in failed.";
        return;
      }
      cloudPlayer = res.player || cloudApi.currentPlayer();
      if (laPasswordInput) laPasswordInput.value = "";
      updateAccountUI();
      storageMode = "cloud";
      refreshCloudLists(true);
      setListMsg("Signed in — your account lists are ready.", false);
    }).catch(function (err) {
      if (laAuthMsg) laAuthMsg.textContent = (err && err.message) || "Sign in failed.";
    }).then(function () {
      if (laLoginSubmitBtn) laLoginSubmitBtn.disabled = false;
    });
  }

  if (laToggleLoginBtn) {
    laToggleLoginBtn.addEventListener("click", function () {
      if (laAuthMsg) laAuthMsg.textContent = "";
      setAuthFormOpen(laLoginForm ? laLoginForm.hidden : false);
    });
  }
  if (laLoginSubmitBtn) laLoginSubmitBtn.addEventListener("click", submitAccountLogin);
  if (laPasswordInput) {
    laPasswordInput.addEventListener("keydown", function (e) {
      if (e.key === "Enter") { e.preventDefault(); submitAccountLogin(); }
    });
  }
  if (laUsernameInput) {
    laUsernameInput.addEventListener("keydown", function (e) {
      if (e.key === "Enter") { e.preventDefault(); if (laPasswordInput) laPasswordInput.focus(); }
    });
  }
  if (laSignOutBtn) {
    laSignOutBtn.addEventListener("click", function () {
      if (!cloudApi) return;
      cloudApi.logout().then(function () {
        cloudPlayer = null;
        cloudLists = [];
        currentCloudListId = null;
        storageMode = "device";
        updateAccountUI();
        renderLists();
        setListMsg("Signed out. Device lists are still saved here.", false);
      });
    });
  }
  if (tabCloud) {
    tabCloud.addEventListener("click", function () {
      setListMsg("", false);
      storageMode = "cloud";
      renderLists();
      if (!cloudPlayer) setAuthFormOpen(true);
    });
  }
  if (tabDevice) {
    tabDevice.addEventListener("click", function () {
      setListMsg("", false);
      storageMode = "device";
      renderLists();
    });
  }

  saveListBtn.addEventListener("click", saveList);
  listNameInput.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); saveList(); } });
  updateListBtn.addEventListener("click", updateCurrentList);
  loadListBtn.addEventListener("click", loadSelectedList);
  deleteListBtn.addEventListener("click", deleteSelectedList);
  listSelect.addEventListener("change", function () {
    setListMsg("", false);
    renderLists();
  });

  loadLists();
  updateAccountUI();
  renderLists();
  load();
  renderList();
  requestAnimationFrame(function () {
    setupCanvas();
    updateEmptyClass();
  });
  window.addEventListener("resize", function () {
    if (!isSpinning) setupCanvas();
  });

  // Auto-detect existing Learning Arcade login session
  if (cloudApi) {
    cloudApi.init().then(function (player) {
      if (!player) return;
      cloudPlayer = player;
      updateAccountUI();
      storageMode = "cloud";
      refreshCloudLists(true);
    });
  }
})();
