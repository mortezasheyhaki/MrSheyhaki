/* Design the Room – Teen2Teen 1 Unit 7
 * Furnish each room blueprint (Bedroom, Bathroom, Living Room, Kitchen) by reading clues & picking items. */
(function () {
  "use strict";

  var GAME_ID = "design-room";

  var BLUEPRINTS = [
    { roomId: "bedroom", title: "Bedroom", targets: ["bed", "desk", "chair"] },
    { roomId: "bathroom", title: "Bathroom", targets: ["shower", "bathtub", "toilet", "sink"] },
    { roomId: "living-room", title: "Living Room", targets: ["sofa", "chair"] },
    { roomId: "kitchen", title: "Kitchen", targets: ["fridge", "sink", "chair"] }
  ];

  var BY_ID = {};
  U7.ITEMS.forEach(function (it) { BY_ID[it.id] = it; });

  var TOTAL_SLOTS = BLUEPRINTS.reduce(function (sum, b) { return sum + b.targets.length; }, 0);

  var roomIdx = 0;
  var placed = [];
  var placedTotal = 0;
  var cleanCount = 0;
  var wrongThisRoom = false;
  var locked = false;
  var mistakes = [];
  var stageEl = null;

  function updateHud() {
    U7.setProgress(placedTotal / TOTAL_SLOTS);
    U7.setHud([
      { label: "Room", value: Math.min(roomIdx + 1, BLUEPRINTS.length) + " / " + BLUEPRINTS.length },
      { label: "Placed", value: placedTotal + " / " + TOTAL_SLOTS },
      { label: "Clean Picks", value: cleanCount }
    ]);
  }

  function renderRoom() {
    if (roomIdx >= BLUEPRINTS.length) {
      U7.setProgress(1);
      U7.SFX.win();
      U7.finish({
        gameId: GAME_ID,
        correct: cleanCount,
        total: TOTAL_SLOTS,
        timeMs: U7.stopTimer(),
        mistakes: mistakes,
        onAgain: start
      });
      return;
    }

    locked = false;
    updateHud();

    var bp = BLUEPRINTS[roomIdx];
    var roomObj = BY_ID[bp.roomId];
    var remainingCount = bp.targets.length - placed.length;

    var hearBtn = U7.el("button", {
      type: "button",
      class: "u7-mini-say",
      "aria-label": "Listen to " + roomObj.label,
      onclick: function () { U7.playItem(roomObj); }
    }, ["🔊"]);

    var head = U7.el("div", { class: "u7-blueprint-head" }, [
      U7.el("div", { class: "u7-room-hero" }, [
        U7.el("div", { class: "u7-room-hero-pic" }, [U7.media(roomObj)]),
        U7.el("div", {}, [
          U7.el("h2", { class: "u7-prompt-title", text: bp.title + " Blueprint" }),
          U7.el("p", {
            class: "u7-prompt-sub",
            text: "Pick " + remainingCount + " more item" + (remainingCount === 1 ? "" : "s") + " that belong in this room"
          })
        ])
      ]),
      hearBtn
    ]);

    var floorplan = U7.el("div", { class: "u7-floorplan" }, bp.targets.map(function (tid) {
      var targetItem = BY_ID[tid];
      var isFilled = placed.indexOf(tid) !== -1;
      if (isFilled) {
        return U7.el("div", { class: "u7-slot filled" }, [
          U7.media(targetItem),
          U7.el("span", { text: targetItem.label })
        ]);
      }
      return U7.el("div", { class: "u7-slot" }, [
        U7.el("span", { style: "font-size:1.35rem;", "aria-hidden": "true", text: "📐" }),
        U7.el("span", { text: targetItem.clue })
      ]);
    }));

    var blueprintCard = U7.el("div", { class: "u7-blueprint" }, [head, floorplan]);

    var catalog = U7.el("div", { class: "u7-catalog" }, U7.shuffle(U7.FURNITURE).map(function (item) {
      var used = placed.indexOf(item.id) !== -1;
      return U7.el("button", {
        type: "button",
        class: "u7-cat-item" + (used ? " used" : ""),
        disabled: used,
        onclick: function () { pickItem(item, this); }
      }, [
        U7.media(item),
        U7.el("span", { text: item.label })
      ]);
    }));

    var fb = U7.el("p", {
      class: "u7-feedback",
      id: "dr-fb",
      "aria-live": "polite",
      text: "Tap the furniture items for the " + bp.title.toLowerCase() + "."
    });

    stageEl.innerHTML = "";
    stageEl.appendChild(blueprintCard);
    stageEl.appendChild(catalog);
    stageEl.appendChild(fb);
  }

  function pickItem(item, btn) {
    if (locked) return;
    var bp = BLUEPRINTS[roomIdx];
    var fb = document.getElementById("dr-fb");

    if (bp.targets.indexOf(item.id) !== -1 && placed.indexOf(item.id) === -1) {
      placed.push(item.id);
      placedTotal++;
      if (!wrongThisRoom) cleanCount++;
      wrongThisRoom = false;
      U7.SFX.ok();
      U7.playItem(item);
      U7.burst(["📐", "✨", "🏠"]);

      if (placed.length >= bp.targets.length) {
        locked = true;
        updateHud();
        renderRoom();
        var doneFb = document.getElementById("dr-fb");
        if (doneFb) {
          doneFb.textContent = bp.title + " complete!";
          doneFb.className = "u7-feedback ok";
        }
        setTimeout(function () {
          roomIdx++;
          placed = [];
          wrongThisRoom = false;
          renderRoom();
        }, 950);
      } else {
        renderRoom();
        var okFb = document.getElementById("dr-fb");
        if (okFb) {
          okFb.textContent = "Added " + item.label + " to the " + bp.title.toLowerCase() + "!";
          okFb.className = "u7-feedback ok";
        }
      }
    } else {
      wrongThisRoom = true;
      mistakes.push({
        prompt: bp.title + " item",
        yours: item.label,
        answer: "Pick an item for the " + bp.title.toLowerCase()
      });
      if (btn) {
        btn.classList.add("wrong");
        setTimeout(function () { btn.classList.remove("wrong"); }, 450);
      }
      if (fb) {
        fb.textContent = item.label + " doesn't belong in this blueprint!";
        fb.className = "u7-feedback no";
      }
      U7.SFX.wrong();
    }
  }

  function start() {
    U7.stopClip();
    U7.startTimer();
    roomIdx = 0;
    placed = [];
    placedTotal = 0;
    cleanCount = 0;
    wrongThisRoom = false;
    mistakes = [];
    renderRoom();
  }

  var shell = U7.mount({
    title: "Design the Room",
    eyebrow: "Teen2Teen 1 · Unit 7 · Reading & Vocab"
  });
  stageEl = shell.stage;
  start();
})();
