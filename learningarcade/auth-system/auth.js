/**
 * Learning Arcade — Auth (username + password) on Supabase Auth
 * Public API: window.LAAuth
 *
 * Username is mapped to a private login email:
 *   ali_7a  ->  ali_7a@players.mrsheyhaki.ir
 *
 * Load AFTER the Supabase JS SDK:
 *   <script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
 *   <script src="auth.js"></script>
 *
 * CONFIG — replace with your project values from Supabase → Settings → API
 */
(function (global) {
  "use strict";

  // ========== CONFIG (required) ==========
  var SUPABASE_URL = "https://ezlcrygimvceusmnojgk.supabase.co";
  var SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImV6bGNyeWdpbXZjZXVzbW5vamdrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTQzNjU4NjQsImV4cCI6MjEwOTk0MTg2NH0.R3a0dMRDCHaAbDKRGhLssvYfg8HzcEb5ODF5xfUt_Ys";
  // =======================================

  var EMAIL_DOMAIN = "players.mrsheyhaki.ir";
  var MIN_PASSWORD = 8;
  var SESSION_KEY = "laAuthSession";
  var EXT_CACHE_PREFIX = "laProfileExt:";

  var ROLES = [
    { id: "student", label: "Student", desc: "Learning English in class or school" },
    { id: "teacher", label: "Teacher", desc: "Teaching classes & tracking students" },
    { id: "parent", label: "Parent / Guardian", desc: "Helping a learner practice at home" },
    { id: "self-learner", label: "Self-Learner", desc: "Practicing English independently" }
  ];

  var BOOKS = [
    { id: "american-english-file", label: "American English File", desc: "Starter, Levels 1–4 & Tests", url: "/resources/american-english-file/" },
    { id: "teen-2-teen", label: "Teen2Teen", desc: "Teen English coursebook & practice", url: "/resources/teen-2-teen/" },
    { id: "pre-starter", label: "Pre-starter", desc: "Early beginner alphabet & phonics", url: "/resources/pre-starter/" },
    { id: "tactics-for-listening", label: "Tactics for Listening", desc: "Focused listening comprehension", url: "/resources/tactics-for-listening/" },
    { id: "not-a-student", label: "Not a student / No book", desc: "General arcade practice without a textbook", url: "/learningarcade/" }
  ];

  var AVATAR_BUCKET = "avatars";
  var MAX_AVATAR_BYTES = 512 * 1024;
  var ALLOWED_AVATAR_MIMES = {
    "image/webp": "webp",
    "image/jpeg": "jpg",
    "image/png": "png"
  };

  var AVATAR_PRESETS = [
    { id: "fox", label: "Fox", emoji: "🦊", bg: "linear-gradient(135deg, #f97316, #dc2626)" },
    { id: "cat", label: "Cat", emoji: "🐱", bg: "linear-gradient(135deg, #ec4899, #8b5cf6)" },
    { id: "panda", label: "Panda", emoji: "🐼", bg: "linear-gradient(135deg, #334155, #64748b)" },
    { id: "owl", label: "Owl", emoji: "🦉", bg: "linear-gradient(135deg, #92400e, #d97706)" },
    { id: "tiger", label: "Tiger", emoji: "🐯", bg: "linear-gradient(135deg, #f59e0b, #ea580c)" },
    { id: "penguin", label: "Penguin", emoji: "🐧", bg: "linear-gradient(135deg, #0ea5e9, #1e40af)" },
    { id: "astronaut", label: "Astronaut", emoji: "🧑‍🚀", bg: "linear-gradient(135deg, #4f46e5, #0f172a)" },
    { id: "robot", label: "Robot", emoji: "🤖", bg: "linear-gradient(135deg, #06b6d4, #6366f1)" },
    { id: "rocket", label: "Rocket", emoji: "🚀", bg: "linear-gradient(135deg, #2563eb, #7c3aed)" },
    { id: "star", label: "Star", emoji: "⭐", bg: "linear-gradient(135deg, #eab308, #f97316)" },
    { id: "lightning", label: "Lightning", emoji: "⚡", bg: "linear-gradient(135deg, #facc15, #2563eb)" },
    { id: "controller", label: "Gamer", emoji: "🎮", bg: "linear-gradient(135deg, #7c3aed, #db2777)" },
    { id: "headphones", label: "Music", emoji: "🎧", bg: "linear-gradient(135deg, #14b8a6, #4f46e5)" },
    { id: "books", label: "Scholar", emoji: "📚", bg: "linear-gradient(135deg, #059669, #0284c7)" },
    { id: "globe", label: "Explorer", emoji: "🌍", bg: "linear-gradient(135deg, #10b981, #2563eb)" },
    { id: "fire", label: "Streak", emoji: "🔥", bg: "linear-gradient(135deg, #ef4444, #f59e0b)" }
  ];

  var ready = false;
  var initError = null;
  var sb = null;
  var verifyInFlight = null;
  var tokenInFlight = null;
  var isUnloading = false;
  var activeControllers = [];

  function abortInFlightRequests() {
    isUnloading = true;
    var list = activeControllers.splice(0, activeControllers.length);
    for (var i = 0; i < list.length; i++) {
      try { list[i].abort(); } catch (e) {}
    }
  }

  try {
    if (global && typeof global.addEventListener === "function") {
      global.addEventListener("pagehide", abortInFlightRequests);
      global.addEventListener("beforeunload", abortInFlightRequests);
      global.addEventListener("pageshow", function () { isUnloading = false; });
    }
  } catch (e) {}

  function syntheticUnavailableResponse(msg) {
    var body = JSON.stringify({ message: msg || "Network unavailable" });
    if (typeof Response === "function") {
      return new Response(body, {
        status: 503,
        statusText: "Service Unavailable",
        headers: { "Content-Type": "application/json" },
      });
    }
    return {
      ok: false,
      status: 503,
      statusText: "Service Unavailable",
      headers: { get: function () { return "application/json"; } },
      text: function () { return Promise.resolve(body); },
      json: function () { return Promise.resolve({ message: msg || "Network unavailable" }); },
    };
  }

  function safeSupabaseFetch(input, fetchInit) {
    if (isUnloading || typeof fetch !== "function") {
      return Promise.resolve(syntheticUnavailableResponse("Request cancelled during navigation"));
    }
    var opts = fetchInit ? Object.assign({}, fetchInit) : {};
    var controller = typeof AbortController === "function" ? new AbortController() : null;
    var timeoutId = null;
    var upstreamSignal = opts.signal;
    var onUpstreamAbort = null;

    if (controller) {
      if (upstreamSignal) {
        if (upstreamSignal.aborted) {
          return Promise.resolve(syntheticUnavailableResponse("Request aborted"));
        }
        onUpstreamAbort = function () {
          try { controller.abort(); } catch (e) {}
        };
        try { upstreamSignal.addEventListener("abort", onUpstreamAbort, { once: true }); } catch (e) {}
      }
      opts.signal = controller.signal;
      activeControllers.push(controller);
      timeoutId = setTimeout(function () {
        try { controller.abort(); } catch (e) {}
      }, 10000);
    }

    function cleanup() {
      if (timeoutId) clearTimeout(timeoutId);
      if (controller) {
        var idx = activeControllers.indexOf(controller);
        if (idx !== -1) activeControllers.splice(idx, 1);
        if (upstreamSignal && onUpstreamAbort) {
          try { upstreamSignal.removeEventListener("abort", onUpstreamAbort); } catch (e) {}
        }
      }
    }

    try {
      return Promise.resolve(fetch(input, opts))
        .then(function (res) {
          cleanup();
          return res;
        })
        .catch(function () {
          cleanup();
          return syntheticUnavailableResponse("Network unavailable");
        });
    } catch (e) {
      cleanup();
      return Promise.resolve(syntheticUnavailableResponse("Network unavailable"));
    }
  }

  function init() {
    if (ready && sb) return true;
    if (initError) return false;
    if (!SUPABASE_URL || SUPABASE_URL.indexOf("YOUR_PROJECT") !== -1) {
      initError = "Supabase URL not configured — edit auth.js";
      console.warn("[LAAuth]", initError);
      return false;
    }
    if (!SUPABASE_ANON_KEY || SUPABASE_ANON_KEY.indexOf("YOUR_ANON") !== -1) {
      initError = "Supabase anon key not configured — edit auth.js";
      console.warn("[LAAuth]", initError);
      return false;
    }
    if (typeof supabase === "undefined" || typeof supabase.createClient !== "function") {
      // Do NOT set initError permanently — SDK may still be loading from CDN fallbacks
      return false;
    }
    try {
      sb = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: false,
        },
        global: {
          fetch: safeSupabaseFetch,
        },
      });
      ready = true;
      return true;
    } catch (e) {
      initError = e && e.message ? e.message : String(e);
      console.warn("[LAAuth]", initError);
      return false;
    }
  }

  function waitReady(timeoutMs) {
    if (init()) return Promise.resolve(true);
    if (initError) return Promise.resolve(false);
    var ms = typeof timeoutMs === "number" && timeoutMs > 0 ? timeoutMs : 8000;
    return new Promise(function (resolve) {
      var settled = false;
      var poll = null;
      var timer = null;
      function finish(ok) {
        if (settled) return;
        settled = true;
        if (poll) clearInterval(poll);
        if (timer) clearTimeout(timer);
        resolve(!!ok);
      }
      function check() {
        if (init()) finish(true);
        else if (initError || global.__supabaseLoadError) finish(false);
      }
      if (global.__supabaseReadyPromise && typeof global.__supabaseReadyPromise.then === "function") {
        global.__supabaseReadyPromise.then(function () {
          setTimeout(check, 0);
        });
      }
      document.addEventListener("supabase-ready", function () {
        setTimeout(check, 0);
      }, { once: true });
      poll = setInterval(check, 120);
      timer = setTimeout(function () {
        finish(init());
      }, ms);
      check();
    });
  }

  function sanitizeUsername(name) {
    return String(name || "")
      .trim()
      .toLowerCase()
      .replace(/\s+/g, "_")
      .replace(/[^a-z0-9._-]/g, "")
      .slice(0, 32);
  }

  function validateBirthdate(raw) {
    var s = String(raw || "").trim();
    if (!s) return { ok: false, error: "Please enter your birthdate." };
    if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) {
      return { ok: false, error: "Please enter a valid birthdate (YYYY-MM-DD)." };
    }
    var parts = s.split("-");
    var y = parseInt(parts[0], 10);
    var m = parseInt(parts[1], 10);
    var d = parseInt(parts[2], 10);
    var dt = new Date(y, m - 1, d);
    if (
      !dt ||
      dt.getFullYear() !== y ||
      dt.getMonth() !== m - 1 ||
      dt.getDate() !== d
    ) {
      return { ok: false, error: "That calendar date does not exist." };
    }
    var now = new Date();
    var today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    if (y < 1920 || dt > today) {
      return { ok: false, error: "Birthdate must be between 1920 and today." };
    }
    return { ok: true, value: s };
  }

  function normalizeRole(raw) {
    var v = String(raw || "").trim().toLowerCase();
    for (var i = 0; i < ROLES.length; i++) {
      if (ROLES[i].id === v) return v;
    }
    return "";
  }

  function normalizeBook(raw) {
    var v = String(raw || "").trim().toLowerCase();
    for (var i = 0; i < BOOKS.length; i++) {
      if (BOOKS[i].id === v) return v;
    }
    return "";
  }

  function getRoleInfo(id) {
    var norm = normalizeRole(id);
    for (var i = 0; i < ROLES.length; i++) {
      if (ROLES[i].id === norm) return ROLES[i];
    }
    return null;
  }

  function getBookInfo(id) {
    var norm = normalizeBook(id);
    for (var i = 0; i < BOOKS.length; i++) {
      if (BOOKS[i].id === norm) return BOOKS[i];
    }
    return null;
  }

  function normalizeAvatarPreset(raw) {
    var v = String(raw || "").trim().toLowerCase();
    for (var i = 0; i < AVATAR_PRESETS.length; i++) {
      if (AVATAR_PRESETS[i].id === v) return v;
    }
    return "";
  }

  function getAvatarPresetInfo(id) {
    var norm = normalizeAvatarPreset(id);
    for (var i = 0; i < AVATAR_PRESETS.length; i++) {
      if (AVATAR_PRESETS[i].id === norm) return AVATAR_PRESETS[i];
    }
    return null;
  }

  function sanitizeAvatarUrl(raw) {
    var s = String(raw || "").trim();
    if (!s || s.length > 512) return "";
    if (/[\s"'<>\\]/.test(s)) return "";
    try {
      var u = new URL(s);
      if (u.protocol === "https:") return u.href;
      if (u.protocol === "http:" && (u.hostname === "localhost" || u.hostname === "127.0.0.1")) {
        return u.href;
      }
      return "";
    } catch (e) {
      return "";
    }
  }

  function readExtCache(userId) {
    if (!userId) return {};
    try {
      var raw = localStorage.getItem(EXT_CACHE_PREFIX + userId);
      return raw ? (JSON.parse(raw) || {}) : {};
    } catch (e) {
      return {};
    }
  }

  function writeExtCache(userId, ext) {
    if (!userId) return;
    try {
      var prev = readExtCache(userId);
      var merged = {
        birthdate: ext.birthdate !== undefined ? ext.birthdate : (prev.birthdate || ""),
        role: ext.role !== undefined ? ext.role : (prev.role || ""),
        studyingBook: ext.studyingBook !== undefined ? ext.studyingBook : (prev.studyingBook || ""),
        activeTitle: ext.activeTitle !== undefined ? ext.activeTitle : (prev.activeTitle || ""),
        avatarUrl: ext.avatarUrl !== undefined ? sanitizeAvatarUrl(ext.avatarUrl) : sanitizeAvatarUrl(prev.avatarUrl || ""),
        avatarPreset: ext.avatarPreset !== undefined ? normalizeAvatarPreset(ext.avatarPreset) : normalizeAvatarPreset(prev.avatarPreset || "")
      };
      localStorage.setItem(EXT_CACHE_PREFIX + userId, JSON.stringify(merged));
    } catch (e) {}
  }

  function emailFor(username) {
    return sanitizeUsername(username) + "@" + EMAIL_DOMAIN;
  }

  function usernameFromEmail(email) {
    return String(email || "").split("@")[0];
  }

  function notifyAccountChanged() {
    try {
      if (global.LAProgress && global.LAProgress.reset) global.LAProgress.reset();
    } catch (e) {}
  }

  function extractExt(user) {
    var meta = (user && user.user_metadata) || {};
    var cache = readExtCache(user && user.id);
    var bdayRaw = meta.birthdate || cache.birthdate || "";
    var bdayCheck = bdayRaw ? validateBirthdate(bdayRaw) : { ok: false };
    var role = normalizeRole(meta.role || cache.role || "");
    var book = normalizeBook(meta.studying_book || meta.studyingBook || cache.studyingBook || "");
    var title = String(meta.active_title || meta.activeTitle || cache.activeTitle || "").trim().slice(0, 48);
    var hasMetaUrl = Object.prototype.hasOwnProperty.call(meta, "avatar_url");
    var hasMetaPreset = Object.prototype.hasOwnProperty.call(meta, "avatar_preset");
    var avatarUrl = sanitizeAvatarUrl(hasMetaUrl ? meta.avatar_url : (cache.avatarUrl || ""));
    var avatarPreset = normalizeAvatarPreset(hasMetaPreset ? meta.avatar_preset : (cache.avatarPreset || ""));
    return {
      birthdate: bdayCheck.ok ? bdayCheck.value : "",
      role: role,
      studyingBook: book,
      activeTitle: title,
      avatarUrl: avatarUrl,
      avatarPreset: avatarPreset
    };
  }

  function saveSessionFromUser(user) {
    notifyAccountChanged();
    if (!user) return;
    var meta = user.user_metadata || {};
    var username =
      meta.username || usernameFromEmail(user.email) || "";
    var displayName =
      meta.display_name || meta.displayName || (user.email && usernameFromEmail(user.email)) || username;
    var ext = extractExt(user);
    writeExtCache(user.id, ext);
    var prevSession = null;
    try {
      var prevRaw = localStorage.getItem(SESSION_KEY);
      if (prevRaw) prevSession = JSON.parse(prevRaw);
    } catch (e) {}
    var switchedAccount = !prevSession || !prevSession.id || String(prevSession.id) !== String(user.id);
    var appMeta = user.app_metadata || {};
    var recoveryEmail = appMeta.recovery_email_verified && appMeta.recovery_email ? String(appMeta.recovery_email).trim().toLowerCase() : "";
    var recoveryVerified = Boolean(recoveryEmail);
    var recoveryVerifiedAt = recoveryVerified ? String(appMeta.recovery_verified_at || "") : "";
    try {
      localStorage.setItem(
        SESSION_KEY,
        JSON.stringify({
          id: user.id,
          username: username,
          displayName: displayName,
          birthdate: ext.birthdate,
          role: ext.role,
          studyingBook: ext.studyingBook,
          activeTitle: ext.activeTitle,
          avatarUrl: ext.avatarUrl,
          avatarPreset: ext.avatarPreset,
          recoveryEmail: recoveryEmail,
          recoveryEmailVerified: recoveryVerified,
          recoveryVerifiedAt: recoveryVerifiedAt,
          totalStars: 0,
          gamesPlayed: 0,
        })
      );
      if (switchedAccount) {
        if (displayName) localStorage.setItem("laPlayerName", String(displayName).trim().slice(0, 32));
        else localStorage.removeItem("laPlayerName");
        localStorage.removeItem("laClassCode");
        localStorage.removeItem("laActiveTitle");
      } else if (!(localStorage.getItem("laPlayerName") || "").trim() && displayName) {
        localStorage.setItem("laPlayerName", String(displayName).trim().slice(0, 32));
      }
    } catch (e) {}
  }

  function clearPlayerIdentityKeys() {
    try {
      localStorage.removeItem("laPlayerName");
      localStorage.removeItem("laClassCode");
      localStorage.removeItem("laActiveTitle");
    } catch (e) {}
  }

  function clearSession() {
    try {
      localStorage.removeItem(SESSION_KEY);
    } catch (e) {}
    // Also clear Supabase persisted auth tokens so verify() cannot restore the session
    try {
      var keys = [];
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (k && (k.indexOf("sb-") === 0 || k.indexOf("supabase") !== -1)) keys.push(k);
      }
      keys.forEach(function (k) {
        try { localStorage.removeItem(k); } catch (e2) {}
      });
    } catch (e) {}
  }

  function getSession() {
    try {
      var raw = localStorage.getItem(SESSION_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  function hasCompletedOnboarding(player) {
    var p = player || getSession();
    if (!p) return false;
    return Boolean(p.birthdate && p.role && p.studyingBook);
  }

  function mapAuthError(err) {
    var msg = (err && (err.message || err.error_description || err.msg)) || "";
    var status = err && (err.status || err.statusCode);
    var low = String(msg).toLowerCase();
    if (status === 429 || low.indexOf("rate") !== -1) {
      return "Too many tries. Wait a minute and try again.";
    }
    if (
      low.indexOf("already registered") !== -1 ||
      low.indexOf("already been registered") !== -1 ||
      low.indexOf("user already") !== -1
    ) {
      return "Username already taken";
    }
    if (low.indexOf("invalid login") !== -1 || low.indexOf("invalid credentials") !== -1) {
      return "Wrong username or password";
    }
    if (low.indexOf("password") !== -1 && low.indexOf("least") !== -1) {
      return "Password must be at least " + MIN_PASSWORD + " characters";
    }
    if (low.indexOf("email") !== -1 && low.indexOf("confirm") !== -1) {
      return "Email confirmation is still enabled in Supabase. Turn it OFF in Auth → Providers → Email.";
    }
    return msg || "Something went wrong. Try again.";
  }

  async function syncProfileTable(userId, basePayload, extraPayload) {
    if (!userId || !sb) return;
    var full = Object.assign({}, basePayload);
    if (extraPayload) {
      if (extraPayload.birthdate) full.birthdate = extraPayload.birthdate;
      if (extraPayload.role) full.role = extraPayload.role;
      if (extraPayload.studying_book) full.studying_book = extraPayload.studying_book;
      if (extraPayload.active_title !== undefined) full.active_title = extraPayload.active_title || null;
      if (extraPayload.avatar_url !== undefined) full.avatar_url = sanitizeAvatarUrl(extraPayload.avatar_url) || null;
      if (extraPayload.avatar_preset !== undefined) full.avatar_preset = normalizeAvatarPreset(extraPayload.avatar_preset) || null;
    }
    try {
      var res = await sb.from("profiles").upsert(full, { onConflict: "id" });
      if (res && res.error) {
        var msg = String(res.error.message || "").toLowerCase();
        // If remote profiles table hasn't run the ALTER TABLE migration yet, retry without avatar columns first, then base columns
        if (msg.indexOf("column") !== -1 || msg.indexOf("schema cache") !== -1 || res.error.code === "PGRST204" || res.error.code === "42703") {
          var withoutAvatar = Object.assign({}, full);
          delete withoutAvatar.avatar_url;
          delete withoutAvatar.avatar_preset;
          var retryRes = await sb.from("profiles").upsert(withoutAvatar, { onConflict: "id" });
          if (retryRes && retryRes.error) {
            var retryMsg = String(retryRes.error.message || "").toLowerCase();
            if (retryMsg.indexOf("column") !== -1 || retryMsg.indexOf("schema cache") !== -1 || retryRes.error.code === "PGRST204" || retryRes.error.code === "42703") {
              await sb.from("profiles").upsert(basePayload, { onConflict: "id" });
            }
          }
        } else {
          console.warn("[LAAuth] profile sync:", res.error.message);
        }
      }
    } catch (e) {
      console.warn("[LAAuth] profile upsert failed", e);
    }
  }

  async function ensureProfile(user, username, displayName, extra) {
    if (!user || !user.id || !sb) return;
    var meta = user.user_metadata || {};
    var un = username || meta.username || usernameFromEmail(user.email);
    var dn = displayName || meta.display_name || un;
    var ext = extra || extractExt(user);
    await syncProfileTable(
      user.id,
      { id: user.id, username: un, display_name: dn },
      {
        birthdate: ext.birthdate || null,
        role: ext.role || null,
        studying_book: ext.studyingBook || null,
        active_title: ext.activeTitle || null,
        avatar_url: ext.avatarUrl || null,
        avatar_preset: ext.avatarPreset || null
      }
    );
  }

  async function register(username, password, optsOrDisplayName) {
    if (!init()) return { ok: false, error: initError || "Supabase is still loading — wait a second and try again" };
    var clean = sanitizeUsername(username);
    if (clean.length < 3) return { ok: false, error: "Username must be at least 3 characters" };
    if (!password || password.length < MIN_PASSWORD) {
      return { ok: false, error: "Password must be at least " + MIN_PASSWORD + " characters" };
    }

    var opts = (optsOrDisplayName && typeof optsOrDisplayName === "object")
      ? optsOrDisplayName
      : { displayName: optsOrDisplayName };

    var name = String(opts.displayName || clean).trim().slice(0, 32) || clean;
    var metaData = {
      username: clean,
      display_name: name,
    };

    var ext = { birthdate: "", role: "", studyingBook: "", activeTitle: "" };
    if (opts.birthdate) {
      var bv = validateBirthdate(opts.birthdate);
      if (!bv.ok) return { ok: false, error: bv.error };
      metaData.birthdate = bv.value;
      ext.birthdate = bv.value;
    }
    if (opts.role) {
      var nr = normalizeRole(opts.role);
      if (!nr) return { ok: false, error: "Please select a valid role." };
      metaData.role = nr;
      ext.role = nr;
    }
    if (opts.studyingBook) {
      var nb = normalizeBook(opts.studyingBook);
      if (!nb) return { ok: false, error: "Please select a studying book option." };
      metaData.studying_book = nb;
      ext.studyingBook = nb;
    }

    try {
      var res = await sb.auth.signUp({
        email: emailFor(clean),
        password: password,
        options: {
          data: metaData,
        },
      });
      if (res.error) return { ok: false, error: mapAuthError(res.error) };
      var user = res.data && res.data.user;
      // If email confirm is still ON, session may be null
      if (res.data && res.data.session && user) {
        saveSessionFromUser(user);
        await ensureProfile(user, clean, name, ext);
        return { ok: true, player: getSession() };
      }
      if (user && !res.data.session) {
        // Try immediate sign-in (works when confirm email is off)
        var loginRes = await sb.auth.signInWithPassword({
          email: emailFor(clean),
          password: password,
        });
        if (loginRes.error) {
          return {
            ok: false,
            error:
              "Account created, but login needs email confirmation. " +
              "In Supabase: Auth → Providers → Email → disable Confirm email.",
          };
        }
        saveSessionFromUser(loginRes.data.user);
        await ensureProfile(loginRes.data.user, clean, name, ext);
        return { ok: true, player: getSession() };
      }
      return { ok: false, error: "Could not create account. Try again." };
    } catch (e) {
      console.warn("[LAAuth] register error", e);
      return { ok: false, error: mapAuthError(e) };
    }
  }

  async function login(username, password) {
    if (!init()) return { ok: false, error: initError || "Supabase is still loading — wait a second and try again" };
    var clean = sanitizeUsername(username);
    if (!clean || !password) return { ok: false, error: "Please enter username and password" };
    try {
      var res = await sb.auth.signInWithPassword({
        email: emailFor(clean),
        password: password,
      });
      if (res.error) return { ok: false, error: mapAuthError(res.error) };
      saveSessionFromUser(res.data.user);
      await ensureProfile(res.data.user, clean, null);
      return { ok: true, player: getSession() };
    } catch (e) {
      console.warn("[LAAuth] login error", e);
      return { ok: false, error: mapAuthError(e) };
    }
  }

  /** Kept for login.html compatibility. */
  async function upgradeLegacy(username, oldPassword, newPassword) {
    if (!newPassword || newPassword.length < MIN_PASSWORD) {
      return { ok: false, error: "New password must be at least " + MIN_PASSWORD + " characters" };
    }
    // Try login with old password then update — only works if account already exists on Supabase
    var logged = await login(username, oldPassword);
    if (!logged.ok) {
      return {
        ok: false,
        error: "Account not found. Please Register a new account.",
      };
    }
    try {
      var res = await sb.auth.updateUser({ password: newPassword });
      if (res.error) return { ok: false, error: mapAuthError(res.error) };
      return { ok: true, player: getSession(), migrated: true };
    } catch (e) {
      return { ok: false, error: mapAuthError(e) };
    }
  }

  function logout() {
    var done = Promise.resolve();
    if (init() && sb) {
      done = sb.auth.signOut({ scope: "local" }).catch(function () {
        return sb.auth.signOut().catch(function () {});
      });
    }
    clearSession();
    clearPlayerIdentityKeys();
    notifyAccountChanged();
    return { ok: true, done: done };
  }

  /** Promise-based logout for UI buttons — always clears local state */
  async function logoutAsync() {
    try {
      if (init() && sb) {
        try {
          await sb.auth.signOut({ scope: "local" });
        } catch (e1) {
          try { await sb.auth.signOut(); } catch (e2) {}
        }
      }
    } catch (e) {}
    clearSession();
    clearPlayerIdentityKeys();
    notifyAccountChanged();
    return { ok: true };
  }

  function isLoggedIn() {
    return !!getSession();
  }
  function currentUser() {
    return getSession();
  }

  function readStoredSupabaseSession() {
    try {
      var refMatch = String(SUPABASE_URL || "").match(/https?:\/\/([a-z0-9-]+)\.supabase\.co/i);
      var primaryKey = refMatch ? ("sb-" + refMatch[1] + "-auth-token") : "";
      var candidateKeys = [];
      if (primaryKey) candidateKeys.push(primaryKey);
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (k && k.indexOf("sb-") === 0 && k.indexOf("-auth-token") !== -1 && candidateKeys.indexOf(k) === -1) {
          candidateKeys.push(k);
        }
      }
      for (var j = 0; j < candidateKeys.length; j++) {
        var raw = localStorage.getItem(candidateKeys[j]);
        if (!raw) continue;
        var parsed = JSON.parse(raw);
        var sess = (parsed && parsed.currentSession) ? parsed.currentSession : parsed;
        if (sess && (sess.access_token || sess.refresh_token)) {
          return sess;
        }
      }
    } catch (e) {}
    return null;
  }

  function isHardAuthError(err) {
    if (!err) return false;
    var status = err.status || err.statusCode;
    var code = String(err.code || "").toLowerCase();
    var msg = String(err.message || err.error_description || "").toLowerCase();
    if (status === 401 || status === 403) return true;
    if (
      code === "session_not_found" ||
      code === "user_not_found" ||
      code === "invalid_jwt" ||
      code === "bad_jwt" ||
      code === "refresh_token_not_found" ||
      msg.indexOf("invalid jwt") !== -1 ||
      msg.indexOf("session_not_found") !== -1 ||
      msg.indexOf("user from sub claim") !== -1 ||
      msg.indexOf("refresh token is not valid") !== -1 ||
      msg.indexOf("invalid refresh token") !== -1
    ) {
      return true;
    }
    return false;
  }

  function isTokenFresh(sess, bufferMs) {
    if (!sess || !sess.access_token) return false;
    var exp = Number(sess.expires_at);
    if (!exp || !isFinite(exp)) return true;
    return exp * 1000 > Date.now() + (bufferMs || 0);
  }

  async function verify() {
    if (isUnloading) return getSession();
    if (verifyInFlight) return verifyInFlight;
    verifyInFlight = (async function () {
      var ok = await waitReady(8000);
      if (!ok || !sb || isUnloading) return getSession();
      try {
        // Let Supabase restore persisted session & refresh expired access tokens first
        var sessRes = await sb.auth.getSession();
        var sess = sessRes && sessRes.data && sessRes.data.session;
        if ((!sess || !isTokenFresh(sess, 30000)) && (readStoredSupabaseSession() || sess)) {
          try {
            var refRes = await sb.auth.refreshSession();
            if (refRes && refRes.data && refRes.data.session) {
              sess = refRes.data.session;
            }
          } catch (eRef) {}
        }

        if (sess && sess.user) {
          saveSessionFromUser(sess.user);
        }

        var res = await sb.auth.getUser();
        if (res && res.data && res.data.user) {
          saveSessionFromUser(res.data.user);
          return getSession();
        }
        if (res && res.error) {
          // Only wipe local session on confirmed auth rejection, never on transient network/lock errors
          if (isHardAuthError(res.error)) {
            clearSession();
            return null;
          }
          return getSession();
        }
        if (!sess) {
          clearSession();
          return null;
        }
        return getSession();
      } catch (e) {
        return getSession();
      }
    })();
    try {
      return await verifyInFlight;
    } finally {
      verifyInFlight = null;
    }
  }

  async function getAccessToken(forceRefresh) {
    if (isUnloading) return null;
    if (!forceRefresh && tokenInFlight) return tokenInFlight;
    var run = (async function () {
      var ok = await waitReady(8000);
      if (ok && sb && !isUnloading) {
        for (var i = 0; i < 3; i++) {
          try {
            var sess = null;
            if (forceRefresh && i === 0) {
              var forced = await sb.auth.refreshSession();
              sess = forced && forced.data && forced.data.session;
            } else {
              var res = await sb.auth.getSession();
              sess = res && res.data && res.data.session;
            }
            if (sess && sess.access_token) {
              if (!isTokenFresh(sess, 45000)) {
                try {
                  var ref = await sb.auth.refreshSession();
                  if (ref && ref.data && ref.data.session && ref.data.session.access_token) {
                    sess = ref.data.session;
                  }
                } catch (eRef) {}
              }
              if (sess.user && !getSession()) {
                saveSessionFromUser(sess.user);
              }
              if (isTokenFresh(sess, 5000)) {
                return sess.access_token;
              }
            } else if (readStoredSupabaseSession()) {
              try {
                var ref2 = await sb.auth.refreshSession();
                var s2 = ref2 && ref2.data && ref2.data.session;
                if (s2 && s2.access_token) {
                  if (s2.user) saveSessionFromUser(s2.user);
                  return s2.access_token;
                }
              } catch (eRef2) {}
            }
          } catch (e) {
            // Transient lock/fetch error — pause briefly and retry
          }
          await new Promise(function (r) { setTimeout(r, 250 + i * 200); });
        }
      }
      // Fallback: if Supabase SDK could not read/lock storage but a non-expired JWT is persisted locally,
      // return it so the backend can verify it directly with Supabase.
      var stored = readStoredSupabaseSession();
      if (stored && stored.access_token && isTokenFresh(stored, 5000)) {
        if (stored.user && !getSession()) {
          saveSessionFromUser(stored.user);
        }
        return stored.access_token;
      }
      return null;
    })();
    if (forceRefresh) return run;
    tokenInFlight = run;
    try {
      return await tokenInFlight;
    } finally {
      tokenInFlight = null;
    }
  }

  /** Optional helper for scores — current Supabase access token user id */
  async function getUserId() {
    if (!init()) return null;
    try {
      var res = await sb.auth.getUser();
      return res.data && res.data.user ? res.data.user.id : null;
    } catch (e) {
      return null;
    }
  }

  function getClient() {
    init();
    return sb;
  }

  async function updateProfile(fields) {
    if (!init()) {
      return { ok: false, error: initError || "Supabase is still loading — wait a second and try again" };
    }
    var opts = fields || {};
    try {
      var prev = getSession();
      var userRes = await sb.auth.getUser();
      var user = userRes && userRes.data && userRes.data.user;
      if (!user) {
        clearSession();
        return { ok: false, error: "Your session expired. Please sign in again." };
      }

      var meta = Object.assign({}, user.user_metadata || {});
      var username = meta.username || usernameFromEmail(user.email) || (prev && prev.username) || "";
      meta.username = username;

      if (opts.displayName !== undefined) {
        var cleanDn = String(opts.displayName || "").trim().slice(0, 32);
        if (cleanDn.length < 2) {
          return { ok: false, error: "Showing name must be at least 2 characters" };
        }
        meta.display_name = cleanDn;
      }
      if (opts.birthdate !== undefined) {
        var bv = validateBirthdate(opts.birthdate);
        if (!bv.ok) return { ok: false, error: bv.error };
        meta.birthdate = bv.value;
      }
      if (opts.role !== undefined) {
        var nr = normalizeRole(opts.role);
        if (!nr) return { ok: false, error: "Please select a valid role." };
        meta.role = nr;
      }
      if (opts.studyingBook !== undefined) {
        var nb = normalizeBook(opts.studyingBook);
        if (!nb) return { ok: false, error: "Please select a studying book option." };
        meta.studying_book = nb;
      }
      if (opts.activeTitle !== undefined) {
        meta.active_title = String(opts.activeTitle || "").trim().slice(0, 48);
      }
      if (opts.avatarUrl !== undefined) {
        var rawUrl = String(opts.avatarUrl || "").trim();
        if (rawUrl === "") {
          meta.avatar_url = "";
        } else {
          var safeUrl = sanitizeAvatarUrl(rawUrl);
          if (!safeUrl) {
            return { ok: false, error: "Invalid profile photo URL." };
          }
          meta.avatar_url = safeUrl;
        }
      }
      if (opts.avatarPreset !== undefined) {
        var rawPreset = String(opts.avatarPreset || "").trim();
        if (rawPreset === "") {
          meta.avatar_preset = "";
        } else {
          var normPreset = normalizeAvatarPreset(rawPreset);
          if (!normPreset) {
            return { ok: false, error: "Please select a valid avatar option." };
          }
          meta.avatar_preset = normPreset;
        }
      }

      var upd = await sb.auth.updateUser({ data: meta });
      if (upd.error) return { ok: false, error: mapAuthError(upd.error) };

      var updatedUser = (upd.data && upd.data.user) || user;
      if (!updatedUser.user_metadata) updatedUser.user_metadata = meta;
      writeExtCache(user.id, {
        birthdate: meta.birthdate || "",
        role: meta.role || "",
        studyingBook: meta.studying_book || "",
        activeTitle: meta.active_title || "",
        avatarUrl: meta.avatar_url || "",
        avatarPreset: meta.avatar_preset || ""
      });
      saveSessionFromUser(updatedUser);

      var finalDn = meta.display_name || username;
      await syncProfileTable(
        user.id,
        { id: user.id, username: username, display_name: finalDn },
        {
          birthdate: meta.birthdate || null,
          role: meta.role || null,
          studying_book: meta.studying_book || null,
          active_title: meta.active_title || null,
          avatar_url: meta.avatar_url || null,
          avatar_preset: meta.avatar_preset || null
        }
      );

      // Keep scoreboard player name in sync if it was unset or matched previous name
      if (opts.displayName !== undefined) {
        try {
          var curPlayer = (localStorage.getItem("laPlayerName") || "").trim();
          var prevName = prev ? (prev.displayName || prev.username || "").trim() : "";
          if (!curPlayer || curPlayer === prevName || curPlayer === username) {
            localStorage.setItem("laPlayerName", finalDn);
          }
        } catch (eLs) {}
      }

      return { ok: true, player: getSession() };
    } catch (e) {
      return { ok: false, error: mapAuthError(e) };
    }
  }

  async function uploadAvatar(blob, mimeType) {
    if (!init()) {
      return { ok: false, error: initError || "Supabase is still loading — wait a second and try again" };
    }
    var cleanMime = String(mimeType || (blob && blob.type) || "").toLowerCase();
    var ext = ALLOWED_AVATAR_MIMES[cleanMime];
    if (!ext) {
      return { ok: false, error: "Please choose a JPG, PNG, or WebP photo." };
    }
    if (!blob || !(blob.size > 0)) {
      return { ok: false, error: "The selected image appears to be empty." };
    }
    if (blob.size > MAX_AVATAR_BYTES) {
      return { ok: false, error: "Processed photo is too large (max 512 KB). Try zooming or a smaller image." };
    }
    try {
      var userRes = await sb.auth.getUser();
      var user = userRes && userRes.data && userRes.data.user;
      if (!user) {
        clearSession();
        return { ok: false, error: "Please sign in to upload a profile photo." };
      }

      var targetPath = user.id + "/avatar." + ext;
      var storage = sb.storage.from(AVATAR_BUCKET);
      var upRes = await storage.upload(targetPath, blob, {
        upsert: true,
        contentType: cleanMime,
        cacheControl: "3600"
      });
      if (upRes && upRes.error) {
        var msg = String(upRes.error.message || "").toLowerCase();
        if (msg.indexOf("bucket") !== -1 || msg.indexOf("not found") !== -1) {
          return {
            ok: false,
            error: "Photo uploads need a one-time Supabase setup (run SUPABASE-AVATARS-SETUP.sql). Preset avatars work right now!"
          };
        }
        if (msg.indexOf("policy") !== -1 || msg.indexOf("permission") !== -1 || msg.indexOf("security") !== -1 || upRes.error.statusCode === "403") {
          return {
            ok: false,
            error: "Upload permission is not configured yet in Supabase Storage. Run SUPABASE-AVATARS-SETUP.sql to enable uploads."
          };
        }
        return { ok: false, error: upRes.error.message || "Could not upload photo." };
      }

      // Clean up old avatar files with different extensions (best-effort)
      var stalePaths = [];
      ["webp", "jpg", "png"].forEach(function (k) {
        if (k !== ext) stalePaths.push(user.id + "/avatar." + k);
      });
      if (stalePaths.length) {
        storage.remove(stalePaths).catch(function () {});
      }

      var pub = storage.getPublicUrl(targetPath);
      var rawPublicUrl = pub && pub.data && pub.data.publicUrl ? pub.data.publicUrl : "";
      var bustedUrl = sanitizeAvatarUrl(rawPublicUrl ? (rawPublicUrl + (rawPublicUrl.indexOf("?") === -1 ? "?" : "&") + "v=" + Date.now()) : "");
      if (!bustedUrl) {
        return { ok: false, error: "Could not read the uploaded photo URL." };
      }

      return await updateProfile({ avatarUrl: bustedUrl, avatarPreset: "" });
    } catch (e) {
      return { ok: false, error: mapAuthError(e) };
    }
  }

  async function removeAvatar(opts) {
    if (!init()) {
      return { ok: false, error: initError || "Supabase is still loading — wait a second and try again" };
    }
    var keepPreset = Boolean(opts && opts.keepPreset);
    try {
      var userRes = await sb.auth.getUser();
      var user = userRes && userRes.data && userRes.data.user;
      if (!user) {
        clearSession();
        return { ok: false, error: "Your session expired. Please sign in again." };
      }
      try {
        var storage = sb.storage.from(AVATAR_BUCKET);
        await storage.remove([
          user.id + "/avatar.webp",
          user.id + "/avatar.jpg",
          user.id + "/avatar.png"
        ]);
      } catch (eRm) {}

      var patch = { avatarUrl: "" };
      if (!keepPreset) patch.avatarPreset = "";
      return await updateProfile(patch);
    } catch (e) {
      return { ok: false, error: mapAuthError(e) };
    }
  }

  async function updateDisplayName(newDisplayName) {
    return updateProfile({ displayName: newDisplayName });
  }

  async function changePassword(currentPassword, newPassword) {
    if (!init()) {
      return { ok: false, error: initError || "Supabase is still loading — wait a second and try again" };
    }
    var cur = String(currentPassword || "");
    var next = String(newPassword || "");
    if (!cur) return { ok: false, error: "Please enter your current password" };
    if (next.length < MIN_PASSWORD) {
      return { ok: false, error: "New password must be at least " + MIN_PASSWORD + " characters" };
    }
    if (cur === next) {
      return { ok: false, error: "New password must be different from your current password" };
    }
    try {
      var userRes = await sb.auth.getUser();
      var user = userRes && userRes.data && userRes.data.user;
      if (!user) {
        clearSession();
        return { ok: false, error: "Your session expired. Please sign in again." };
      }

      var meta = user.user_metadata || {};
      var username = meta.username || usernameFromEmail(user.email) || "";
      var loginEmail = user.email || emailFor(username);

      var checkRes = await sb.auth.signInWithPassword({
        email: loginEmail,
        password: cur,
      });
      if (checkRes.error) {
        return { ok: false, error: "Current password is incorrect" };
      }

      var upd = await sb.auth.updateUser({ password: next });
      if (upd.error) return { ok: false, error: mapAuthError(upd.error) };

      if (upd.data && upd.data.user) {
        saveSessionFromUser(upd.data.user);
      }
      return { ok: true, player: getSession() };
    } catch (e) {
      return { ok: false, error: mapAuthError(e) };
    }
  }

  async function recoveryApiRequest(path, method, body) {
    var token = await getAccessToken();
    if (!token) {
      return { ok: false, error: "Your session expired. Please sign in again." };
    }
    var opts = {
      method: method || "GET",
      headers: {
        Authorization: "Bearer " + token,
        "Content-Type": "application/json",
      },
      cache: "no-store",
    };
    if (body && method && method !== "GET") {
      opts.body = JSON.stringify(body);
    }
    try {
      var res = await fetch("/api/auth/recovery" + path, opts);
      var data = await res.json().catch(function () { return {}; });
      if (!res.ok) {
        return Object.assign({ ok: false, status: res.status, error: data.error || "Request failed." }, data);
      }
      return Object.assign({ ok: true }, data);
    } catch (e) {
      return { ok: false, error: "Could not reach the server. Please check your connection and try again." };
    }
  }

  async function getRecoveryStatus() {
    var res = await recoveryApiRequest("/status", "GET");
    if (res && res.ok) {
      var s = getSession();
      if (s && s.id) {
        s.recoveryEmail = res.verified ? String(res.email || "") : "";
        s.recoveryEmailVerified = Boolean(res.verified);
        s.recoveryVerifiedAt = res.verified ? String(res.verifiedAt || "") : "";
        try { localStorage.setItem(SESSION_KEY, JSON.stringify(s)); } catch (e) {}
      }
    }
    return res;
  }

  async function sendRecoveryCode(email) {
    var cleanEmail = String(email || "").trim().toLowerCase();
    return await recoveryApiRequest("/send-link-code", "POST", { email: cleanEmail });
  }

  async function confirmRecoveryCode(code) {
    var cleanCode = String(code || "").replace(/\D+/g, "");
    var res = await recoveryApiRequest("/confirm-link-code", "POST", { code: cleanCode });
    if (res && res.ok) {
      // Refresh session so user.app_metadata mirrors server-verified Gmail
      try { if (sb) await sb.auth.refreshSession(); } catch (e) {}
      var s = getSession();
      if (s && s.id) {
        s.recoveryEmail = String(res.email || "");
        s.recoveryEmailVerified = Boolean(res.verified);
        s.recoveryVerifiedAt = String(res.verifiedAt || "");
        try { localStorage.setItem(SESSION_KEY, JSON.stringify(s)); } catch (e) {}
      }
    }
    return res;
  }

  async function unlinkRecoveryGmail() {
    var res = await recoveryApiRequest("/unlink", "POST", {});
    if (res && res.ok) {
      try { if (sb) await sb.auth.refreshSession(); } catch (e) {}
      var s = getSession();
      if (s && s.id) {
        s.recoveryEmail = "";
        s.recoveryEmailVerified = false;
        s.recoveryVerifiedAt = "";
        try { localStorage.setItem(SESSION_KEY, JSON.stringify(s)); } catch (e) {}
      }
    }
    return res;
  }

  async function getAccountDetails() {
    if (!init()) return getSession();
    try {
      var res = await sb.auth.getUser();
      var u = res && res.data && res.data.user;
      if (!u) return null;
      saveSessionFromUser(u);
      var s = getSession() || {};
      return {
        id: u.id,
        username: s.username || usernameFromEmail(u.email),
        displayName: s.displayName || s.username || "Player",
        birthdate: s.birthdate || "",
        role: s.role || "",
        studyingBook: s.studyingBook || "",
        activeTitle: s.activeTitle || "",
        avatarUrl: sanitizeAvatarUrl(s.avatarUrl || ""),
        avatarPreset: normalizeAvatarPreset(s.avatarPreset || ""),
        recoveryEmail: s.recoveryEmail || "",
        recoveryEmailVerified: Boolean(s.recoveryEmailVerified),
        recoveryVerifiedAt: s.recoveryVerifiedAt || "",
        createdAt: u.created_at || null,
      };
    } catch (e) {
      return getSession();
    }
  }

  global.LAAuth = {
    register: register,
    login: login,
    upgradeLegacy: upgradeLegacy,
    updateDisplayName: updateDisplayName,
    updateProfile: updateProfile,
    uploadAvatar: uploadAvatar,
    removeAvatar: removeAvatar,
    changePassword: changePassword,
    getRecoveryStatus: getRecoveryStatus,
    sendRecoveryCode: sendRecoveryCode,
    confirmRecoveryCode: confirmRecoveryCode,
    unlinkRecoveryGmail: unlinkRecoveryGmail,
    getAccountDetails: getAccountDetails,
    logout: logout,
    logoutAsync: logoutAsync,
    verify: verify,
    waitReady: waitReady,
    getAccessToken: getAccessToken,
    isLoggedIn: isLoggedIn,
    currentUser: currentUser,
    getSession: getSession,
    getUserId: getUserId,
    getClient: getClient,
    hasCompletedOnboarding: hasCompletedOnboarding,
    validateBirthdate: validateBirthdate,
    getRoleInfo: getRoleInfo,
    getBookInfo: getBookInfo,
    getAvatarPresetInfo: getAvatarPresetInfo,
    sanitizeAvatarUrl: sanitizeAvatarUrl,
    normalizeAvatarPreset: normalizeAvatarPreset,
    ROLES: ROLES,
    BOOKS: BOOKS,
    AVATAR_PRESETS: AVATAR_PRESETS,
    MAX_AVATAR_BYTES: MAX_AVATAR_BYTES,
    MIN_PASSWORD: MIN_PASSWORD,
  };

  if (getSession() || readStoredSupabaseSession()) {
    waitReady(8000).then(function (ok) {
      if (ok) verify();
    });
  }
})(window);
