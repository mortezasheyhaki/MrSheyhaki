/* Swipe: male / female / male or female. Teen2Teen 2, Unit 1. */
(function () {
  "use strict";
  var GAME_ID = "t2t2-u1-swipe-family";
  var SIDES = { left: "male", up: "male or female", right: "female" };
  var ARROWS = { left: "←", up: "↑", right: "→" };
  var WORDS = {
    left: ["son", "uncle", "boyfriend"],
    right: ["aunt", "daughter", "girlfriend"],
    up: ["cousin", "classmate", "neighbor", "teammate"]
  };
  var app = document.getElementById("game-app");
  var queue, index, score, missed, busy, from, timer;

  function $(id) { return document.getElementById(id); }
  function sfx(n) { try { if (window.LASfx && LASfx[n]) LASfx[n](); } catch (e) {} }

  function start() {
    clearTimeout(timer);
    queue = [];
    Object.keys(WORDS).forEach(function (side) {
      WORDS[side].forEach(function (w) { queue.push({ word: w, side: side }); });
    });
    for (var i = queue.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1)), t = queue[i]; queue[i] = queue[j]; queue[j] = t;
    }
    index = 0; score = 0; missed = false; busy = false;
    try { if (window.LAFinish) LAFinish.startTimer(); } catch (e) {}
    render();
  }

  function render() {
    busy = false; from = null;
    app.innerHTML =
      '<header class="top"><a class="back" href="../" aria-label="Back to games">←</a>' +
      '<div class="bar"><i style="width:' + index * 100 / queue.length + '%"></i></div>' +
      '<span class="count">' + (index + 1) + " / " + queue.length + "</span></header>" +
      '<section class="card" id="area"><h1>Swipe the word: left, up or right</h1>' +
      '<div class="word" id="word">' + queue[index].word + "</div>" +
      '<p class="msg" id="msg" aria-live="polite">Swipe, tap a button or use the arrow keys.</p></section>' +
      '<div class="zones">' + ["left", "up", "right"].map(function (s) {
        return '<button type="button" class="zone" data-side="' + s + '"><b>' + ARROWS[s] + "</b>" + SIDES[s] + "</button>";
      }).join("") + "</div>";
    var area = $("area");
    area.addEventListener("pointerdown", down);
    area.addEventListener("pointermove", move);
    area.addEventListener("pointerup", up);
    area.addEventListener("pointercancel", reset);
  }

  function direction(dx, dy) {
    if (-dy > 60 && -dy > Math.abs(dx)) return "up";
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy)) return dx < 0 ? "left" : "right";
    return null;
  }
  function light(side) {
    app.querySelectorAll(".zone").forEach(function (z) { z.classList.toggle("on", z.dataset.side === side); });
  }
  function down(e) {
    if (busy) return;
    from = { x: e.clientX, y: e.clientY };
    $("area").setPointerCapture(e.pointerId);
    $("word").classList.add("drag");
  }
  function move(e) {
    if (!from || busy) return;
    var dx = e.clientX - from.x, dy = e.clientY - from.y;
    $("word").style.transform = "translate(" + dx + "px," + dy + "px) rotate(" + dx / 25 + "deg)";
    light(direction(dx, dy));
  }
  function up(e) {
    if (!from) return;
    var side = direction(e.clientX - from.x, e.clientY - from.y);
    if (side) choose(side); else reset();
  }
  function reset() {
    from = null;
    var w = $("word");
    if (!w) return;
    w.classList.remove("drag");
    w.style.transform = "";
    light(null);
  }

  function choose(side) {
    if (busy || !$("word")) return;
    var item = queue[index], w = $("word");
    reset();
    if (side !== item.side) {
      missed = true;
      sfx("wrong");
      w.classList.add("bad");
      $("msg").textContent = "Not quite. Try again.";
      return;
    }
    busy = true;
    if (!missed) score++;
    sfx("correct");
    w.classList.remove("bad");
    w.classList.add("good");
    light(side);
    w.style.transform = { left: "translateX(-120vw)", right: "translateX(120vw)", up: "translateY(-100vh)" }[side];
    w.style.opacity = "0";
    $("msg").textContent = item.word + ": " + SIDES[side];
    timer = setTimeout(function () {
      index++; missed = false;
      if (index < queue.length) render(); else finish();
    }, 600);
  }

  function finish() {
    var total = queue.length, stars = score >= 9 ? 3 : score >= 7 ? 2 : score >= 4 ? 1 : 0;
    var order = ["left", "right", "up"];
    sfx("celebrate");
    app.innerHTML = '<section class="card"><h1>You got ' + score + " of " + total + " on the first try</h1><table><tr>" +
      order.map(function (s) { return "<th>" + SIDES[s] + "</th>"; }).join("") + "</tr><tr>" +
      order.map(function (s) { return "<td>" + WORDS[s].join("<br>") + "</td>"; }).join("") + "</tr></table>" +
      '<button type="button" class="btn primary" id="again" style="flex:0;padding:0 32px;white-space:nowrap">Play again</button>' +
      '<a href="../">Back to games</a></section>';
    $("again").onclick = start;
    try {
      if (window.LAFinish) LAFinish.show({ gameId: GAME_ID, score: score, total: total, stars: stars,
        timeMs: LAFinish.stopTimer(), onAgain: start, backHref: "../" });
    } catch (e) {}
  }

  app.addEventListener("click", function (e) {
    var z = e.target.closest(".zone");
    if (z) choose(z.dataset.side);
  });
  document.addEventListener("keydown", function (e) {
    var side = { ArrowLeft: "left", ArrowUp: "up", ArrowRight: "right" }[e.key];
    if (side) { e.preventDefault(); choose(side); }
  });
  start();
})();
