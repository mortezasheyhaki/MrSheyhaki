/* =========================================================
   Mr. Sheyhaki — Auto-Expiring Seasonal Theme Controller
   Applies seasonal themes to non-game pages ONLY and reverts
   automatically to the original theme when each event ends.

   Priority order (highest wins on overlapping dates):
     1. Yalda Night        Dec 21 (overrides Christmas!)
     2. Teachers' Day      May 2 (Iran) & Oct 5 (World)
     3. Eid al-Fitr        Lunar dates (2026–2030)
     4. Christmas          Dec 15 – Dec 26 (except Dec 21)
     5. New Year's         Dec 27 – Jan 2
     6. Nowruz             Mar 15 – Apr 2
     7. Summer Break       Jun 21 – Jul 10
     8. Back to School     Sep 22 – Oct 5 (Oct 5 → Teachers')
     9. Autumn / Halloween Oct 25 – Nov 1
    10. Ramadan            Lunar dates (2026–2030)

   Preview any theme anytime via URL parameter:
     ?season=yalda | christmas | newyear | nowruz | ramadan |
             eid | summer | school | autumn | teachers | off
   ========================================================= */
(function () {
  "use strict";
  if (window.__MS_SEASONAL_LOADED__) return;
  window.__MS_SEASONAL_LOADED__ = true;

  var SEASON_CSS = "/seasonal-themes.css";

  var THEMES = {
    yalda: {
      greeting: "🍉 Shab-e Yalda Mobarak!",
      particle: "stars",
      countDesktop: 24,
      countMobile: 12
    },
    christmas: {
      greeting: "🎄 Merry Christmas & Happy Holidays!",
      particle: "snow",
      countDesktop: 26,
      countMobile: 14
    },
    newyear: {
      greeting: "✨ Happy New Year!",
      particle: "confetti",
      countDesktop: 20,
      countMobile: 10
    },
    nowruz: {
      greeting: "🌸 Nowruz Mobarak! Happy Spring!",
      particle: "petals",
      countDesktop: 20,
      countMobile: 10
    },
    ramadan: {
      greeting: "🌙 Ramadan Mubarak",
      particle: "stars",
      countDesktop: 18,
      countMobile: 10
    },
    eid: {
      greeting: "🌙 Eid Mubarak!",
      particle: "confetti",
      countDesktop: 20,
      countMobile: 10
    },
    summer: {
      greeting: "☀️ Happy Summer Break!",
      particle: "bubbles",
      countDesktop: 16,
      countMobile: 8
    },
    school: {
      greeting: "📚 Welcome Back to School!",
      particle: "none",
      countDesktop: 0,
      countMobile: 0
    },
    autumn: {
      greeting: "🍂 Happy Autumn & Halloween!",
      particle: "leaves",
      countDesktop: 18,
      countMobile: 9
    },
    teachers: {
      greeting: "🎓 Happy Teachers’ Day!",
      particle: "stars",
      countDesktop: 18,
      countMobile: 9
    }
  };

  // Lunar dates (YYYY-MM-DD inclusive) for Ramadan & Eid al-Fitr (2026–2030)
  var EID_RANGES = [
    ["2026-03-20", "2026-03-21"],
    ["2027-03-09", "2027-03-10"],
    ["2028-02-26", "2028-02-27"],
    ["2029-02-14", "2029-02-15"],
    ["2030-02-04", "2030-02-05"]
  ];

  var RAMADAN_RANGES = [
    ["2026-02-18", "2026-03-19"],
    ["2027-02-08", "2027-03-08"],
    ["2028-01-28", "2028-02-25"],
    ["2029-01-16", "2029-02-13"],
    ["2030-01-05", "2030-02-03"],
    ["2030-12-26", "2031-01-23"]
  ];

  function pad(n) { return n < 10 ? "0" + n : String(n); }

  function inDateRanges(iso, ranges) {
    for (var i = 0; i < ranges.length; i++) {
      if (iso >= ranges[i][0] && iso <= ranges[i][1]) return true;
    }
    return false;
  }

  function detectSeason(testDate) {
    if (!testDate) {
      try {
        var params = new URLSearchParams(window.location.search || "");
        var override = (params.get("season") || "").toLowerCase();
        if (override === "xmas") override = "christmas";
        if (override === "off" || override === "none" || override === "default") return null;
        if (override && Object.prototype.hasOwnProperty.call(THEMES, override)) return override;
      } catch (e) {}
    }

    var now = testDate || new Date();
    var y = now.getFullYear();
    var m = now.getMonth() + 1;
    var d = now.getDate();
    var md = m * 100 + d; // e.g. Dec 21 -> 1221
    var iso = y + "-" + pad(m) + "-" + pad(d);

    // 1. Yalda Night (overrides Christmas!)
    if (md === 1221) return "yalda";

    // 2. Teachers' Day (Iranian Ordibehesht 12 / May 2 & World Oct 5)
    if (md === 502 || md === 1005) return "teachers";

    // 3. Eid al-Fitr (overrides Ramadan & Nowruz)
    if (inDateRanges(iso, EID_RANGES)) return "eid";

    // 4. Christmas (Dec 15–26, with Dec 21 already claimed by Yalda)
    if (md >= 1215 && md <= 1226) return "christmas";

    // 5. New Year's (Dec 27 – Jan 2)
    if (md >= 1227 || md <= 102) return "newyear";

    // 6. Nowruz (Mar 15 – Apr 2)
    if (md >= 315 && md <= 402) return "nowruz";

    // 7. Summer Break (Jun 21 – Jul 10)
    if (md >= 621 && md <= 710) return "summer";

    // 8. Back to School / Mehr (Sep 22 – Oct 5; Oct 5 claimed by Teachers' Day)
    if (md >= 922 && md <= 1005) return "school";

    // 9. Autumn / Halloween (Oct 25 – Nov 1)
    if (md >= 1025 && md <= 1101) return "autumn";

    // 10. Ramadan (lunar calendar 2026–2030)
    if (inDateRanges(iso, RAMADAN_RANGES)) return "ramadan";

    return null;
  }

  function isGamePage() {
    var body = document.body;
    if (body) {
      if (body.classList.contains("game-page")) return true;
      if (body.classList.contains("quiz-page")) return true;
      if (body.dataset && body.dataset.type === "game") return true;
    }

    if (document.querySelector('link[href*="ua-kit.css"]')) return true;

    var p = (window.location.pathname || "/").toLowerCase();
    if (/\/games\/[^/]+/.test(p) && !/\/games\/index\.html$/.test(p)) return true;
    if (/\/multiplayer\/[^/]+/.test(p) && !/\/multiplayer\/index\.html$/.test(p)) return true;
    if (/\/learningarcade\/(grammar|vocabulary|listening|reading|speaking|writing)\/[^/]+/.test(p) &&
        !/\/learningarcade\/(grammar|vocabulary|listening|reading|speaking|writing)\/index\.html$/.test(p)) {
      return true;
    }
    return false;
  }

  function injectCSS() {
    if (document.getElementById("ms-seasonal-css")) return;
    var link = document.createElement("link");
    link.id = "ms-seasonal-css";
    link.rel = "stylesheet";
    link.href = SEASON_CSS;
    document.head.appendChild(link);
  }

  function mountGreeting(seasonKey) {
    if (document.querySelector(".season-greeting")) return;
    var cfg = THEMES[seasonKey];
    if (!cfg || !cfg.greeting) return;
    var kicker = document.querySelector(".hub-hero .hub-kicker");
    if (!kicker || !kicker.parentNode) return;
    var badge = document.createElement("p");
    badge.className = "season-greeting";
    badge.textContent = cfg.greeting;
    kicker.parentNode.insertBefore(badge, kicker);
  }

  function mountParticles(seasonKey) {
    var cfg = THEMES[seasonKey];
    if (!cfg || cfg.particle === "none") return;
    if (document.querySelector(".season-particles")) return;
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    var layer = document.createElement("div");
    layer.className = "season-particles season-particles--" + cfg.particle;
    layer.setAttribute("aria-hidden", "true");

    var isMobile = window.innerWidth < 640;
    var count = isMobile ? cfg.countMobile : cfg.countDesktop;
    var palette = null;
    if (cfg.particle === "confetti") palette = ["#f59e0b", "#fbbf24", "#10b981", "#60a5fa", "#f472b6"];
    if (cfg.particle === "leaves") palette = ["#ea580c", "#d97706", "#b45309", "#9a3412"];

    for (var i = 0; i < count; i++) {
      var el = document.createElement("span");
      el.className = "season-particle";
      var size = (cfg.particle === "petals" || cfg.particle === "leaves")
        ? (8 + Math.random() * 6)
        : (cfg.particle === "confetti" ? (5 + Math.random() * 4) : (3.5 + Math.random() * 4.5));

      el.style.width = size.toFixed(1) + "px";
      el.style.height = (cfg.particle === "confetti" ? (size * 1.45) : size).toFixed(1) + "px";
      el.style.left = (Math.random() * 100).toFixed(2) + "%";

      if (cfg.particle === "stars") {
        el.style.top = (Math.random() * 88).toFixed(2) + "%";
        el.style.animationDuration = (2.8 + Math.random() * 3.4).toFixed(2) + "s";
        el.style.animationDelay = (-Math.random() * 4).toFixed(2) + "s";
      } else {
        el.style.animationDuration = (9 + Math.random() * 10).toFixed(2) + "s";
        el.style.animationDelay = (-Math.random() * 16).toFixed(2) + "s";
        el.style.setProperty("--sp-drift", ((Math.random() * 48) - 24).toFixed(0) + "px");
      }

      if (palette) {
        el.style.background = palette[i % palette.length];
      }
      layer.appendChild(el);
    }
    document.body.appendChild(layer);
  }

  function applyIfAllowed(seasonKey) {
    if (isGamePage()) {
      document.documentElement.removeAttribute("data-season");
      var existing = document.getElementById("ms-seasonal-css");
      if (existing && existing.parentNode) existing.parentNode.removeChild(existing);
      return;
    }
    document.documentElement.setAttribute("data-season", seasonKey);
    injectCSS();
    if (document.body) {
      mountGreeting(seasonKey);
      mountParticles(seasonKey);
    }
  }


  /* ---------- Christmas music: Jingle Bells (synthesised; public-domain tune) ----------
   * Plays only while the Christmas theme is active, so it stops by itself after Dec 26.
   * Browsers block sound until the visitor interacts, so it starts on the first tap or key press.
   * The mute button remembers the visitor's choice. */
  var MUSIC_KEY = "ms-music-muted";
  var MUSIC_BEAT = 0.42;               // seconds per beat (about 143 bpm)
  // [midi note, beats] · E E E / E E E / E G C D E / F F F F / F E E E / E D D E / D G
  var MELODY = [
    [64,1],[64,1],[64,2],[64,1],[64,1],[64,2],[64,1],[67,1],[60,1.5],[62,0.5],[64,4],
    [65,1],[65,1],[65,1],[65,1],[65,1],[64,1],[64,1],[64,1],[64,1],[62,1],[62,1],[64,1],[62,2],[67,4]
  ];
  var MELODY_BEATS = MELODY.reduce(function (n, x) { return n + x[1]; }, 0);
  var BASS = [48, 55];                 // simple root movement under the melody (C3, G3)

  var music = { ctx: null, master: null, started: false, timer: null, next: 0, index: 0, bassIndex: 0, muted: false, button: null };

  function isMuted() { try { return localStorage.getItem(MUSIC_KEY) === "1"; } catch (e) { return false; } }
  function saveMuted(v) { try { localStorage.setItem(MUSIC_KEY, v ? "1" : "0"); } catch (e) {} }

  function midiToHz(n) { return 440 * Math.pow(2, (n - 69) / 12); }

  function bell(time, hz, dur, gain, bus) {
    var ctx = music.ctx;
    var env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, time);
    env.gain.exponentialRampToValueAtTime(gain, time + 0.01);
    env.gain.exponentialRampToValueAtTime(0.0001, time + dur);
    env.connect(bus);
    var a = ctx.createOscillator(); a.type = "sine"; a.frequency.value = hz; a.connect(env);
    var b = ctx.createOscillator(); b.type = "sine"; b.frequency.value = hz * 2.76;
    var bg = ctx.createGain(); bg.gain.value = 0.25; b.connect(bg); bg.connect(env);
    a.start(time); a.stop(time + dur + 0.05);
    b.start(time); b.stop(time + dur + 0.05);
  }

  function pluck(time, hz, dur, gain, bus) {
    var ctx = music.ctx;
    var env = ctx.createGain();
    env.gain.setValueAtTime(gain, time);
    env.gain.exponentialRampToValueAtTime(0.0001, time + dur);
    env.connect(bus);
    var o = ctx.createOscillator(); o.type = "triangle"; o.frequency.value = hz; o.connect(env);
    o.start(time); o.stop(time + dur + 0.05);
  }

  function schedule() {
    var ctx = music.ctx;
    while (music.next < ctx.currentTime + 0.25) {
      var note = MELODY[music.index];
      var dur = note[1] * MUSIC_BEAT;
      if (note[0] > 0) bell(music.next, midiToHz(note[0]), Math.max(0.3, dur * 1.6), 0.16, music.master);
      music.next += dur;
      music.index = (music.index + 1) % MELODY.length;
    }
    // bass: one note per beat, on a steady pulse
    if (!music.bassNext || music.bassNext < ctx.currentTime) music.bassNext = ctx.currentTime + 0.05;
    while (music.bassNext < ctx.currentTime + 0.25) {
      pluck(music.bassNext, midiToHz(BASS[music.bassIndex]), MUSIC_BEAT * 0.9, 0.06, music.master);
      music.bassNext += MUSIC_BEAT * 2;
      music.bassIndex = (music.bassIndex + 1) % BASS.length;
    }
  }

  function startMusic() {
    if (music.started || isMuted()) return;
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!music.ctx) {
      music.ctx = new AC();
      music.master = music.ctx.createGain();
      music.master.gain.value = 0.5;
      music.master.connect(music.ctx.destination);
    }
    if (music.ctx.state === "suspended") music.ctx.resume();
    music.started = true;
    music.next = music.ctx.currentTime + 0.1;
    music.index = 0;
    schedule();
    music.timer = setInterval(schedule, 120);
  }

  function stopMusic() {
    music.started = false;
    if (music.timer) { clearInterval(music.timer); music.timer = null; }
    if (music.ctx && music.ctx.state === "running") music.ctx.suspend();
  }

  function paintButton() {
    if (!music.button) return;
    var muted = isMuted();
    music.button.textContent = muted ? "🔕 Music off" : "🔔 Music on";
    music.button.setAttribute("aria-pressed", muted ? "true" : "false");
    music.button.setAttribute("aria-label", muted ? "Turn Christmas music on" : "Mute Christmas music");
  }

  function toggleMusic(e) {
    if (e) { e.preventDefault(); e.stopPropagation(); }
    var nowMuted = !isMuted();
    saveMuted(nowMuted);
    if (nowMuted) {
      stopMusic();
    } else {
      startMusic();
    }
    paintButton();
  }

  function mountMusicButton() {
    if (document.getElementById("ms-music-btn")) return;
    var btn = document.createElement("button");
    btn.id = "ms-music-btn";
    btn.type = "button";
    btn.style.cssText = "position:fixed;left:14px;bottom:14px;z-index:60;display:inline-flex;align-items:center;gap:6px;" +
      "padding:9px 14px;border-radius:999px;border:1px solid rgba(255,255,255,0.35);" +
      "background:rgba(20,40,30,0.85);color:#fff;font:700 13px/1 system-ui,-apple-system,sans-serif;" +
      "box-shadow:0 6px 18px rgba(0,0,0,0.25);cursor:pointer;-webkit-tap-highlight-color:transparent;";
    btn.addEventListener("click", toggleMusic);
    document.body.appendChild(btn);
    music.button = btn;
    paintButton();
  }

  function mountMusicIfChristmas(seasonKey) {
    if (seasonKey !== "christmas") return;     // the music ends when the Christmas theme ends
    if (isGamePage()) return;                 // same pages as the theme
    if (!document.body) return;
    mountMusicButton();
    // the first tap or key press starts the music (browsers block sound before that)
    var unlock = function () {
      if (!isMuted()) startMusic();
      document.removeEventListener("pointerdown", unlock, true);
      document.removeEventListener("keydown", unlock, true);
    };
    document.addEventListener("pointerdown", unlock, true);
    document.addEventListener("keydown", unlock, true);
    // pause when the page is hidden, carry on when it is shown again
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) { if (music.ctx && music.ctx.state === "running") music.ctx.suspend(); }
      else if (music.started && !isMuted() && music.ctx) { music.ctx.resume(); }
    });
  }

  var season = detectSeason();
  if (!season) return;

  if (!isGamePage()) {
    document.documentElement.setAttribute("data-season", season);
    injectCSS();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () { applyIfAllowed(season); mountMusicIfChristmas(season); });
  } else {
    applyIfAllowed(season);
    mountMusicIfChristmas(season);
  }
})();
