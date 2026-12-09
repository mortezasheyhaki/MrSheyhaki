/* Room Sorter – Teen2Teen 1 Unit 7
 * Drag or tap furniture into the matching room (Bedroom, Bathroom, Living Room, Kitchen). */
(function () {
  "use strict";

  var GAME_ID = "room-sorter";
  var deck = [];
  var idx = 0;
  var score = 0;
  var streak = 0;
  var misses = 0;
  var locked = false;
  var mistakes = [];
  var stageEl = null;

  var ROOM_LABELS = {
    bedroom: "Bedroom",
    bathroom: "Bathroom",
    "living-room": "Living Room",
    kitchen: "Kitchen"
  };

  function updateHud() {
    U7.setProgress(idx / deck.length);
    U7.setHud([
      { label: "Card", value: Math.min(idx + 1, deck.length) + " / " + deck.length },
      { label: "Score", value: score },
      { label: "Streak", value: streak + "🔥", streak: true }
    ]);
  }

  function formatRooms(rooms) {
    return rooms.map(function (r) { return ROOM_LABELS[r] || r; }).join(" or ");
  }

  function renderCard() {
    if (idx >= deck.length) {
      U7.setProgress(1);
      U7.SFX.win();
      U7.finish({
        gameId: GAME_ID,
        correct: score,
        total: deck.length,
        timeMs: U7.stopTimer(),
        mistakes: mistakes,
        onAgain: start
      });
      return;
    }

    locked = false;
    misses = 0;
    updateHud();

    var item = deck[idx];
    var tray = U7.el("div", { class: "u7-item-tray", id: "rs-tray" }, [
      U7.el("div", { class: "u7-item-pic" }, [U7.media(item)]),
      U7.el("div", { class: "u7-item-meta" }, [
        U7.el("p", { class: "u7-item-word", text: item.label }),
        U7.el("button", {
          class: "u7-mini-say",
          type: "button",
          "aria-label": "Listen to " + item.label,
          onclick: function (e) {
            e.stopPropagation();
            U7.playItem(item);
          }
        }, ["🔊"])
      ])
    ]);

    var zones = U7.ROOMS.map(function (room, rIdx) {
      return U7.el("button", {
        class: "u7-room-zone",
        type: "button",
        "data-room": room.id,
        onclick: function () { handlePick(room.id, this); }
      }, [
        U7.el("div", { class: "u7-room-thumb" }, [U7.media(room)]),
        U7.el("div", { class: "u7-room-text" }, [
          U7.el("span", { class: "u7-room-name", text: room.title }),
          U7.el("span", { class: "u7-room-sub", text: room.hint })
        ]),
        U7.el("span", { class: "u7-room-key", "aria-hidden": "true", text: String(rIdx + 1) })
      ]);
    });

    var fb = U7.el("p", { class: "u7-feedback", id: "rs-fb", "aria-live": "polite", text: "Drag or tap the room where it belongs." });
    var wrap = U7.el("div", { class: "u7-sorter" }, [
      tray,
      U7.el("div", { class: "u7-rooms-grid" }, zones),
      fb
    ]);

    stageEl.innerHTML = "";
    stageEl.appendChild(wrap);
    bindDrag(tray);
    setTimeout(function () { U7.playItem(item); }, 160);
  }

  function handlePick(roomId, zoneEl) {
    if (locked) return;
    var item = deck[idx];
    var fb = document.getElementById("rs-fb");
    var ok = item.rooms.indexOf(roomId) !== -1;

    if (ok) {
      locked = true;
      if (misses === 0) {
        score++;
        streak++;
      }
      if (zoneEl) zoneEl.classList.add("ok");
      if (fb) {
        fb.textContent = "Nice! " + item.label + " goes in the " + (ROOM_LABELS[roomId] || roomId) + ".";
        fb.className = "u7-feedback ok";
      }
      U7.SFX.ok();
      U7.burst(["✨", "🏠", "⭐"]);
      updateHud();
      setTimeout(function () {
        idx++;
        renderCard();
      }, 900);
    } else {
      misses++;
      streak = 0;
      if (misses === 1) {
        mistakes.push({
          prompt: "Where does " + item.label + " go?",
          yours: ROOM_LABELS[roomId] || roomId,
          answer: formatRooms(item.rooms)
        });
      }
      if (zoneEl) {
        zoneEl.classList.add("no");
        setTimeout(function () { zoneEl.classList.remove("no"); }, 450);
      }
      var tray = document.getElementById("rs-tray");
      if (tray) {
        tray.classList.remove("shake");
        void tray.offsetWidth;
        tray.classList.add("shake");
      }
      if (fb) {
        fb.textContent = "Not quite — try another room!";
        fb.className = "u7-feedback no";
      }
      U7.SFX.wrong();
      updateHud();
    }
  }

  function bindDrag(tray) {
    var startX = 0, startY = 0, active = false, pointerId = null;

    function clearHot() {
      stageEl.querySelectorAll(".u7-room-zone.is-hot").forEach(function (z) {
        z.classList.remove("is-hot");
      });
    }

    function zoneAt(x, y) {
      tray.style.visibility = "hidden";
      var hit = document.elementFromPoint(x, y);
      tray.style.visibility = "";
      return hit ? hit.closest(".u7-room-zone") : null;
    }

    tray.addEventListener("pointerdown", function (e) {
      if (locked || e.target.closest("button")) return;
      active = true;
      pointerId = e.pointerId;
      startX = e.clientX;
      startY = e.clientY;
      tray.classList.add("dragging");
      try { tray.setPointerCapture(pointerId); } catch (_) {}
    });

    tray.addEventListener("pointermove", function (e) {
      if (!active || e.pointerId !== pointerId) return;
      var dx = e.clientX - startX;
      var dy = e.clientY - startY;
      tray.style.transform = "translate3d(" + dx + "px, " + dy + "px, 0) scale(1.02)";
      clearHot();
      var z = zoneAt(e.clientX, e.clientY);
      if (z) z.classList.add("is-hot");
    });

    function finishDrag(e) {
      if (!active || e.pointerId !== pointerId) return;
      active = false;
      tray.classList.remove("dragging");
      tray.style.transform = "";
      var z = zoneAt(e.clientX, e.clientY);
      clearHot();
      if (z) handlePick(z.getAttribute("data-room"), z);
    }

    tray.addEventListener("pointerup", finishDrag);
    tray.addEventListener("pointercancel", finishDrag);
  }

  function onKey(e) {
    if (locked || idx >= deck.length) return;
    if (e.key >= "1" && e.key <= "4") {
      var zones = stageEl.querySelectorAll(".u7-room-zone");
      var z = zones[Number(e.key) - 1];
      if (z) {
        e.preventDefault();
        handlePick(z.getAttribute("data-room"), z);
      }
    } else if (e.key === "r" || e.key === "R") {
      e.preventDefault();
      U7.playItem(deck[idx]);
    }
  }

  function start() {
    U7.stopClip();
    U7.startTimer();
    deck = U7.shuffle(U7.FURNITURE);
    idx = 0;
    score = 0;
    streak = 0;
    misses = 0;
    mistakes = [];
    renderCard();
  }

  var shell = U7.mount({
    title: "Room Sorter",
    eyebrow: "Teen2Teen 1 · Unit 7 · Vocabulary"
  });
  stageEl = shell.stage;
  U7.setShortcuts([
    { key: "1–4", label: "Pick room" },
    { key: "R", label: "Listen again" }
  ]);
  document.addEventListener("keydown", onKey);
  start();
})();
