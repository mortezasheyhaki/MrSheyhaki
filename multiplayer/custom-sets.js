/**
 * CustomSets Studio — Custom Word Lists & Question Sets Manager
 * Works across Hangman, A or An Swipe, Question Pickup, Snakes & Ladders, and Penalty Shootout.
 *
 * - Signed-in users save to Supabase (via /api/custom-sets, RLS owner-enforced).
 * - Guests (or when custom-sets.sql hasn't been run yet) save cleanly to localStorage.
 * - Anyone joining a host's room plays with the host's custom set automatically.
 * - Public sets get a share code and direct ?set=CODE URL.
 */
(function () {
  "use strict";

  var LOCAL_KEY = "mpCustomSetsV1";
  var GAME_META = {
    "hangman": { label: "Hangman", path: "/multiplayer/hangman/", itemLabel: "words", min: 2 },
    "a-an-swipe": { label: "A or An Swipe", path: "/multiplayer/a-an-swipe/", itemLabel: "words", min: 3 },
    "question-pickup": { label: "Question Pickup", path: "/multiplayer/question-pickup/", itemLabel: "questions", min: 3 },
    "snakes-ladders": { label: "Snakes & Ladders", path: "/multiplayer/snakes-ladders/", itemLabel: "questions", min: 3 },
    "penalty-shootout": { label: "Penalty Shootout", path: "/multiplayer/penalty-shootout/", itemLabel: "questions", min: 3 },
  };

  function getApiBase() {
    var host = location.hostname.toLowerCase();
    var saved = "";
    try { saved = (localStorage.getItem("laAdminApiBase") || "").replace(/\/+$/, ""); } catch (e) {}
    if (/^(www\.)?mrsheyhaki\.ir$|\.github\.io$/.test(host)) {
      return saved || "https://mrsheyhaki-multiplayer.onrender.com";
    }
    return "";
  }

  async function getAccessToken() {
    try {
      if (!window.LAAuth) return "";
      if (typeof window.LAAuth.waitReady === "function") await window.LAAuth.waitReady(4000);
      if (typeof window.LAAuth.getAccessToken === "function") {
        var t = await window.LAAuth.getAccessToken(false);
        if (t) return t;
      }
      if (typeof window.LAAuth.getClient === "function") {
        var c = window.LAAuth.getClient();
        if (c && c.auth && c.auth.getSession) {
          var res = await c.auth.getSession();
          if (res && res.data && res.data.session && res.data.session.access_token) {
            return res.data.session.access_token;
          }
        }
      }
    } catch (e) {}
    return "";
  }

  function loadLocalSets(gameType) {
    try {
      var raw = JSON.parse(localStorage.getItem(LOCAL_KEY) || "[]");
      if (!Array.isArray(raw)) return [];
      return gameType ? raw.filter(function (s) { return s.gameType === gameType; }) : raw;
    } catch (e) {
      return [];
    }
  }

  function saveLocalSets(all) {
    try { localStorage.setItem(LOCAL_KEY, JSON.stringify(all.slice(0, 60))); } catch (e) {}
  }

  function makeLocalId() {
    return "local-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 7);
  }

  function makeLocalCode() {
    var chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    var out = "";
    for (var i = 0; i < 6; i++) out += chars[Math.floor(Math.random() * chars.length)];
    return out;
  }

  async function apiFetch(path, opts) {
    var token = await getAccessToken();
    var headers = Object.assign({ "Content-Type": "application/json" }, (opts && opts.headers) || {});
    if (token) headers.Authorization = "Bearer " + token;
    var res = await fetch(getApiBase() + path, Object.assign({}, opts, { headers: headers }));
    var data = {};
    try { data = await res.json(); } catch (e) {}
    return { status: res.status, ok: res.ok, data: data, hasToken: Boolean(token) };
  }

  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        if (k === "class") node.className = attrs[k];
        else if (k === "text") node.textContent = attrs[k];
        else if (k === "on") {
          Object.keys(attrs[k]).forEach(function (ev) { node.addEventListener(ev, attrs[k][ev]); });
        } else if (k === "checked") node.checked = Boolean(attrs[k]);
        else if (k === "disabled") node.disabled = Boolean(attrs[k]);
        else if (k === "value") node.value = attrs[k];
        else node.setAttribute(k, attrs[k]);
      });
    }
    if (children) {
      children.forEach(function (c) {
        if (!c) return;
        node.appendChild(typeof c === "string" ? document.createTextNode(c) : c);
      });
    }
    return node;
  }

  function buildShareUrl(gameType, shareCode) {
    var meta = GAME_META[gameType] || { path: "/multiplayer/" };
    return location.origin + meta.path + "?set=" + encodeURIComponent(shareCode);
  }

  function copyText(str) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(str).then(function () { return true; }).catch(function () { return false; });
    }
    return Promise.resolve(false);
  }

  function parseBulkText(gameType, text) {
    var lines = String(text || "").split(/\r?\n/).map(function (l) { return l.trim(); }).filter(Boolean);
    var items = [];
    if (gameType === "hangman") {
      lines.forEach(function (line) {
        if (line.indexOf("|") !== -1 || line.indexOf(" - ") !== -1) {
          var parts = line.split(/\s*(?:\||\s-\s)\s*/);
          var w = (parts[0] || "").toLowerCase().replace(/[^a-z]/g, "");
          if (w.length >= 2 && w.length <= 20) items.push({ word: w, hint: (parts[1] || "").slice(0, 100) });
        } else if (line.indexOf(",") !== -1) {
          line.split(",").forEach(function (raw) {
            var w = raw.toLowerCase().replace(/[^a-z]/g, "");
            if (w.length >= 2 && w.length <= 20) items.push({ word: w, hint: "" });
          });
        } else {
          var w = line.toLowerCase().replace(/[^a-z]/g, "");
          if (w.length >= 2 && w.length <= 20) items.push({ word: w, hint: "" });
        }
      });
    } else if (gameType === "a-an-swipe") {
      lines.forEach(function (line) {
        var parts = line.split(/\s*[|,]\s*/);
        if (parts.length >= 2) {
          var w = parts[0].trim().toLowerCase();
          var art = parts[1].trim().toLowerCase();
          if (w && (art === "a" || art === "an")) items.push({ word: w, article: art });
        }
      });
    } else if (gameType === "question-pickup") {
      lines.forEach(function (line) {
        var clean = line.replace(/^\d+[\).\s]+/, "").trim();
        if (clean.length >= 3) items.push({ text: clean.slice(0, 220) });
      });
    } else if (gameType === "penalty-shootout") {
      lines.forEach(function (line) {
        var parts = line.split(/\s*\|\s*/);
        if (parts.length >= 3) {
          var q = parts[0].trim();
          var ans = parts[1].trim();
          var wrong = parts[2].split(/\s*,\s*/).map(function (s) { return s.trim(); }).filter(Boolean);
          if (q.length >= 3 && ans && wrong.length >= 1) items.push({ q: q, answer: ans, wrong: wrong.slice(0, 4) });
        }
      });
    } else if (gameType === "snakes-ladders") {
      lines.forEach(function (line) {
        var parts = line.split(/\s*\|\s*/);
        if (parts.length >= 3) {
          var q = parts[0].trim();
          var choices = [];
          var ansIdx = 0;
          parts.slice(1, 5).forEach(function (c, i) {
            var trimmed = c.trim();
            if (trimmed.endsWith("*")) { ansIdx = i; trimmed = trimmed.slice(0, -1).trim(); }
            if (trimmed) choices.push(trimmed);
          });
          if (q.length >= 3 && choices.length >= 2) items.push({ q: q, choices: choices, answer: Math.min(ansIdx, choices.length - 1) });
        }
      });
    }
    return items;
  }

  function bulkPlaceholder(gameType) {
    if (gameType === "hangman") return "One word per line (optional clue after - ):\nairport - where planes land\npassport - travel document\nsuitcase - for your clothes";
    if (gameType === "a-an-swipe") return "Format: word | a or an\numbrella | an\nuniversity | a\nelephant | an";
    if (gameType === "question-pickup") return "One speaking question per line:\nWhat did you do yesterday?\nWhere do you like to travel?\nWhat is your favorite food?";
    if (gameType === "penalty-shootout") return "Format: Question | right answer | wrong1, wrong2\nShe ___ to work. | goes | go, going\nWe ___ pasta yesterday. | cooked | cook, cooks";
    if (gameType === "snakes-ladders") return "Format: Question | choice1* | choice2 | choice3 (* = right)\nHe ___ coffee every day. | drinks* | drink | drinking\nThey ___ at home last night. | stayed* | stay | staying";
    return "";
  }

  function blankItem(gameType) {
    if (gameType === "hangman") return { word: "", hint: "" };
    if (gameType === "a-an-swipe") return { word: "", article: "a" };
    if (gameType === "question-pickup") return { text: "" };
    if (gameType === "penalty-shootout") return { q: "", answer: "", wrong: ["", ""] };
    if (gameType === "snakes-ladders") return { q: "", choices: ["", "", ""], answer: 0 };
    return {};
  }

  function sanitizeDraft(gameType, rows) {
    if (gameType === "hangman") {
      return rows.map(function (r) {
        return { word: String(r.word || "").toLowerCase().replace(/[^a-z]/g, ""), hint: String(r.hint || "").trim().slice(0, 100) };
      }).filter(function (r) { return r.word.length >= 2 && r.word.length <= 20; });
    }
    if (gameType === "a-an-swipe") {
      return rows.map(function (r) {
        return { word: String(r.word || "").trim().toLowerCase().slice(0, 40), article: r.article === "an" ? "an" : "a" };
      }).filter(function (r) { return r.word.length >= 1; });
    }
    if (gameType === "question-pickup") {
      return rows.map(function (r) {
        return { text: String(r.text || "").trim().slice(0, 220) };
      }).filter(function (r) { return r.text.length >= 3; });
    }
    if (gameType === "penalty-shootout") {
      return rows.map(function (r) {
        var wrong = (r.wrong || []).map(function (w) { return String(w || "").trim().slice(0, 60); }).filter(Boolean);
        return { q: String(r.q || "").trim().slice(0, 180), answer: String(r.answer || "").trim().slice(0, 60), wrong: wrong };
      }).filter(function (r) { return r.q.length >= 3 && r.answer && r.wrong.length >= 1; });
    }
    if (gameType === "snakes-ladders") {
      return rows.map(function (r) {
        var choices = (r.choices || []).map(function (c) { return String(c || "").trim().slice(0, 80); }).filter(Boolean);
        var idx = Number(r.answer) || 0;
        if (idx >= choices.length) idx = 0;
        return { q: String(r.q || "").trim().slice(0, 220), choices: choices, answer: idx };
      }).filter(function (r) { return r.q.length >= 3 && r.choices.length >= 2; });
    }
    return [];
  }

  function renderEditorRow(gameType, item, idx, rows, rerender) {
    var numBadge = el("span", { class: "cs-row-num", text: String(idx + 1) });
    var delBtn = el("button", {
      type: "button", class: "cs-del-row", title: "Remove row", "aria-label": "Remove row " + (idx + 1), text: "✕",
      on: { click: function () { rows.splice(idx, 1); rerender(); } },
    });

    if (gameType === "hangman") {
      var wIn = el("input", { type: "text", class: "cs-input", placeholder: "Word (A–Z, e.g. passport)", value: item.word || "", on: { input: function () { item.word = wIn.value; } } });
      var hIn = el("input", { type: "text", class: "cs-input", placeholder: "Optional clue", value: item.hint || "", on: { input: function () { item.hint = hIn.value; } } });
      return el("div", { class: "cs-row-card" }, [
        numBadge,
        el("div", { class: "cs-row-fields" }, [el("div", { class: "cs-row-line" }, [wIn, hIn])]),
        delBtn,
      ]);
    }

    if (gameType === "a-an-swipe") {
      var wordIn = el("input", { type: "text", class: "cs-input", placeholder: "Word (e.g. umbrella)", value: item.word || "", on: { input: function () { item.word = wordIn.value; } } });
      var artSel = el("select", { class: "cs-select is-narrow", on: { change: function () { item.article = artSel.value; } } }, [
        el("option", { value: "a", text: "a" }),
        el("option", { value: "an", text: "an" }),
      ]);
      artSel.value = item.article === "an" ? "an" : "a";
      return el("div", { class: "cs-row-card" }, [
        numBadge,
        el("div", { class: "cs-row-fields" }, [el("div", { class: "cs-row-line" }, [artSel, wordIn])]),
        delBtn,
      ]);
    }

    if (gameType === "question-pickup") {
      var qIn = el("input", { type: "text", class: "cs-input", placeholder: "Speaking question (e.g. What did you eat yesterday?)", value: item.text || "", on: { input: function () { item.text = qIn.value; } } });
      return el("div", { class: "cs-row-card" }, [
        numBadge,
        el("div", { class: "cs-row-fields" }, [el("div", { class: "cs-row-line" }, [qIn])]),
        delBtn,
      ]);
    }

    if (gameType === "penalty-shootout") {
      if (!Array.isArray(item.wrong)) item.wrong = ["", ""];
      var pq = el("input", { type: "text", class: "cs-input", placeholder: "Question (e.g. She ___ to work every day.)", value: item.q || "", on: { input: function () { item.q = pq.value; } } });
      var pa = el("input", { type: "text", class: "cs-input", placeholder: "Right answer", value: item.answer || "", on: { input: function () { item.answer = pa.value; } } });
      var pw1 = el("input", { type: "text", class: "cs-input", placeholder: "Wrong choice 1", value: item.wrong[0] || "", on: { input: function () { item.wrong[0] = pw1.value; } } });
      var pw2 = el("input", { type: "text", class: "cs-input", placeholder: "Wrong choice 2 (optional)", value: item.wrong[1] || "", on: { input: function () { item.wrong[1] = pw2.value; } } });
      return el("div", { class: "cs-row-card" }, [
        numBadge,
        el("div", { class: "cs-row-fields" }, [
          el("div", { class: "cs-row-line" }, [pq]),
          el("div", { class: "cs-row-line" }, [pa, pw1, pw2]),
        ]),
        delBtn,
      ]);
    }

    // snakes-ladders MCQ
    if (!Array.isArray(item.choices)) item.choices = ["", "", ""];
    var sq = el("input", { type: "text", class: "cs-input", placeholder: "Question (e.g. They ___ home last night.)", value: item.q || "", on: { input: function () { item.q = sq.value; } } });
    var c1 = el("input", { type: "text", class: "cs-input", placeholder: "Choice A", value: item.choices[0] || "", on: { input: function () { item.choices[0] = c1.value; } } });
    var c2 = el("input", { type: "text", class: "cs-input", placeholder: "Choice B", value: item.choices[1] || "", on: { input: function () { item.choices[1] = c2.value; } } });
    var c3 = el("input", { type: "text", class: "cs-input", placeholder: "Choice C (optional)", value: item.choices[2] || "", on: { input: function () { item.choices[2] = c3.value; } } });
    var rightSel = el("select", { class: "cs-select is-narrow", on: { change: function () { item.answer = Number(rightSel.value); } } }, [
      el("option", { value: "0", text: "Ans: A" }),
      el("option", { value: "1", text: "Ans: B" }),
      el("option", { value: "2", text: "Ans: C" }),
    ]);
    rightSel.value = String(item.answer || 0);
    return el("div", { class: "cs-row-card" }, [
      numBadge,
      el("div", { class: "cs-row-fields" }, [
        el("div", { class: "cs-row-line" }, [sq]),
        el("div", { class: "cs-row-line" }, [c1, c2, c3, rightSel]),
      ]),
      delBtn,
    ]);
  }

  function appendMetaItem(parent, node, hasPrev) {
    if (!node) return hasPrev;
    if (hasPrev) parent.appendChild(el("span", { class: "cs-meta-sep", "aria-hidden": "true", text: "·" }));
    parent.appendChild(node);
    return true;
  }

  function createModalController() {
    var overlay = el("div", { class: "cs-overlay", hidden: "hidden" });
    var modal = el("div", { class: "cs-modal", role: "dialog", "aria-modal": "true" });
    overlay.appendChild(modal);
    document.body.appendChild(overlay);

    var state = {
      gameType: "hangman",
      tab: "mine",
      onSelect: null,
      mySets: [],
      publicSets: [],
      editingId: null,
      editingLocal: false,
      notice: "",
      noticeKind: "",
      cloudReady: true,
      signedIn: false,
      draft: { title: "", description: "", isPublic: false, rows: [] },
    };

    function close() {
      overlay.hidden = true;
    }
    overlay.addEventListener("click", function (e) {
      if (e.target === overlay) close();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !overlay.hidden) close();
    });

    async function refreshData() {
      var token = await getAccessToken();
      state.signedIn = Boolean(token);
      var local = loadLocalSets(state.gameType).map(function (s) {
        return Object.assign({}, s, { isLocal: true, isOwner: true });
      });

      var pubRes = await apiFetch("/api/custom-sets?scope=public&gameType=" + encodeURIComponent(state.gameType));
      if (pubRes.ok && pubRes.data && pubRes.data.ok) {
        state.publicSets = pubRes.data.sets || [];
        state.cloudReady = true;
      } else {
        state.publicSets = [];
        if (pubRes.data && pubRes.data.setupNeeded) state.cloudReady = false;
      }

      var cloudMine = [];
      if (state.signedIn && state.cloudReady) {
        var mineRes = await apiFetch("/api/custom-sets?scope=mine&gameType=" + encodeURIComponent(state.gameType));
        if (mineRes.ok && mineRes.data && mineRes.data.ok) {
          cloudMine = mineRes.data.sets || [];
        } else if (mineRes.data && mineRes.data.setupNeeded) {
          state.cloudReady = false;
        }
      }
      state.mySets = cloudMine.concat(local);
      render();
    }

    function openCreate(existing) {
      var meta = GAME_META[state.gameType] || { min: 2 };
      state.editingId = existing ? existing.id : null;
      state.editingLocal = existing ? Boolean(existing.isLocal) : false;
      state.draft = {
        title: existing ? existing.title : "",
        description: existing ? (existing.description || "") : "",
        isPublic: existing ? Boolean(existing.isPublic) : false,
        rows: existing && Array.isArray(existing.items)
          ? JSON.parse(JSON.stringify(existing.items))
          : Array.from({ length: Math.max(meta.min, 3) }, function () { return blankItem(state.gameType); }),
      };
      state.notice = "";
      state.tab = "create";
      render();
    }

    function renderSetCard(s, isCommunity) {
      var meta = GAME_META[s.gameType || state.gameType] || { itemLabel: "items" };
      var count = Array.isArray(s.items) ? s.items.length : (s.itemCount || 0);

      var metaLine = el("div", { class: "cs-meta-line" });
      var has = false;
      has = appendMetaItem(metaLine, el("span", { text: count + " " + meta.itemLabel }), has);
      has = appendMetaItem(
        metaLine,
        s.isLocal
          ? el("span", { class: "cs-meta-local", text: "Saved on this device" })
          : el("span", { class: s.isPublic ? "cs-meta-public" : "", text: s.isPublic ? "Public" : "Private" }),
        has
      );
      if (!s.isLocal && s.shareCode) {
        has = appendMetaItem(metaLine, el("span", { class: "cs-meta-code", text: s.shareCode }), has);
      }
      if (isCommunity && s.ownerName) {
        has = appendMetaItem(metaLine, el("span", { text: "by " + s.ownerName }), has);
      }
      if (s.plays > 0) {
        has = appendMetaItem(metaLine, el("span", { text: s.plays + " plays" }), has);
      }

      var actions = [
        el("button", {
          type: "button", class: "cs-btn is-primary", text: "Use in game",
          on: {
            click: function () {
              if (!s.isLocal && s.id) {
                apiFetch("/api/custom-sets/" + encodeURIComponent(s.id) + "/play", { method: "POST" }).catch(function () {});
              }
              if (typeof state.onSelect === "function") state.onSelect(s);
              close();
            },
          },
        }),
      ];

      if (!s.isLocal && s.shareCode && (s.isPublic || s.isOwner)) {
        actions.push(el("button", {
          type: "button", class: "cs-btn", text: "Copy link",
          on: {
            click: async function (ev) {
              var ok = await copyText(buildShareUrl(s.gameType || state.gameType, s.shareCode));
              ev.currentTarget.textContent = ok ? "Copied" : "Link ready";
              setTimeout(function () { if (ev.currentTarget) ev.currentTarget.textContent = "Copy link"; }, 1800);
            },
          },
        }));
      }

      if (s.isOwner && !isCommunity) {
        actions.push(el("button", {
          type: "button", class: "cs-btn", text: "Edit",
          on: { click: function () { openCreate(s); } },
        }));
        actions.push(el("button", {
          type: "button", class: "cs-btn is-danger", text: "Delete",
          on: {
            click: async function () {
              if (s.isLocal) {
                var all = loadLocalSets().filter(function (x) { return x.id !== s.id; });
                saveLocalSets(all);
                state.notice = "Deleted from this device.";
                state.noticeKind = "ok";
                await refreshData();
              } else {
                var res = await apiFetch("/api/custom-sets/" + encodeURIComponent(s.id), { method: "DELETE" });
                if (res.ok) {
                  state.notice = "Set deleted.";
                  state.noticeKind = "ok";
                  await refreshData();
                } else {
                  state.notice = (res.data && res.data.error) || "Could not delete set.";
                  state.noticeKind = "err";
                  render();
                }
              }
            },
          },
        }));
      } else {
        actions.push(el("button", {
          type: "button", class: "cs-btn", text: "Duplicate",
          on: {
            click: function () {
              openCreate({ title: s.title + " (Copy)", description: s.description || "", isPublic: false, items: s.items || [] });
            },
          },
        }));
      }

      return el("div", { class: "cs-card" }, [
        el("div", { class: "cs-card-top" }, [
          metaLine,
          el("h4", { class: "cs-card-title", text: s.title }),
          s.description ? el("p", { class: "cs-card-desc", text: s.description }) : null,
        ]),
        el("div", { class: "cs-actions" }, actions),
      ]);
    }

    async function handleSave() {
      var meta = GAME_META[state.gameType] || { min: 2, itemLabel: "items" };
      var title = String(state.draft.title || "").trim();
      var description = String(state.draft.description || "").trim();
      var cleanItems = sanitizeDraft(state.gameType, state.draft.rows);

      if (!title) {
        state.notice = "Please enter a title first.";
        state.noticeKind = "err";
        render();
        return;
      }
      if (cleanItems.length < meta.min) {
        state.notice = "Please fill in at least " + meta.min + " valid " + meta.itemLabel + ".";
        state.noticeKind = "err";
        render();
        return;
      }

      if (state.signedIn && state.cloudReady && !state.editingLocal) {
        var payload = {
          gameType: state.gameType,
          title: title,
          description: description,
          isPublic: Boolean(state.draft.isPublic),
          items: cleanItems,
        };
        var res = state.editingId
          ? await apiFetch("/api/custom-sets/" + encodeURIComponent(state.editingId), { method: "PUT", body: JSON.stringify(payload) })
          : await apiFetch("/api/custom-sets", { method: "POST", body: JSON.stringify(payload) });

        if (res.ok && res.data && res.data.ok && res.data.set) {
          state.notice = state.editingId ? "Changes saved to your account." : "Saved to your account.";
          state.noticeKind = "ok";
          state.tab = "mine";
          state.editingId = null;
          await refreshData();
          return;
        }
        if (res.data && res.data.setupNeeded) {
          state.cloudReady = false;
        } else {
          state.notice = (res.data && res.data.error) || "Could not save set.";
          state.noticeKind = "err";
          render();
          return;
        }
      }

      var all = loadLocalSets();
      if (state.editingId && state.editingLocal) {
        all = all.map(function (x) {
          if (x.id !== state.editingId) return x;
          return Object.assign({}, x, { title: title, description: description, items: cleanItems, itemCount: cleanItems.length, updatedAt: new Date().toISOString() });
        });
      } else {
        all.unshift({
          id: makeLocalId(),
          gameType: state.gameType,
          title: title,
          description: description,
          items: cleanItems,
          itemCount: cleanItems.length,
          isPublic: false,
          shareCode: makeLocalCode(),
          isLocal: true,
          isOwner: true,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        });
      }
      saveLocalSets(all);
      state.notice = state.signedIn
        ? "Saved on this device (run custom-sets.sql in Supabase for cloud sync)."
        : "Saved on this device. Sign in to sync sets across devices and share links.";
      state.noticeKind = "ok";
      state.tab = "mine";
      state.editingId = null;
      await refreshData();
    }

    function render() {
      var meta = GAME_META[state.gameType] || { label: "Game", itemLabel: "items", min: 2 };
      modal.innerHTML = "";

      var head = el("div", { class: "cs-head" }, [
        el("div", null, [
          el("p", { class: "cs-head-kicker", text: "Custom Sets Studio" }),
          el("h3", { class: "cs-head-title", text: meta.label }),
          el("p", { class: "cs-head-sub", text: "Build your own " + meta.itemLabel + " — anyone who joins your room plays with them automatically." }),
        ]),
        el("button", { type: "button", class: "cs-close", "aria-label": "Close", text: "✕", on: { click: close } }),
      ]);

      var tabs = el("div", { class: "cs-tabs", role: "tablist" }, [
        el("button", { type: "button", role: "tab", "aria-selected": String(state.tab === "mine"), class: "cs-tab" + (state.tab === "mine" ? " is-active" : ""), text: "My Sets (" + state.mySets.length + ")", on: { click: function () { state.tab = "mine"; state.notice = ""; render(); } } }),
        el("button", { type: "button", role: "tab", "aria-selected": String(state.tab === "public"), class: "cs-tab" + (state.tab === "public" ? " is-active" : ""), text: "Community (" + state.publicSets.length + ")", on: { click: function () { state.tab = "public"; state.notice = ""; render(); } } }),
        el("button", { type: "button", role: "tab", "aria-selected": String(state.tab === "create"), class: "cs-tab" + (state.tab === "create" ? " is-active" : ""), text: state.editingId ? "Edit Set" : "Create New", on: { click: function () { openCreate(null); } } }),
      ]);

      var body = el("div", { class: "cs-body" });

      if (state.notice) {
        body.appendChild(el("div", { class: "cs-notice " + (state.noticeKind === "err" ? "is-err" : state.noticeKind === "ok" ? "is-ok" : ""), text: state.notice }));
      }

      if (!state.signedIn) {
        body.appendChild(el("div", { class: "cs-notice is-warn", text: "Not signed in — sets save to this device only. Sign in to sync sets to your account and create shareable links." }));
      } else if (!state.cloudReady) {
        body.appendChild(el("div", { class: "cs-notice is-warn", text: "Cloud saving needs one quick step: run custom-sets.sql in Supabase SQL Editor. Until then, sets save safely on this device." }));
      }

      if (state.tab === "mine") {
        if (!state.mySets.length) {
          body.appendChild(el("div", { class: "cs-empty" }, [
            el("span", { text: "No custom " + meta.label + " sets yet." }),
            el("button", { type: "button", class: "cs-btn is-primary", text: "Create your first set", on: { click: function () { openCreate(null); } } }),
          ]));
        } else {
          var list = el("div", { class: "cs-list" });
          state.mySets.forEach(function (s) { list.appendChild(renderSetCard(s, false)); });
          body.appendChild(list);
        }
      } else if (state.tab === "public") {
        if (!state.publicSets.length) {
          body.appendChild(el("div", { class: "cs-empty", text: "No public community sets for " + meta.label + " yet. Create one and enable Public sharing." }));
        } else {
          var pubList = el("div", { class: "cs-list" });
          state.publicSets.forEach(function (s) { pubList.appendChild(renderSetCard(s, true)); });
          body.appendChild(pubList);
        }
      } else {
        var titleIn = el("input", {
          type: "text", class: "cs-input", maxlength: "80",
          placeholder: "e.g. Unit 11 Travel Verbs",
          value: state.draft.title,
          on: { input: function () { state.draft.title = titleIn.value; } },
        });
        var descIn = el("input", {
          type: "text", class: "cs-input", maxlength: "200",
          placeholder: "Short note for players (optional)",
          value: state.draft.description,
          on: { input: function () { state.draft.description = descIn.value; } },
        });
        var pubChk = el("input", {
          type: "checkbox", checked: state.draft.isPublic,
          on: { change: function () { state.draft.isPublic = pubChk.checked; } },
        });

        var bulkArea = el("textarea", {
          class: "cs-textarea",
          placeholder: bulkPlaceholder(state.gameType),
        });

        var rowsWrap = el("div", { class: "cs-rows" });
        var rowCountLabel = el("span", { class: "cs-label-hint", text: state.draft.rows.length + " rows" });
        function rerenderRows() {
          rowsWrap.innerHTML = "";
          rowCountLabel.textContent = state.draft.rows.length + " rows";
          state.draft.rows.forEach(function (item, idx) {
            rowsWrap.appendChild(renderEditorRow(state.gameType, item, idx, state.draft.rows, rerenderRows));
          });
        }
        rerenderRows();

        var form = el("div", { class: "cs-form" }, [
          el("div", { class: "cs-form-grid" }, [
            el("div", { class: "cs-field" }, [el("label", { class: "cs-label", text: "Set title" }), titleIn]),
            el("div", { class: "cs-field" }, [el("label", { class: "cs-label", text: "Description" }), descIn]),
          ]),
          el("div", { class: "cs-bulk-box" }, [
            el("div", { class: "cs-field-head" }, [
              el("span", { class: "cs-label", text: "Quick paste" }),
              el("span", { class: "cs-label-hint", text: "Paste multiple lines at once" }),
            ]),
            bulkArea,
            el("div", { class: "cs-actions" }, [
              el("button", {
                type: "button", class: "cs-btn", text: "Import lines",
                on: {
                  click: function () {
                    var parsed = parseBulkText(state.gameType, bulkArea.value);
                    if (!parsed.length) {
                      state.notice = "Could not find any valid lines to import. Check the example format.";
                      state.noticeKind = "err";
                      render();
                      return;
                    }
                    state.draft.rows = parsed;
                    state.notice = "Imported " + parsed.length + " " + meta.itemLabel + ".";
                    state.noticeKind = "ok";
                    render();
                  },
                },
              }),
            ]),
          ]),
          el("div", { class: "cs-field" }, [
            el("div", { class: "cs-field-head" }, [
              el("span", { class: "cs-label", text: "Items" }),
              rowCountLabel,
            ]),
            rowsWrap,
            el("div", { class: "cs-actions" }, [
              el("button", {
                type: "button", class: "cs-btn", text: "Add row",
                on: { click: function () { state.draft.rows.push(blankItem(state.gameType)); rerenderRows(); } },
              }),
            ]),
          ]),
          state.signedIn && state.cloudReady && !state.editingLocal
            ? el("label", { class: "cs-check-row" }, [
                pubChk,
                el("div", null, [
                  el("strong", { text: "Share publicly in Community library" }),
                  el("span", { text: "Private sets can still be played by anyone who joins your room." }),
                ]),
              ])
            : null,
          el("div", { class: "cs-footer-bar" }, [
            el("button", { type: "button", class: "cs-btn", text: "Cancel", on: { click: function () { state.tab = "mine"; state.editingId = null; state.notice = ""; render(); } } }),
            el("button", { type: "button", class: "cs-btn is-primary", text: state.editingId ? "Save changes" : "Save set", on: { click: handleSave } }),
          ]),
        ]);

        body.appendChild(form);
      }

      modal.appendChild(head);
      modal.appendChild(tabs);
      modal.appendChild(body);
    }

    return {
      open: function (opts) {
        state.gameType = (opts && opts.gameType) || "hangman";
        state.onSelect = opts && opts.onSelect;
        state.tab = (opts && opts.tab) || "mine";
        state.editingId = null;
        state.notice = "";
        overlay.hidden = false;
        render();
        refreshData();
      },
      close: close,
    };
  }

  var modalCtrl = null;
  function getModal() {
    if (!modalCtrl) modalCtrl = createModalController();
    return modalCtrl;
  }

  window.CustomSets = {
    GAME_META: GAME_META,
    openModal: function (opts) { getModal().open(opts); },
    closeModal: function () { if (modalCtrl) modalCtrl.close(); },
    loadFromUrl: async function (expectedGameType) {
      try {
        var params = new URLSearchParams(location.search);
        var code = (params.get("set") || "").trim().toUpperCase();
        if (!code || !/^[A-Z0-9]{6,10}$/.test(code)) return null;
        var res = await apiFetch("/api/custom-sets/by-code/" + encodeURIComponent(code));
        if (res.ok && res.data && res.data.ok && res.data.set) {
          if (!expectedGameType || res.data.set.gameType === expectedGameType) {
            return res.data.set;
          }
        }
      } catch (e) {}
      return null;
    },
    apiFetch: apiFetch,
    buildShareUrl: buildShareUrl,
    copyText: copyText,
    loadLocalSets: loadLocalSets,
    saveLocalSets: saveLocalSets,
  };
})();
