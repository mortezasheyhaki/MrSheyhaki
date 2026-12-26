/* Visit total placeholder + safe fallback unique visitor ping if visit-counter.js isn't on the page */
(function () {
  "use strict";
  var el = document.getElementById("visit-total");
  if (el && !el.textContent.trim()) {
    el.textContent = "—";
  }

  if (window.__laVisitSent) return;
  window.__laVisitSent = true;
  try {
    if (navigator.doNotTrack === "1") return;
    var path = String(location.pathname || "/").slice(0, 120);
    if (/^\/learningarcade\/admin\b/i.test(path)) return;
    var d = new Date();
    var today = d.getUTCFullYear() + "-" + String(d.getUTCMonth() + 1).padStart(2, "0") + "-" + String(d.getUTCDate()).padStart(2, "0");
    if (localStorage.getItem("mrsheyhaki_visit_day_v1") === today) return;
    var vid = localStorage.getItem("mrsheyhaki_vid_v1");
    if (!vid || !/^[a-zA-Z0-9_-]{12,64}$/.test(vid)) {
      vid = (window.crypto && window.crypto.randomUUID)
        ? window.crypto.randomUUID().replace(/-/g, "")
        : "v" + Date.now().toString(36) + Math.random().toString(36).slice(2, 14);
      localStorage.setItem("mrsheyhaki_vid_v1", vid);
    }
    var host = (location.hostname || "").toLowerCase();
    var base = /^(www\.)?mrsheyhaki\.ir$|\.github\.io$/.test(host)
      ? ((localStorage.getItem("laAdminApiBase") || "").replace(/\/+$/, "") || "https://mrsheyhaki-multiplayer.onrender.com")
      : "";
    fetch(base + "/api/analytics/visit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ visitorId: vid, path: path }),
      keepalive: true,
    }).then(function (r) {
      if (r && r.ok) try { localStorage.setItem("mrsheyhaki_visit_day_v1", today); } catch (e) {}
    }).catch(function () {});
  } catch (e) {}
})();
