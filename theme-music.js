/* Site theme song: carries on from page to page (Christmas period only, Dec 15-26). */
(function () {
  "use strict";
  if (window.__msThemeMusic) return;
  window.__msThemeMusic = true;

  var SRC = "https://cdn.imgurl.ir/uploads/x737732_.mp3";
  var MUTE = "ms-music-muted", POS = "ms-music-pos";

  var forced = /[?&]season=(christmas|xmas)/i.test(location.search);
  try {
    if (forced) sessionStorage.setItem("ms-music-preview", "1");
    forced = forced || sessionStorage.getItem("ms-music-preview") === "1";
  } catch (e) {}
  var d = new Date(), md = (d.getMonth() + 1) * 100 + d.getDate();
  if (!forced && (md < 1215 || md > 1226 || md === 1221)) return;

  // no theme song on games, tests, or the arcade home (it has its own music)
  var p = location.pathname.toLowerCase();
  if (/\/(games|multiplayer)\/(?!index\.html)[^/]+/.test(p) ||
      /\/(tests|level-check)\//.test(p) ||
      /\/learningarcade\/(grammar|vocabulary|listening|reading|speaking|writing)\/(?!index\.html)[^/]+/.test(p) ||
      /\/learningarcade\/(index\.html)?$/.test(p)) return;

  function get(s, k) { try { return s.getItem(k); } catch (e) { return null; } }
  function set(s, k, v) { try { s.setItem(k, v); } catch (e) {} }
  function muted() { return get(localStorage, MUTE) === "1"; }

  function start() {
    var audio = new Audio(SRC), button = document.createElement("button"), waiting = false;
    audio.loop = true;
    audio.volume = 0.35;
    var resumeAt = parseFloat(get(sessionStorage, POS)) || 0, ready = !resumeAt;
    audio.addEventListener("loadedmetadata", function () {
      if (resumeAt) audio.currentTime = resumeAt;
      ready = true;
    });

    function save() { if (ready) set(sessionStorage, POS, audio.currentTime); }

    // try at once; if the browser blocks it, start on the next tap or key press
    function play() {
      if (muted() || document.hidden) return;
      var r = audio.play();
      if (r && r.catch) r.catch(wait);
    }
    function wait() {
      if (waiting) return;
      waiting = true;
      document.addEventListener("click", unlock, true);
      document.addEventListener("keydown", unlock, true);
    }
    function unlock(e) {
      if (button.contains(e.target)) return;
      waiting = false;
      document.removeEventListener("click", unlock, true);
      document.removeEventListener("keydown", unlock, true);
      play();
    }

    function paint() {
      button.textContent = muted() ? "🔕 Music off" : "🔔 Music on";
      button.setAttribute("aria-pressed", muted() ? "true" : "false");
      button.setAttribute("aria-label", muted() ? "Turn music on" : "Mute music");
    }
    button.id = "ms-music-btn";
    button.type = "button";
    button.style.cssText = "position:fixed;left:14px;bottom:14px;z-index:60;display:inline-flex;align-items:center;gap:6px;" +
      "padding:9px 14px;border-radius:999px;border:1px solid rgba(255,255,255,0.35);" +
      "background:rgba(20,40,30,0.85);color:#fff;font:700 13px/1 system-ui,-apple-system,sans-serif;" +
      "box-shadow:0 6px 18px rgba(0,0,0,0.25);cursor:pointer;";
    button.addEventListener("click", function (e) {
      e.preventDefault();
      e.stopPropagation();
      set(localStorage, MUTE, muted() ? "0" : "1");
      if (muted()) audio.pause(); else play();
      paint();
    });
    paint();
    document.body.appendChild(button);

    audio.addEventListener("timeupdate", save);
    window.addEventListener("pagehide", function () { save(); audio.pause(); });
    window.addEventListener("pageshow", function (e) {
      if (!e.persisted) return;
      var t = parseFloat(get(sessionStorage, POS));
      if (t) audio.currentTime = t;
      paint();
      play();
    });
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) { save(); audio.pause(); } else play();
    });
    play();
  }

  if (document.body) start();
  else document.addEventListener("DOMContentLoaded", start);
})();
