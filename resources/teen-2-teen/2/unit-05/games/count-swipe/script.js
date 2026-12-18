/* Count or non-count? · Teen2Teen 2 Unit 5 · swipe left = count, right = non-count */
(function () {
  "use strict";
  var U4 = window.U4;
  if (!U4) return;
  var GAME = "count-swipe", el = U4.el;
  // c: true = count noun (swipe left), false = non-count noun (swipe right)
  var IMG = {coffee: "https://cdn.imgurl.ir/uploads/n121_.png", juice: "https://cdn.imgurl.ir/uploads/f32543_.png", milk: "https://cdn.imgurl.ir/uploads/y018642_.png", soda: "https://cdn.imgurl.ir/uploads/n390998_.png", tea: "https://cdn.imgurl.ir/uploads/c994723_.png", water: "https://cdn.imgurl.ir/uploads/j602243_.png", bread: "https://cdn.imgurl.ir/uploads/p89434_.png", cheese: "https://cdn.imgurl.ir/uploads/u464666_.png", chicken: "https://cdn.imgurl.ir/uploads/o467977_.png", fish: "https://cdn.imgurl.ir/uploads/u18008_.png", meat: "https://cdn.imgurl.ir/uploads/l168971_.png", pasta: "https://cdn.imgurl.ir/uploads/w268698_.png", rice: "https://cdn.imgurl.ir/uploads/e501_.png"};
  var ITEMS = [
    ["apple","🍎",1],["banana","🍌",1],["bean","🫘",1],["egg","🥚",1],["sandwich","🥪",1],["orange","🍊",1],["carrot","🥕",1],["potato","🥔",1],
    ["bread","🍞",0],["cheese","🧀",0],["juice","🧃",0],["meat","🥩",0],["pasta","🍝",0],["rice","🍚",0],["milk","🥛",0],["water","💧",0],
    ["coffee","☕",0],["soda","🥤",0],["tea","🍵",0],["chicken","🍗",0],["fish","🐟",0]
  ].map(function (a) { return { w: a[0], e: a[1], c: !!a[2], img: IMG[a[0]] }; });
  ITEMS.forEach(function (it) { if (it.img) new Image().src = it.img; });
  var PRAISE = ["Great!", "Nice one!", "Awesome!", "Perfect!", "You got it!", "Brilliant!", "Super!", "Well done!"];
  var STREAK = { 3: "Hat-trick! 3 in a row 🔥", 5: "On fire! 5 in a row 🔥", 8: "Amazing! 8 in a row ⭐", 12: "Unstoppable! 12 in a row 🚀" };

  var app = U4.mount({ title: "Count or non-count?", eyebrow: "Unit 5 · Grammar", backHref: "../", hasAudio: false });
  var stage = app.stage;
  var order, idx, score, streak, mistakes, missed, busy, cheerEl, deck, hideT, wrapEl;
  var HINT = "Count or non-count? Swipe the card 👆";

  // cheering sound: crowd-like noise swell + rising notes
  function cheer() {
    if (U4.isMuted()) return;
    var c = U4.audio(); if (!c) return;
    var t = c.currentTime, len = Math.floor(c.sampleRate * 0.7), buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0);
    for (var i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    var n = c.createBufferSource(); n.buffer = buf;
    var f = c.createBiquadFilter(); f.type = "bandpass"; f.frequency.setValueAtTime(1100, t); f.frequency.linearRampToValueAtTime(2300, t + 0.45); f.Q.value = 0.8;
    var g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.16, t + 0.12); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.68);
    n.connect(f); f.connect(g); g.connect(c.destination); n.start(t);
    [523, 659, 784, 1047].forEach(function (fr, k) {
      var o = c.createOscillator(), og = c.createGain(), s = t + k * 0.07;
      o.type = "triangle"; o.frequency.value = fr;
      og.gain.setValueAtTime(0.0001, s); og.gain.exponentialRampToValueAtTime(0.1, s + 0.015); og.gain.exponentialRampToValueAtTime(0.0001, s + 0.3);
      o.connect(og); og.connect(c.destination); o.start(s); o.stop(s + 0.34);
    });
  }
  function idle() { if (!cheerEl) return; cheerEl.textContent = HINT; cheerEl.className = "sw-cheer is-idle"; }
  function say(text, ok) {
    cheerEl.textContent = text;
    cheerEl.className = "sw-cheer" + (ok ? "" : " is-oops");
    void cheerEl.offsetWidth;
    cheerEl.classList.add("is-on");
    if (ok) cheer();
    clearTimeout(hideT);
    hideT = setTimeout(idle, 1600);
  }
  function hud() { U4.setHud([{ label: "Score", value: score + "/" + order.length }, { label: "Streak 🔥", value: streak, streak: streak >= 3 }]); }

  function zones(hot) {
    return el("div", { class: "sw-zones" }, [
      el("div", { class: "sw-zone is-l", id: "sw-zl" }, ["← Count nouns", el("small", { text: "a / an, 1, 2, 3…" })]),
      el("div", { class: "sw-zone is-r", id: "sw-zr" }, ["Non-count nouns →", el("small", { text: "no a / an, no plural" })])
    ]);
  }

  function intro() {
    U4.setHud(null); U4.setShortcuts([{ key: "← →", label: "Swipe" }]);
    stage.innerHTML = "";
    stage.appendChild(el("section", { class: "sw-intro" }, [
      el("p", { text: "Swipe each food card to the correct side." }),
      zones(),
      el("p", { text: "You can drag the card, tap a button, or use the arrow keys." }),
      el("button", { class: "u4-btn", type: "button", text: "Start →", onclick: start })
    ]));
  }

  function start() {
    order = U4.shuffle(ITEMS); idx = 0; score = 0; streak = 0; mistakes = []; missed = false; busy = false;
    U4.startTimer(); build();
  }

  function build() {
    stage.innerHTML = "";
    cheerEl = el("div", { class: "sw-cheer is-idle", "aria-live": "polite", text: HINT });
    deck = el("div", { class: "sw-deck" });
    var wrap = el("div", { class: "sw-wrap" }, [
      cheerEl, deck,
      el("div", { class: "sw-btns" }, [
        answerBtn(-1, "←", "Count", "a / an · 1, 2, 3"),
        answerBtn(1, "→", "Non-count", "no a / an")
      ])
    ]);
    wrapEl = wrap;
    stage.appendChild(wrap);
    U4.setShortcuts([{ key: "←", label: "Count" }, { key: "→", label: "Non-count" }]);
    render();
  }

  function answerBtn(dir, arrow, label, sub) {
    return el("button", { class: "sw-btn " + (dir < 0 ? "is-l" : "is-r"), id: dir < 0 ? "sw-zl" : "sw-zr", type: "button", onclick: function () { decide(dir); } }, [
      el("span", { class: "sw-ico", "aria-hidden": "true", text: arrow }),
      el("span", { class: "sw-lab" }, [el("b", { text: label }), el("small", { text: sub })])
    ]);
  }

  function picEl(item) {
    var emoji = el("div", { class: "sw-emoji", "aria-hidden": "true", text: item.e });
    if (!item.img) return el("div", { class: "sw-pic" }, [emoji]);
    var pic = el("div", { class: "sw-pic has-img" });
    var im = el("img", { class: "sw-img", src: item.img, alt: item.w, draggable: "false" });
    im.addEventListener("error", function () { pic.classList.remove("has-img"); pic.innerHTML = ""; pic.appendChild(emoji); });
    pic.appendChild(im); return pic;
  }

  function cardEl(item, cls) {
    return el("div", { class: "sw-card " + cls }, [
      el("span", { class: "sw-stamp is-l", text: "Count" }),
      el("span", { class: "sw-stamp is-r", text: "Non-count" }),
      el("span", { class: "sw-edge is-l", "aria-hidden": "true", text: "‹" }),
      el("span", { class: "sw-edge is-r", "aria-hidden": "true", text: "›" }),
      picEl(item),
      el("div", { class: "sw-word", text: item.w })
    ]);
  }

  function render() {
    hud(); U4.setProgress(idx / order.length);
    deck.innerHTML = "";
    if (order[idx + 1]) deck.appendChild(cardEl(order[idx + 1], "is-next"));
    var top = cardEl(order[idx], "is-top");
    deck.appendChild(top); drag(top);
  }

  function drag(card) {
    var sx = 0, dx = 0, on = false;
    var zl = document.getElementById("sw-zl"), zr = document.getElementById("sw-zr");
    function paint() {
      card.style.transform = "translateX(" + dx + "px) rotate(" + dx / 18 + "deg)";
      var p = Math.min(1, Math.abs(dx) / 90);
      card.querySelector(".is-l").style.opacity = dx < 0 ? p : 0;
      card.querySelector(".is-r").style.opacity = dx > 0 ? p : 0;
      zl.classList.toggle("is-hot", dx < -30); zr.classList.toggle("is-hot", dx > 30);
      wrapEl.style.setProperty("--p", Math.max(-1, Math.min(1, dx / 110)));
    }
    card.addEventListener("pointerdown", function (e) { if (busy) return; on = true; sx = e.clientX; card.classList.remove("is-snap"); card.setPointerCapture(e.pointerId); });
    card.addEventListener("pointermove", function (e) { if (!on) return; dx = e.clientX - sx; paint(); });
    function up() {
      if (!on) return; on = false;
      zl.classList.remove("is-hot"); zr.classList.remove("is-hot"); wrapEl.style.setProperty("--p", 0);
      if (Math.abs(dx) > 80) decide(dx < 0 ? -1 : 1, true);
      else { dx = 0; card.classList.add("is-snap"); paint(); }
    }
    card.addEventListener("pointerup", up); card.addEventListener("pointercancel", up);
  }

  function decide(dir) {
    if (busy || idx >= order.length) return;
    var item = order[idx], top = deck.querySelector(".is-top");
    wrapEl.classList.add("is-played"); wrapEl.style.setProperty("--p", 0);
    var b = document.getElementById(dir < 0 ? "sw-zl" : "sw-zr");
    b.classList.remove("is-hot"); b.classList.add("is-press"); setTimeout(function () { b.classList.remove("is-press"); }, 140);
    if ((dir === -1) !== item.c) {            // wrong side: bounce back, keep playing
      if (!missed) mistakes.push({ phrase: item.w, typed: dir === -1 ? "count" : "non-count" });
      missed = true; streak = 0; hud(); U4.SFX.wrong();
      top.classList.remove("is-snap"); top.style.transform = ""; top.querySelector(".is-l").style.opacity = 0; top.querySelector(".is-r").style.opacity = 0;
      top.classList.remove("is-shake"); void top.offsetWidth; top.classList.add("is-shake");
      say("Oops! " + item.w + " is a " + (item.c ? "count" : "non-count") + " noun", false);
      return;
    }
    if (!missed) { score++; streak++; } else streak = 0;
    var msg = (!missed && STREAK[streak]) || PRAISE[Math.floor(Math.random() * PRAISE.length)];
    var gone = top.cloneNode(true);
    gone.className = "sw-card is-gone"; gone.style.transform = top.style.transform;
    deck.appendChild(gone);
    requestAnimationFrame(function () { gone.style.transform = "translateX(" + dir * 420 + "px) rotate(" + dir * 24 + "deg)"; gone.style.opacity = 0; });
    setTimeout(function () { if (gone.parentNode) gone.parentNode.removeChild(gone); }, 320);
    U4.SFX.swipe();
    say(msg + " " + item.w + " = " + (item.c ? "count" : "non-count"), true);
    idx++; missed = false;
    if (idx >= order.length) return finish();
    render();
  }

  function finish() {
    busy = true; hud(); U4.setProgress(1);
    setTimeout(function () {
      U4.SFX.win();
      U4.finish({ gameId: GAME, correct: score, total: order.length, timeMs: U4.stopTimer(), mistakes: mistakes, onAgain: start, backHref: "../" });
    }, 900);
  }

  document.addEventListener("keydown", function (e) {
    if (!cheerEl || !document.body.contains(cheerEl)) return;
    if (e.key === "ArrowLeft") decide(-1); else if (e.key === "ArrowRight") decide(1);
  });

  intro();
})();
