/* =========================================================
   Mr. Sheyhaki — Mobile App & PWA Controller
   - Ensures manifest, apple-touch-icon, theme-color meta tags
   - Registers /sw.js and shows a "Tap to refresh" update toast
   - Mounts a thumb-friendly mobile bottom navigation bar
   - Shows a dismissible mobile install banner + footer button
   - Safe-area aware offline status indicator
   - Exposes MSHaptics and MSWakeLock (auto wake lock during audio playback)
   ========================================================= */
(function () {
  "use strict";
  if (window.__MS_PWA_LOADED__) return;
  window.__MS_PWA_LOADED__ = true;

  var INSTALL_DISMISS_KEY = "msInstallBannerDismissedAt";
  var INSTALL_DISMISS_DAYS_MS = 7 * 24 * 60 * 60 * 1000;
  var deferredPrompt = null;
  var waitingWorker = null;
  var reloadingForUpdate = false;

  var isStandalone = (function () {
    try {
      return window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
    } catch (e) {
      return false;
    }
  })();
  var isIOS = /iphone|ipad|ipod/.test((navigator.userAgent || "").toLowerCase());
  var isMobileViewport = (function () {
    try {
      return window.matchMedia("(max-width: 768px)").matches;
    } catch (e) {
      return false;
    }
  })();

  /* ── Gentle haptics helper ─────────────────────────────────────── */
  function vibrate(pattern) {
    try {
      if (navigator && typeof navigator.vibrate === "function") {
        navigator.vibrate(pattern);
      }
    } catch (e) {}
  }
  window.MSHaptics = {
    tap: function () { vibrate(8); },
    win: function () { vibrate([20, 36, 24]); },
    warn: function () { vibrate([30, 30, 30]); }
  };

  /* ── Screen wake lock helper (auto-enabled while audio/video plays) */
  var wakeSentinel = null;
  var wakeRequests = 0;

  async function requestWakeLock() {
    if (!("wakeLock" in navigator) || document.visibilityState !== "visible") return;
    if (wakeSentinel) return;
    try {
      wakeSentinel = await navigator.wakeLock.request("screen");
      wakeSentinel.addEventListener("release", function () {
        wakeSentinel = null;
      });
    } catch (e) {}
  }

  function releaseWakeLock() {
    if (wakeSentinel) {
      try { wakeSentinel.release(); } catch (e) {}
      wakeSentinel = null;
    }
  }

  function updateAutoWakeLock() {
    var shouldHold = wakeRequests > 0;
    if (!shouldHold) {
      var media = document.querySelectorAll("audio, video");
      for (var i = 0; i < media.length; i++) {
        if (!media[i].paused && !media[i].ended) {
          shouldHold = true;
          break;
        }
      }
    }
    if (shouldHold) requestWakeLock();
    else releaseWakeLock();
  }

  window.MSWakeLock = {
    hold: function () { wakeRequests += 1; updateAutoWakeLock(); },
    release: function () { wakeRequests = Math.max(0, wakeRequests - 1); updateAutoWakeLock(); }
  };

  document.addEventListener("play", updateAutoWakeLock, true);
  document.addEventListener("pause", updateAutoWakeLock, true);
  document.addEventListener("ended", updateAutoWakeLock, true);
  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState === "visible") updateAutoWakeLock();
  });

  /* ── Ensure manifest & iOS meta tags ───────────────────────────── */
  function ensureMeta(attr, name, content) {
    if (document.querySelector("meta[" + attr + '="' + name + '"]')) return;
    var m = document.createElement("meta");
    m.setAttribute(attr, name);
    m.setAttribute("content", content);
    document.head.appendChild(m);
  }

  function ensureLink(rel, href, extra) {
    if (document.querySelector('link[rel="' + rel + '"]')) return;
    var l = document.createElement("link");
    l.rel = rel;
    l.href = href;
    if (extra) {
      Object.keys(extra).forEach(function (k) { l.setAttribute(k, extra[k]); });
    }
    document.head.appendChild(l);
  }

  function injectHeadTags() {
    if (!document.head) return;
    ensureLink("manifest", "/manifest.json");
    ensureLink("icon", "/icon.svg", { type: "image/svg+xml" });
    ensureLink("apple-touch-icon", "/apple-touch-icon.png");
    ensureMeta("name", "theme-color", "#6d28d9");
    ensureMeta("name", "mobile-web-app-capable", "yes");
    ensureMeta("name", "apple-mobile-web-app-capable", "yes");
    ensureMeta("name", "apple-mobile-web-app-status-bar-style", "default");
    ensureMeta("name", "apple-mobile-web-app-title", "Mr. Sheyhaki");
  }

  function isDismissedRecently() {
    try {
      var ts = Number(localStorage.getItem(INSTALL_DISMISS_KEY) || 0);
      return ts > 0 && Date.now() - ts < INSTALL_DISMISS_DAYS_MS;
    } catch (e) {
      return false;
    }
  }

  function shouldShowBottomNav() {
    if (!document.body) return false;
    var b = document.body.classList;
    if (b.contains("game-page") || b.contains("quiz-page") || b.contains("auth-page") || b.contains("wheel-page") || b.contains("is-solo")) {
      return false;
    }
    var p = (location.pathname || "/").toLowerCase();
    if (p.indexOf("/auth-system/login") !== -1) return false;
    if (p.indexOf("/tools/pickerwheel") !== -1) return false;
    return true;
  }

  function injectStyles() {
    if (document.getElementById("ms-pwa-css")) return;
    var st = document.createElement("style");
    st.id = "ms-pwa-css";
    st.textContent =
      ".ms-install-btn{display:inline-flex;align-items:center;gap:6px;min-height:40px;padding:0 14px;border-radius:10px;border:1.5px solid var(--hm-border,rgba(15,23,42,.14));background:var(--hm-surface,#fff);color:var(--hm-text,#0f172a);font:700 0.84rem/1 'Plus Jakarta Sans',system-ui,sans-serif;cursor:pointer;white-space:nowrap;touch-action:manipulation;transition:border-color .15s ease,transform .15s ease;}" +
      ".ms-install-btn:hover{border-color:var(--hm-accent,#6d28d9);transform:translateY(-1px);}" +
      ".ms-install-btn[hidden]{display:none!important;}" +

      /* Bottom mobile navigation bar */
      ".ms-bottom-nav{display:none;}" +
      "@media (max-width:768px){" +
        "body.ms-has-bottom-nav{padding-bottom:calc(68px + env(safe-area-inset-bottom))!important;}" +
        ".ms-bottom-nav{position:fixed;left:0;right:0;bottom:0;z-index:880;display:grid;grid-template-columns:repeat(5,minmax(0,1fr));align-items:stretch;background:rgba(255,255,255,.94);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);border-top:1px solid rgba(15,23,42,.12);padding:4px max(6px,env(safe-area-inset-right)) calc(6px + env(safe-area-inset-bottom)) max(6px,env(safe-area-inset-left));box-shadow:0 -6px 24px rgba(15,23,42,.08);}" +
        "html[data-theme='dark'] .ms-bottom-nav{background:rgba(11,16,32,.94);border-top-color:rgba(148,163,184,.2);box-shadow:0 -8px 28px rgba(0,0,0,.45);}" +
        ".ms-bnav-link{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;min-height:52px;padding:6px 4px;border-radius:12px;text-decoration:none;color:#64748b;font:700 11px/1.1 'Plus Jakarta Sans',system-ui,sans-serif;letter-spacing:.01em;touch-action:manipulation;-webkit-tap-highlight-color:transparent;transition:color .14s ease,background-color .14s ease,transform .1s ease;}" +
        "html[data-theme='dark'] .ms-bnav-link{color:#94a3b8;}" +
        ".ms-bnav-link svg{width:21px;height:21px;flex-shrink:0;}" +
        ".ms-bnav-link:active{transform:scale(.94);}" +
        ".ms-bnav-link.is-active{color:#6d28d9;background:rgba(109,40,217,.09);}" +
        "html[data-theme='dark'] .ms-bnav-link.is-active{color:#c4b5fd;background:rgba(139,92,246,.2);}" +
        /* Avoid duplicating Home / Arcade / Live inside the top mobile drawer when the bottom bar is shown */
        "body.ms-has-bottom-nav .mobile-nav-drawer a.ms-bnav-dup{display:none!important;}" +
      "}" +

      /* Dismissible mobile install banner */
      ".ms-install-banner{position:fixed;left:max(12px,env(safe-area-inset-left));right:max(12px,env(safe-area-inset-right));bottom:calc(12px + env(safe-area-inset-bottom));z-index:920;display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 12px;border-radius:14px;background:rgba(15,23,42,.95);color:#f8fafc;border:1px solid rgba(167,139,250,.45);box-shadow:0 14px 32px rgba(2,6,23,.38);font-family:'Plus Jakarta Sans',system-ui,sans-serif;}" +
      "body.ms-has-bottom-nav .ms-install-banner{bottom:calc(74px + env(safe-area-inset-bottom));}" +
      ".ms-install-banner[hidden]{display:none!important;}" +
      ".ms-ib-text{min-width:0;flex:1;}" +
      ".ms-ib-text strong{display:block;font-size:0.86rem;line-height:1.2;}" +
      ".ms-ib-text span{display:block;font-size:0.75rem;color:#cbd5e1;line-height:1.25;margin-top:2px;}" +
      ".ms-ib-actions{display:flex;align-items:center;gap:6px;flex-shrink:0;}" +
      ".ms-ib-go{min-height:38px;padding:0 13px;border:0;border-radius:10px;background:#7c3aed;color:#fff;font:700 0.82rem/1 'Plus Jakarta Sans',system-ui,sans-serif;cursor:pointer;white-space:nowrap;touch-action:manipulation;}" +
      ".ms-ib-close{width:34px;height:34px;border:0;border-radius:9px;background:rgba(255,255,255,.12);color:#e2e8f0;font-size:1.1rem;line-height:1;cursor:pointer;touch-action:manipulation;}" +

      /* Safe-area aware offline & update toasts */
      ".ms-offline-toast,.ms-update-toast{position:fixed;left:max(14px,env(safe-area-inset-left));right:max(14px,env(safe-area-inset-right));margin:0 auto;max-width:420px;bottom:calc(16px + env(safe-area-inset-bottom));z-index:999;display:inline-flex;align-items:center;justify-content:center;gap:9px;padding:10px 14px;border-radius:12px;color:#fff;font:700 0.82rem/1.25 'Plus Jakarta Sans',system-ui,sans-serif;box-shadow:0 12px 28px rgba(0,0,0,.28);}" +
      "body.ms-has-bottom-nav .ms-offline-toast,body.ms-has-bottom-nav .ms-update-toast{bottom:calc(76px + env(safe-area-inset-bottom));}" +
      ".ms-offline-toast{background:#b45309;}" +
      ".ms-offline-dot{width:8px;height:8px;border-radius:999px;background:#fff;flex-shrink:0;}" +
      ".ms-update-toast{background:#4c1d95;border:1px solid rgba(196,181,253,.55);justify-content:space-between;}" +
      ".ms-update-btn{min-height:36px;padding:0 12px;border:0;border-radius:9px;background:#fff;color:#4c1d95;font:800 0.8rem/1 'Plus Jakarta Sans',system-ui,sans-serif;cursor:pointer;white-space:nowrap;touch-action:manipulation;}" +

      /* iOS install guide modal */
      ".ms-ios-backdrop{position:fixed;inset:0;z-index:1200;display:flex;align-items:center;justify-content:center;padding:max(18px,env(safe-area-inset-top)) max(18px,env(safe-area-inset-right)) max(18px,env(safe-area-inset-bottom)) max(18px,env(safe-area-inset-left));background:rgba(15,23,42,.56);backdrop-filter:blur(4px);}" +
      ".ms-ios-card{width:100%;max-width:360px;padding:24px;border-radius:20px;background:var(--hm-surface,#fff);color:var(--hm-text,#0f172a);border:1px solid var(--hm-border,rgba(15,23,42,.12));box-shadow:0 24px 54px rgba(0,0,0,.28);font-family:'Plus Jakarta Sans',system-ui,sans-serif;}" +
      ".ms-ios-card h3{margin:0 0 8px;font-size:1.12rem;font-weight:800;}" +
      ".ms-ios-card p{margin:0 0 16px;font-size:0.92rem;line-height:1.55;color:var(--hm-muted,#475569);}" +
      ".ms-ios-close{width:100%;min-height:44px;border:0;border-radius:12px;background:var(--hm-accent,#6d28d9);color:#fff;font:700 0.92rem 'Plus Jakarta Sans',system-ui,sans-serif;cursor:pointer;touch-action:manipulation;}" +
      "@media (min-width:769px){.ms-install-banner{max-width:390px;left:auto;right:20px;}}";
    document.head.appendChild(st);
  }

  function showIOSGuide() {
    if (document.getElementById("ms-ios-modal")) return;
    var bd = document.createElement("div");
    bd.id = "ms-ios-modal";
    bd.className = "ms-ios-backdrop";
    bd.setAttribute("role", "dialog");
    bd.setAttribute("aria-modal", "true");
    bd.innerHTML =
      '<div class="ms-ios-card">' +
        "<h3>Install on iPhone or iPad</h3>" +
        "<p>1. Tap the <strong>Share</strong> icon in Safari.<br>2. Scroll down and tap <strong>Add to Home Screen</strong>.<br>3. Tap <strong>Add</strong> to open Mr. Sheyhaki like an app.</p>" +
        '<button type="button" class="ms-ios-close" id="ms-ios-close">Got it</button>' +
      "</div>";
    bd.addEventListener("click", function (e) {
      if (e.target === bd || e.target.id === "ms-ios-close") bd.remove();
    });
    document.body.appendChild(bd);
  }

  function triggerInstall() {
    vibrate(10);
    if (deferredPrompt) {
      deferredPrompt.prompt();
      deferredPrompt.userChoice.then(function (choice) {
        if (choice && choice.outcome === "accepted") {
          deferredPrompt = null;
          hideInstallUI();
        }
      }).catch(function () {});
      return;
    }
    if (isIOS) showIOSGuide();
  }

  function hideInstallUI() {
    var btn = document.getElementById("msInstallBtn");
    if (btn) btn.hidden = true;
    var banner = document.getElementById("msInstallBanner");
    if (banner) banner.hidden = true;
  }

  function mountInstallButton() {
    if (isStandalone) return;
    var isGame = document.body && (document.body.classList.contains("game-page") || document.body.classList.contains("quiz-page"));
    if (isGame) return;

    var host = document.querySelector(".site-footer .footer-links");
    if (!host || document.getElementById("msInstallBtn")) return;

    var btn = document.createElement("button");
    btn.type = "button";
    btn.id = "msInstallBtn";
    btn.className = "ms-install-btn";
    btn.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M5 20h14"/></svg><span>Install App</span>';
    btn.hidden = !(deferredPrompt || isIOS);
    btn.addEventListener("click", triggerInstall);
    host.insertBefore(btn, host.firstChild);
  }

  function mountInstallBanner() {
    if (isStandalone || !isMobileViewport || isDismissedRecently()) return;
    if (!shouldShowBottomNav()) return;
    if (!(deferredPrompt || isIOS)) return;
    if (document.getElementById("msInstallBanner") || !document.body) return;

    var b = document.createElement("div");
    b.id = "msInstallBanner";
    b.className = "ms-install-banner";
    b.setAttribute("role", "region");
    b.setAttribute("aria-label", "Install app");
    b.innerHTML =
      '<div class="ms-ib-text">' +
        "<strong>Install Mr. Sheyhaki</strong>" +
        "<span>" + (isIOS ? "Add to Home Screen for faster phone access" : "Open full screen with offline pages") + "</span>" +
      "</div>" +
      '<div class="ms-ib-actions">' +
        '<button type="button" class="ms-ib-go" id="msIbGo">Install</button>' +
        '<button type="button" class="ms-ib-close" id="msIbClose" aria-label="Dismiss install banner">×</button>' +
      "</div>";
    b.querySelector("#msIbGo").addEventListener("click", triggerInstall);
    b.querySelector("#msIbClose").addEventListener("click", function () {
      try { localStorage.setItem(INSTALL_DISMISS_KEY, String(Date.now())); } catch (e) {}
      b.remove();
    });
    document.body.appendChild(b);
  }

  function activeNavKey() {
    var p = (location.pathname || "/").toLowerCase();
    if (p === "/" || p === "/index.html") return "home";
    if (p.indexOf("/multiplayer") === 0) return "multiplayer";
    if (p.indexOf("/learningarcade/leaderboard") === 0) return "rank";
    if (p.indexOf("/learningarcade/profile") === 0 || p.indexOf("/dashboard") === 0) return "profile";
    if (p.indexOf("/learningarcade") === 0) return "arcade";
    return "";
  }

  function mountBottomNav() {
    if (!shouldShowBottomNav() || document.getElementById("msBottomNav") || !document.body) return;
    var active = activeNavKey();
    var items = [
      { key: "home", href: "/", label: "Home", icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5"/></svg>' },
      { key: "arcade", href: "/learningarcade/", label: "Arcade", icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="6" width="20" height="12" rx="4"/><path d="M6 12h4M8 10v4"/><circle cx="15.5" cy="11" r="1"/><circle cx="18" cy="13" r="1"/></svg>' },
      { key: "multiplayer", href: "/multiplayer/", label: "Live", icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>' },
      { key: "rank", href: "/learningarcade/leaderboard/", label: "Rankings", icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/></svg>' },
      { key: "profile", href: "/learningarcade/profile/", label: "Profile", icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 20a8 8 0 0 1 16 0"/></svg>' }
    ];

    var nav = document.createElement("nav");
    nav.id = "msBottomNav";
    nav.className = "ms-bottom-nav";
    nav.setAttribute("aria-label", "Quick navigation");

    items.forEach(function (it) {
      var a = document.createElement("a");
      a.href = it.href;
      a.className = "ms-bnav-link" + (active === it.key ? " is-active" : "");
      if (active === it.key) a.setAttribute("aria-current", "page");
      a.innerHTML = it.icon + "<span>" + it.label + "</span>";
      a.addEventListener("click", function () { vibrate(6); });
      nav.appendChild(a);
    });

    document.body.classList.add("ms-has-bottom-nav");
    document.body.appendChild(nav);
    tagDuplicateDrawerLinks();
  }

  function tagDuplicateDrawerLinks() {
    var dupPaths = {
      "/": true,
      "/index.html": true,
      "/learningarcade": true,
      "/learningarcade/": true,
      "/learningarcade/index.html": true,
      "/multiplayer": true,
      "/multiplayer/": true,
      "/multiplayer/index.html": true
    };
    document.querySelectorAll(".mobile-nav-drawer a[href]").forEach(function (a) {
      try {
        var u = new URL(a.getAttribute("href"), location.href);
        if (u.origin === location.origin && dupPaths[u.pathname.toLowerCase()]) {
          a.classList.add("ms-bnav-dup");
        }
      } catch (e) {}
    });
  }

  // Re-tag if theme.js mounts the drawer after pwa.js or on menu click
  document.addEventListener("click", function (ev) {
    if (ev.target && ev.target.closest && ev.target.closest("#mobileMenuBtn")) {
      tagDuplicateDrawerLinks();
    }
  }, true);

  function showUpdateToast(worker) {
    waitingWorker = worker;
    if (!document.body || document.getElementById("msUpdateToast")) return;
    var t = document.createElement("div");
    t.id = "msUpdateToast";
    t.className = "ms-update-toast";
    t.setAttribute("role", "status");
    t.innerHTML =
      "<span>New version ready</span>" +
      '<button type="button" class="ms-update-btn" id="msUpdateBtn">Refresh</button>';
    t.querySelector("#msUpdateBtn").addEventListener("click", function () {
      vibrate(10);
      if (waitingWorker) {
        waitingWorker.postMessage({ type: "SKIP_WAITING" });
      } else {
        location.reload();
      }
    });
    document.body.appendChild(t);
  }

  function updateOfflineToast() {
    var existing = document.getElementById("ms-offline-toast");
    if (navigator.onLine) {
      if (existing) existing.remove();
      return;
    }
    if (existing || !document.body) return;
    var t = document.createElement("div");
    t.id = "ms-offline-toast";
    t.className = "ms-offline-toast";
    t.setAttribute("role", "status");
    t.innerHTML = '<span class="ms-offline-dot" aria-hidden="true"></span><span>Offline mode — saved pages &amp; queued scores</span>';
    document.body.appendChild(t);
  }

  function registerSW() {
    if (!("serviceWorker" in navigator)) return;
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("/sw.js", { scope: "/" }).then(function (reg) {
        if (reg.waiting && navigator.serviceWorker.controller) {
          showUpdateToast(reg.waiting);
        }
        reg.addEventListener("updatefound", function () {
          var nw = reg.installing;
          if (!nw) return;
          nw.addEventListener("statechange", function () {
            if (nw.state === "installed" && navigator.serviceWorker.controller) {
              showUpdateToast(nw);
            }
          });
        });
      }).catch(function () {});

      navigator.serviceWorker.addEventListener("controllerchange", function () {
        if (reloadingForUpdate) return;
        reloadingForUpdate = true;
        location.reload();
      });
    });
  }

  window.addEventListener("beforeinstallprompt", function (e) {
    e.preventDefault();
    deferredPrompt = e;
    var btn = document.getElementById("msInstallBtn");
    if (btn && !isStandalone) btn.hidden = false;
    mountInstallBanner();
  });

  window.addEventListener("appinstalled", function () {
    deferredPrompt = null;
    isStandalone = true;
    hideInstallUI();
  });

  window.addEventListener("online", updateOfflineToast);
  window.addEventListener("offline", updateOfflineToast);

  injectHeadTags();
  injectStyles();
  registerSW();

  function onReady() {
    mountBottomNav();
    tagDuplicateDrawerLinks();
    mountInstallButton();
    mountInstallBanner();
    updateOfflineToast();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", onReady);
  } else {
    onReady();
  }
})();
