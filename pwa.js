/* =========================================================
   Mr. Sheyhaki — Installable App (PWA) Controller
   - Injects manifest, apple-touch-icon, theme-color meta tags
   - Registers /sw.js
   - Adds in-app Install button (Android/Desktop prompt + iOS guide)
   - Shows a subtle offline indicator when connectivity drops
   ========================================================= */
(function () {
  "use strict";
  if (window.__MS_PWA_LOADED__) return;
  window.__MS_PWA_LOADED__ = true;

  var deferredPrompt = null;
  var isStandalone = (function () {
    try {
      return window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
    } catch (e) {
      return false;
    }
  })();
  var isIOS = /iphone|ipad|ipod/.test((navigator.userAgent || "").toLowerCase());

  function ensureMeta(attr, name, content) {
    if (document.querySelector('meta[' + attr + '="' + name + '"]')) return;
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

  function injectStyles() {
    if (document.getElementById("ms-pwa-css")) return;
    var st = document.createElement("style");
    st.id = "ms-pwa-css";
    st.textContent =
      ".ms-install-btn{display:inline-flex;align-items:center;gap:6px;min-height:36px;padding:0 12px;border-radius:10px;border:1.5px solid var(--hm-border,rgba(15,23,42,.14));background:var(--hm-surface,#fff);color:var(--hm-text,#0f172a);font:600 0.82rem/1 'Plus Jakarta Sans',system-ui,sans-serif;cursor:pointer;white-space:nowrap;transition:border-color .15s ease,transform .15s ease;}" +
      ".ms-install-btn:hover{border-color:var(--hm-accent,#6d28d9);transform:translateY(-1px);}" +
      ".ms-install-btn[hidden]{display:none;}" +
      ".ms-offline-toast{position:fixed;left:16px;bottom:16px;z-index:999;display:inline-flex;align-items:center;gap:8px;padding:9px 14px;border-radius:12px;background:#b45309;color:#fff;font:700 0.8rem/1.2 'Plus Jakarta Sans',system-ui,sans-serif;box-shadow:0 10px 26px rgba(0,0,0,.22);}" +
      ".ms-offline-dot{width:8px;height:8px;border-radius:999px;background:#fff;}" +
      ".ms-ios-backdrop{position:fixed;inset:0;z-index:1200;display:flex;align-items:center;justify-content:center;padding:18px;background:rgba(15,23,42,.56);backdrop-filter:blur(4px);}" +
      ".ms-ios-card{width:100%;max-width:360px;padding:24px;border-radius:20px;background:var(--hm-surface,#fff);color:var(--hm-text,#0f172a);border:1px solid var(--hm-border,rgba(15,23,42,.12));box-shadow:0 24px 54px rgba(0,0,0,.28);font-family:'Plus Jakarta Sans',system-ui,sans-serif;}" +
      ".ms-ios-card h3{margin:0 0 8px;font-size:1.1rem;font-weight:800;}" +
      ".ms-ios-card p{margin:0 0 16px;font-size:0.9rem;line-height:1.5;color:var(--hm-muted,#475569);}" +
      ".ms-ios-close{width:100%;min-height:42px;border:0;border-radius:12px;background:var(--hm-accent,#6d28d9);color:#fff;font:700 0.9rem 'Plus Jakarta Sans',system-ui,sans-serif;cursor:pointer;}";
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

    btn.addEventListener("click", function () {
      if (deferredPrompt) {
        deferredPrompt.prompt();
        deferredPrompt.userChoice.then(function (choice) {
          if (choice && choice.outcome === "accepted") {
            deferredPrompt = null;
            btn.hidden = true;
          }
        }).catch(function () {});
        return;
      }
      if (isIOS) showIOSGuide();
    });

    host.insertBefore(btn, host.firstChild);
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
    t.innerHTML = '<span class="ms-offline-dot" aria-hidden="true"></span><span>Offline mode — showing saved pages</span>';
    document.body.appendChild(t);
  }

  function registerSW() {
    if (!("serviceWorker" in navigator)) return;
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(function () {});
    });
  }

  window.addEventListener("beforeinstallprompt", function (e) {
    e.preventDefault();
    deferredPrompt = e;
    var btn = document.getElementById("msInstallBtn");
    if (btn && !isStandalone) btn.hidden = false;
  });

  window.addEventListener("appinstalled", function () {
    deferredPrompt = null;
    isStandalone = true;
    var btn = document.getElementById("msInstallBtn");
    if (btn) btn.hidden = true;
  });

  window.addEventListener("online", updateOfflineToast);
  window.addEventListener("offline", updateOfflineToast);

  injectHeadTags();
  injectStyles();
  registerSW();

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () {
      mountInstallButton();
      updateOfflineToast();
    });
  } else {
    mountInstallButton();
    updateOfflineToast();
  }
})();
