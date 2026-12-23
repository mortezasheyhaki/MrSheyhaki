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
      countMobile: 14,
      mascotImg: "https://cdn.imgurl.ir/uploads/p98788_.png"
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

  function applyMascotImage(seasonKey) {
    var img = document.getElementById("hubCharacterImg") || document.querySelector(".hub-character-img");
    if (!img) return;
    var defaultSrc = img.getAttribute("data-default-src") || img.getAttribute("src") || "";
    if (defaultSrc && !img.getAttribute("data-default-src")) {
      img.setAttribute("data-default-src", defaultSrc);
    }
    var cfg = seasonKey ? THEMES[seasonKey] : null;
    var targetSrc = (cfg && cfg.mascotImg) ? cfg.mascotImg : defaultSrc;
    if (!targetSrc) return;
    if (cfg && cfg.mascotImg) {
      if (img.getAttribute("src") !== targetSrc && img.getAttribute("data-seasonal-failed") !== targetSrc) {
        img.setAttribute("data-seasonal-active", "1");
        img.setAttribute("src", targetSrc);
      }
    } else if (img.getAttribute("data-seasonal-active") === "1" && defaultSrc) {
      img.removeAttribute("data-seasonal-active");
      img.setAttribute("src", defaultSrc);
    }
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
      applyMascotImage(seasonKey);
      mountGreeting(seasonKey);
      mountParticles(seasonKey);
    }
  }


  var season = detectSeason();
  if (!season) return;

  if (!isGamePage()) {
    document.documentElement.setAttribute("data-season", season);
    injectCSS();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () { applyIfAllowed(season); });
  } else {
    applyIfAllowed(season);
   
  }
})();
