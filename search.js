/* =========================================================
   Mr. Sheyhaki — Global Topic & Grammar Search
   Lazy-loads /search-index.json (real site pages) on open.
   Supports Cmd/Ctrl+K, "/", skill filters, and arrow keys.
   ========================================================= */
(function () {
  "use strict";
  if (window.__MS_SEARCH_LOADED__) return;
  window.__MS_SEARCH_LOADED__ = true;

  var SKILLS = ["All", "Grammar", "Vocabulary", "Listening", "Reading", "Writing", "Speaking"];
  var indexData = null;
  var loadingPromise = null;
  var activeSkill = "All";
  var focusIdx = 0;
  var currentMatches = [];
  var backdrop = null;
  var inputEl = null;
  var resultsEl = null;
  var countEl = null;

  function isGamePage() {
    var b = document.body;
    if (b && (b.classList.contains("game-page") || b.classList.contains("quiz-page") || (b.dataset && b.dataset.type === "game"))) {
      return true;
    }
    return false;
  }

  function injectCSS() {
    if (document.getElementById("ms-search-css")) return;
    var link = document.createElement("link");
    link.id = "ms-search-css";
    link.rel = "stylesheet";
    link.href = "/search.css";
    document.head.appendChild(link);
  }

  function escapeHTML(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function loadIndex() {
    if (indexData) return Promise.resolve(indexData);
    if (loadingPromise) return loadingPromise;
    loadingPromise = fetch("/search-index.json")
      .then(function (r) { return r.json(); })
      .then(function (rows) {
        indexData = Array.isArray(rows) ? rows : [];
        return indexData;
      })
      .catch(function () {
        indexData = [];
        return indexData;
      });
    return loadingPromise;
  }

  function scoreEntry(entry, tokens) {
    if (!tokens.length) return 1;
    var title = (entry.t || "").toLowerCase();
    var course = (entry.c || "").toLowerCase();
    var skill = (entry.s || "").toLowerCase();
    var url = (entry.u || "").toLowerCase();
    var desc = (entry.d || "").toLowerCase();
    var hay = title + " " + course + " " + skill + " " + url + " " + desc;
    var score = 0;
    for (var i = 0; i < tokens.length; i++) {
      var tok = tokens[i];
      if (hay.indexOf(tok) === -1) return 0;
      if (title.indexOf(tok) === 0) score += 10;
      else if (title.indexOf(tok) !== -1) score += 6;
      else if (course.indexOf(tok) !== -1) score += 4;
      else if (skill.indexOf(tok) !== -1) score += 3;
      else score += 1;
    }
    return score;
  }

  function renderResults() {
    if (!resultsEl) return;
    if (!indexData) {
      resultsEl.innerHTML = '<div class="ms-search-empty">Loading lessons &amp; games…</div>';
      return;
    }
    var q = (inputEl ? inputEl.value : "").trim().toLowerCase();
    var tokens = q ? q.split(/\s+/).filter(Boolean) : [];
    var scored = [];

    for (var i = 0; i < indexData.length; i++) {
      var entry = indexData[i];
      if (activeSkill !== "All" && entry.s !== activeSkill) continue;
      var sc = scoreEntry(entry, tokens);
      if (sc > 0) scored.push({ e: entry, s: sc });
    }

    scored.sort(function (a, b) {
      return b.s - a.s || (a.e.t || "").localeCompare(b.e.t || "");
    });

    currentMatches = scored.slice(0, 40).map(function (x) { return x.e; });
    if (focusIdx >= currentMatches.length) focusIdx = 0;

    if (countEl) {
      countEl.textContent = scored.length + (scored.length === 1 ? " match" : " matches");
    }

    if (!currentMatches.length) {
      resultsEl.innerHTML = '<div class="ms-search-empty">No lessons match “' + escapeHTML(q) + '”. Try “present continuous”, “unit 2”, or “listening”.</div>';
      return;
    }

    resultsEl.innerHTML = currentMatches.map(function (item, idx) {
      return (
        '<a class="ms-search-item' + (idx === focusIdx ? " is-focus" : "") + '" href="' + escapeHTML(item.u) + '" data-idx="' + idx + '">' +
          '<div class="ms-search-item-main">' +
            '<span class="ms-search-item-title">' + escapeHTML(item.t) + "</span>" +
            '<span class="ms-search-item-meta">' + escapeHTML(item.c) + (item.d ? " · " + escapeHTML(item.d.slice(0, 68)) : "") + "</span>" +
          "</div>" +
          '<span class="ms-search-badge">' + escapeHTML(item.s) + "</span>" +
        "</a>"
      );
    }).join("");
  }

  function ensureModal() {
    if (backdrop) return;
    backdrop = document.createElement("div");
    backdrop.className = "ms-search-backdrop";
    backdrop.hidden = true;
    backdrop.setAttribute("role", "dialog");
    backdrop.setAttribute("aria-modal", "true");
    backdrop.setAttribute("aria-label", "Search topics, grammar, and games");

    var chips = SKILLS.map(function (sk) {
      return '<button type="button" class="ms-skill-chip' + (sk === activeSkill ? " is-active" : "") + '" data-skill="' + sk + '">' + sk + "</button>";
    }).join("");

    backdrop.innerHTML =
      '<div class="ms-search-dialog">' +
        '<div class="ms-search-bar">' +
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>' +
          '<input type="search" class="ms-search-input" id="msSearchInput" placeholder="Search grammar, vocabulary, Unit 2, Teen2Teen…" autocomplete="off" />' +
          '<button type="button" class="ms-search-close" id="msSearchClose">Esc</button>' +
        "</div>" +
        '<div class="ms-search-skills" role="tablist">' + chips + "</div>" +
        '<div class="ms-search-results" id="msSearchResults"></div>' +
        '<div class="ms-search-foot">' +
          '<span id="msSearchCount">Type to search</span>' +
          '<span>↑ ↓ navigate · Enter open</span>' +
        "</div>" +
      "</div>";

    document.body.appendChild(backdrop);
    inputEl = document.getElementById("msSearchInput");
    resultsEl = document.getElementById("msSearchResults");
    countEl = document.getElementById("msSearchCount");

    backdrop.addEventListener("click", function (e) {
      if (e.target === backdrop) closeSearch();
    });
    document.getElementById("msSearchClose").addEventListener("click", closeSearch);

    backdrop.querySelectorAll(".ms-skill-chip").forEach(function (btn) {
      btn.addEventListener("click", function () {
        activeSkill = btn.getAttribute("data-skill");
        backdrop.querySelectorAll(".ms-skill-chip").forEach(function (b) {
          b.classList.toggle("is-active", b === btn);
        });
        focusIdx = 0;
        renderResults();
        if (inputEl) inputEl.focus();
      });
    });

    inputEl.addEventListener("input", function () {
      focusIdx = 0;
      renderResults();
    });

    inputEl.addEventListener("keydown", function (e) {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        if (currentMatches.length) {
          focusIdx = (focusIdx + 1) % currentMatches.length;
          paintFocus();
        }
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        if (currentMatches.length) {
          focusIdx = (focusIdx - 1 + currentMatches.length) % currentMatches.length;
          paintFocus();
        }
      } else if (e.key === "Enter" && currentMatches[focusIdx]) {
        e.preventDefault();
        window.location.href = currentMatches[focusIdx].u;
      } else if (e.key === "Escape") {
        closeSearch();
      }
    });
  }

  function paintFocus() {
    if (!resultsEl) return;
    var items = resultsEl.querySelectorAll(".ms-search-item");
    items.forEach(function (el, i) {
      el.classList.toggle("is-focus", i === focusIdx);
      if (i === focusIdx) el.scrollIntoView({ block: "nearest" });
    });
  }

  function openSearch(prefill) {
    ensureModal();
    backdrop.hidden = false;
    if (typeof prefill === "string" && inputEl) inputEl.value = prefill;
    renderResults();
    loadIndex().then(renderResults);
    setTimeout(function () { if (inputEl) inputEl.focus(); }, 20);
  }

  function closeSearch() {
    if (backdrop) backdrop.hidden = true;
  }

  function mountTrigger() {
    if (isGamePage()) return;
    var actions = document.querySelector(".site-topbar .topbar-actions");
    if (!actions || document.getElementById("msSearchTrigger")) return;

    var btn = document.createElement("button");
    btn.type = "button";
    btn.id = "msSearchTrigger";
    btn.className = "ms-search-trigger";
    btn.setAttribute("aria-label", "Search topics and games");
    btn.innerHTML =
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>' +
      '<span class="ms-search-label">Search</span>' +
      '<span class="ms-search-kbd">⌘K</span>';
    btn.addEventListener("click", function () { openSearch(); });
    actions.insertBefore(btn, actions.firstChild);
  }

  document.addEventListener("keydown", function (e) {
    if (isGamePage()) return;
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      openSearch();
    } else if (e.key === "/" && (!backdrop || backdrop.hidden)) {
      var tag = (e.target && e.target.tagName || "").toLowerCase();
      if (tag !== "input" && tag !== "textarea" && tag !== "select" && !e.target.isContentEditable) {
        e.preventDefault();
        openSearch();
      }
    } else if (e.key === "Escape" && backdrop && !backdrop.hidden) {
      closeSearch();
    }
  });

  window.MSSearch = { open: openSearch, close: closeSearch };

  injectCSS();
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mountTrigger);
  } else {
    mountTrigger();
  }
})();
