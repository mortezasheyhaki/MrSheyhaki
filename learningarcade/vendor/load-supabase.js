/**
 * Load Supabase UMD with local file first, then CDN fallbacks.
 * Dispatches "supabase-ready" when done (success or failure) and
 * resolves window.__supabaseReadyPromise so late callers never miss it.
 */
(function () {
  var resolveReady;
  window.__supabaseReadyState = "loading";
  window.__supabaseReadyPromise = new Promise(function (resolve) {
    resolveReady = resolve;
  });

  function finish(ok) {
    window.__supabaseReadyState = ok ? "ready" : "error";
    try {
      resolveReady(ok ? window.supabase : null);
    } catch (e) {}
    document.dispatchEvent(new Event("supabase-ready"));
  }

  if (window.supabase && window.supabase.createClient) {
    finish(true);
    return;
  }

  var urls = [
    "/learningarcade/vendor/supabase.min.js",
    "../vendor/supabase.min.js",
    "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.49.1/dist/umd/supabase.min.js",
    "https://unpkg.com/@supabase/supabase-js@2.49.1/dist/umd/supabase.js",
    "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"
  ];

  function next(i) {
    if (window.supabase && window.supabase.createClient) {
      finish(true);
      return;
    }
    if (i >= urls.length) {
      window.__supabaseLoadError = "Supabase SDK failed to load from all sources.";
      console.error(window.__supabaseLoadError);
      finish(false);
      return;
    }
    var s = document.createElement("script");
    s.src = urls[i];
    s.onload = function () {
      if (window.supabase && window.supabase.createClient) finish(true);
      else next(i + 1);
    };
    s.onerror = function () { next(i + 1); };
    document.head.appendChild(s);
  }
  next(0);
})();
