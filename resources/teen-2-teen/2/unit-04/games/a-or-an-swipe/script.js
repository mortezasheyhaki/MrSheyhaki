/* Unit 4 · A or An swipe: swipe LEFT for "an", swipe RIGHT for "a" */
(function () {
  "use strict";

  var U4 = window.U4;
  if (!U4) return;
  var GAME = "a-or-an-swipe";
  var THRESHOLD = 90;

  var app = U4.mount({ title: "A or An?", eyebrow: "Unit 4 · Articles", backHref: "../" });
  var stage = app.stage;

  var deck = [];
  var index = 0;
  var correct = 0;
  var busy = false;
  var finished = false;
  var card = null;
  var feedback = null;

  function current() { return deck[index]; }

  function render() {
    stage.innerHTML = "";
    if (finished) return;
    var it = current();
    busy = false;
    U4.setProgress(index / deck.length);

    feedback = U4.el("p", { class: "u4-hint", "aria-live": "polite" });
    card = U4.el("div", { class: "sw-card", role: "group", "aria-label": "Picture card" }, [
      U4.el("span", { class: "sw-tag left", "aria-hidden": "true", text: "AN" }),
      U4.el("span", { class: "sw-tag right", "aria-hidden": "true", text: "A" }),
      U4.media(it, "sw-picture"),
      U4.el("button", {
        class: "u4-speak", type: "button", "aria-label": "Listen",
        onclick: function (e) {
          e.stopPropagation();
          U4.SFX.tap();
          U4.playClip(it.audio);
        }
      }, ["🔊"])
    ]);
    bindGesture(card);

    var pad = U4.el("div", { class: "sw-pad" }, [
      U4.el("button", { class: "u4-btn left", type: "button", onclick: function () { decide("an"); } }, ["← AN"]),
      U4.el("button", { class: "u4-btn right", type: "button", onclick: function () { decide("a"); } }, ["A →"])
    ]);

    var pile = U4.el("div", { class: "sw-stage" }, [
      index < deck.length - 1 ? U4.el("div", { class: "sw-stack", "aria-hidden": "true" }) : null,
      card
    ]);
    stage.appendChild(U4.el("span", { class: "fc-count", text: (index + 1) + " / " + deck.length }));
    stage.appendChild(pile);
    stage.appendChild(feedback);
    stage.appendChild(pad);
    stage.appendChild(U4.el("p", { class: "sw-legend", text: "Swipe left for AN · Swipe right for A" }));
  }

  // Drag the card. Release past the threshold to answer.
  function bindGesture(node) {
    var startX = 0, dx = 0, dragging = false, pointerId = null;

    node.addEventListener("pointerdown", function (e) {
      if (busy || e.target.closest(".u4-speak")) return;
      dragging = true;
      pointerId = e.pointerId;
      startX = e.clientX;
      dx = 0;
      node.classList.add("dragging");
      try { node.setPointerCapture(pointerId); } catch (err) {}
    });
    node.addEventListener("pointermove", function (e) {
      if (!dragging) return;
      dx = e.clientX - startX;
      node.style.transform = "translateX(" + dx + "px) rotate(" + dx / 18 + "deg)";
      node.querySelector(".sw-tag.left").style.opacity = dx < -20 ? Math.min(1, -dx / THRESHOLD) : 0;
      node.querySelector(".sw-tag.right").style.opacity = dx > 20 ? Math.min(1, dx / THRESHOLD) : 0;
    });
    function release() {
      if (!dragging) return;
      dragging = false;
      node.classList.remove("dragging");
      if (pointerId !== null) { try { node.releasePointerCapture(pointerId); } catch (err) {} }
      pointerId = null;
      if (Math.abs(dx) >= THRESHOLD) {
        decide(dx < 0 ? "an" : "a");
      } else {
        node.style.transform = "";
        node.querySelector(".sw-tag.left").style.opacity = 0;
        node.querySelector(".sw-tag.right").style.opacity = 0;
      }
    }
    node.addEventListener("pointerup", release);
    node.addEventListener("pointercancel", release);
  }

  function decide(choice) {
    if (busy || finished) return;
    busy = true;
    var it = current();
    var isRight = choice === it.article;
    if (isRight) {
      correct += 1;
      U4.SFX.swipe();
      U4.burst(["⭐", "✨"]);
      feedback.className = "u4-hint good";
      feedback.textContent = "Yes! " + it.article + " " + it.word + ".";
    } else {
      U4.SFX.wrong();
      feedback.className = "u4-hint bad";
      feedback.textContent = "It is " + it.article + " " + it.word + ".";
    }
    card.classList.add(choice === "an" ? "fly-left" : "fly-right");
    setTimeout(next, isRight ? 480 : 950);
  }

  function next() {
    index += 1;
    if (index >= deck.length) return finish();
    render();
  }

  function finish() {
    finished = true;
    stage.innerHTML = "";
    U4.SFX.win();
    U4.setProgress(1);
    U4.finish({
      gameId: GAME,
      correct: correct,
      total: deck.length,
      timeMs: U4.stopTimer(),
      onAgain: restart,
      backHref: "../"
    });
  }

  function restart() {
    deck = U4.shuffle(U4.ITEMS);
    index = 0;
    correct = 0;
    finished = false;
    U4.startTimer();
    render();
  }

  document.addEventListener("keydown", function (e) {
    if (e.key === "ArrowLeft") { e.preventDefault(); decide("an"); }
    else if (e.key === "ArrowRight") { e.preventDefault(); decide("a"); }
  });

  restart();
})();
