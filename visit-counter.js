/* Lightweight unique visitor check-in (counts distinct browsers/devices once per day) + theme music loader */
(function () {
  "use strict";

  var VID_KEY = "mrsheyhaki_vid_v1";
  var DAY_KEY = "mrsheyhaki_visit_day_v1";

  function todayStamp() {
    var d = new Date();
    return d.getUTCFullYear() + "-" + String(d.getUTCMonth() + 1).padStart(2, "0") + "-" + String(d.getUTCDate()).padStart(2, "0");
  }

  function makeVisitorId() {
    try {
      if (window.crypto && typeof window.crypto.randomUUID === "function") {
        return window.crypto.randomUUID().replace(/-/g, "");
      }
      if (window.crypto && typeof window.crypto.getRandomValues === "function") {
        var bytes = new Uint8Array(16);
        window.crypto.getRandomValues(bytes);
        return Array.prototype.map.call(bytes, function (b) { return b.toString(16).padStart(2, "0"); }).join("");
      }
    } catch (e) {}
    return "v" + Date.now().toString(36) + Math.random().toString(36).slice(2, 14);
  }

  function getApiBase() {
    var host = (location.hostname || "").toLowerCase();
    var saved = "";
    try { saved = (localStorage.getItem("laAdminApiBase") || "").replace(/\/+$/, ""); } catch (e) {}
    if (/^(www\.)?mrsheyhaki\.ir$|\.github\.io$/.test(host)) {
      return saved || "https://mrsheyhaki-multiplayer.onrender.com";
    }
    return "";
  }

  function trackUniqueVisitor() {
    if (window.__laVisitSent) return;
    window.__laVisitSent = true;
    try {
      if (navigator.doNotTrack === "1") return;
      var path = String(location.pathname || "/").slice(0, 120);
      if (/^\/learningarcade\/admin\b/i.test(path)) return;

      var today = todayStamp();
      var lastDay = localStorage.getItem(DAY_KEY);
      if (lastDay === today) return;

      var vid = localStorage.getItem(VID_KEY);
      if (!vid || !/^[a-zA-Z0-9_-]{12,64}$/.test(vid)) {
        vid = makeVisitorId();
        localStorage.setItem(VID_KEY, vid);
      }

      var url = getApiBase() + "/api/analytics/visit";
      var body = JSON.stringify({ visitorId: vid, path: path });

      if (typeof fetch === "function") {
        fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: body,
          keepalive: true,
        }).then(function (r) {
          if (r && r.ok) {
            try { localStorage.setItem(DAY_KEY, today); } catch (e) {}
          }
        }).catch(function () {});
      }
    } catch (e) {}
  }

  trackUniqueVisitor();

  // Keep loading theme music just like before
  var s = document.createElement("script");
  s.src = "/theme-music.js";
  document.head.appendChild(s);
})();
