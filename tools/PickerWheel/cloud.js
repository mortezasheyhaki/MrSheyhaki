/**
 * Picker Wheel Cloud Sync — Learning Arcade (Supabase) Accounts
 * Reuses window.LAAuth (/learningarcade/auth-system/auth.js) so signed-in users
 * automatically sync their saved wheels and private photos across devices.
 *
 * One-time Supabase setup: run /SUPABASE-PICKER-WHEEL-SETUP.sql in SQL Editor.
 */
(function (global) {
  "use strict";

  var TABLE = "picker_wheels";
  var BUCKET = "picker-wheel-photos";
  var MAX_ITEMS = 40;
  var MAX_PHOTO_BYTES = 512 * 1024;

  function makeUuid() {
    if (global.crypto && typeof global.crypto.randomUUID === "function") {
      return global.crypto.randomUUID();
    }
    return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, function (c) {
      var r = (Math.random() * 16) | 0;
      var v = c === "x" ? r : (r & 0x3) | 0x8;
      return v.toString(16);
    });
  }

  function makeShortKey() {
    return Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 8);
  }

  function mapError(err) {
    var raw = (err && (err.message || err.error_description || err.msg)) || String(err || "Sync error");
    var low = raw.toLowerCase();
    if (low.indexOf("picker_wheels") !== -1 && (low.indexOf("does not exist") !== -1 || low.indexOf("schema cache") !== -1)) {
      return "Run SUPABASE-PICKER-WHEEL-SETUP.sql in Supabase SQL Editor once to enable cloud saving.";
    }
    if (low.indexOf("bucket") !== -1 || (low.indexOf("not found") !== -1 && low.indexOf("photo") !== -1)) {
      return "Storage bucket not ready — run SUPABASE-PICKER-WHEEL-SETUP.sql in Supabase SQL Editor.";
    }
    if (low.indexOf("row-level security") !== -1 || low.indexOf("policy") !== -1 || low.indexOf("permission") !== -1) {
      return "Permission denied — please sign in again or re-run SUPABASE-PICKER-WHEEL-SETUP.sql.";
    }
    if (low.indexOf("network") !== -1 || low.indexOf("unavailable") !== -1 || low.indexOf("failed to fetch") !== -1) {
      return "Network unavailable. Your device lists still work offline.";
    }
    return raw.slice(0, 160);
  }

  function getAuthClient() {
    if (!global.LAAuth) return null;
    return global.LAAuth.getClient();
  }

  async function requireSession() {
    if (!global.LAAuth) throw new Error("Account system is not loaded.");
    var ok = await global.LAAuth.waitReady(8000);
    if (!ok) throw new Error("Could not connect to Supabase right now.");
    var sb = getAuthClient();
    if (!sb) throw new Error("Could not initialize Supabase client.");
    var uid = await global.LAAuth.getUserId();
    if (!uid) throw new Error("Please sign in with your Learning Arcade account first.");
    return { sb: sb, uid: uid };
  }

  function dataUrlToBlob(dataUrl) {
    return new Promise(function (resolve, reject) {
      try {
        var parts = String(dataUrl || "").split(",");
        if (parts.length !== 2) { reject(new Error("Invalid image data")); return; }
        var mimeMatch = parts[0].match(/data:([^;]+);base64/i);
        var mime = mimeMatch ? mimeMatch[1].toLowerCase() : "image/jpeg";
        if (mime !== "image/webp" && mime !== "image/jpeg" && mime !== "image/png") {
          mime = "image/jpeg";
        }
        var bin = atob(parts[1]);
        var bytes = new Uint8Array(bin.length);
        for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        resolve({ blob: new Blob([bytes], { type: mime }), mime: mime });
      } catch (e) {
        reject(e);
      }
    });
  }

  function blobToDataUrl(blob) {
    return new Promise(function (resolve, reject) {
      var reader = new FileReader();
      reader.onerror = function () { reject(new Error("Could not read downloaded photo")); };
      reader.onload = function () { resolve(String(reader.result || "")); };
      reader.readAsDataURL(blob);
    });
  }

  function extForMime(mime) {
    if (mime === "image/webp") return "webp";
    if (mime === "image/png") return "png";
    return "jpg";
  }

  function compressDataUrlToBlob(dataUrl) {
    return dataUrlToBlob(dataUrl).then(function (parsed) {
      if (parsed.blob.size <= MAX_PHOTO_BYTES) return parsed;
      return new Promise(function (resolve, reject) {
        var img = new Image();
        img.onerror = function () { reject(new Error("Invalid image")); };
        img.onload = function () {
          var w = img.naturalWidth || img.width;
          var h = img.naturalHeight || img.height;
          var scale = Math.min(1, 320 / Math.max(w, h));
          var off = document.createElement("canvas");
          off.width = Math.max(1, Math.round(w * scale));
          off.height = Math.max(1, Math.round(h * scale));
          off.getContext("2d").drawImage(img, 0, 0, off.width, off.height);
          var outUrl = off.toDataURL("image/webp", 0.78);
          if (!outUrl || outUrl.indexOf("data:image/webp") !== 0) {
            outUrl = off.toDataURL("image/jpeg", 0.78);
          }
          dataUrlToBlob(outUrl).then(resolve, reject);
        };
        img.src = dataUrl;
      });
    });
  }

  async function init() {
    if (!global.LAAuth) return null;
    var ok = await global.LAAuth.waitReady(8000);
    if (!ok) return null;
    try {
      var player = await global.LAAuth.verify();
      return player || null;
    } catch (e) {
      return global.LAAuth.getSession() || null;
    }
  }

  async function login(username, password) {
    if (!global.LAAuth) return { ok: false, error: "Account system is still loading." };
    var ok = await global.LAAuth.waitReady(8000);
    if (!ok) return { ok: false, error: "Could not connect to Supabase right now." };
    return global.LAAuth.login(username, password);
  }

  async function logout() {
    if (!global.LAAuth) return { ok: true };
    return global.LAAuth.logoutAsync();
  }

  function currentPlayer() {
    return global.LAAuth && global.LAAuth.getSession ? global.LAAuth.getSession() : null;
  }

  async function listWheels() {
    var ctx = await requireSession();
    var res = await ctx.sb
      .from(TABLE)
      .select("id, name, items, updated_at")
      .eq("owner_id", ctx.uid)
      .order("updated_at", { ascending: false })
      .limit(50);

    if (res.error) throw new Error(mapError(res.error));
    return (res.data || []).map(function (row) {
      return {
        id: row.id,
        name: String(row.name || "Untitled"),
        items: Array.isArray(row.items) ? row.items : [],
        itemCount: Array.isArray(row.items) ? row.items.length : 0,
        savedAt: row.updated_at ? Date.parse(row.updated_at) || 0 : 0
      };
    });
  }

  async function saveWheel(opts) {
    var ctx = await requireSession();
    var wheelId = opts && opts.id ? String(opts.id) : makeUuid();
    var name = String((opts && opts.name) || "").trim().slice(0, 60);
    if (!name) throw new Error("Give the list a name first.");
    var rawItems = Array.isArray(opts && opts.items) ? opts.items.slice(0, MAX_ITEMS) : [];
    if (!rawItems.length) throw new Error("Add some items before saving.");

    var oldPaths = [];
    if (Array.isArray(opts && opts.previousItems)) {
      opts.previousItems.forEach(function (it) {
        if (it && typeof it.photoPath === "string" && it.photoPath) oldPaths.push(it.photoPath);
      });
    }

    var storage = ctx.sb.storage.from(BUCKET);
    var savedItems = [];
    var keptPaths = {};
    var droppedPhotos = 0;

    for (var i = 0; i < rawItems.length; i++) {
      var it = rawItems[i];
      var text = String((it && it.text) || "").trim().slice(0, 300);
      if (!text) continue;

      var entry = { text: text, used: !!(it && it.used), photoPath: null };

      if (it && it.photoData) {
        try {
          var compressed = await compressDataUrlToBlob(it.photoData);
          if (compressed.blob.size > MAX_PHOTO_BYTES) {
            droppedPhotos++;
          } else {
            var ext = extForMime(compressed.mime);
            var targetPath = ctx.uid + "/" + wheelId + "/" + makeShortKey() + "." + ext;
            var upRes = await storage.upload(targetPath, compressed.blob, {
              upsert: true,
              contentType: compressed.mime,
              cacheControl: "3600"
            });
            if (upRes.error) {
              throw new Error(mapError(upRes.error));
            }
            entry.photoPath = targetPath;
            keptPaths[targetPath] = true;
          }
        } catch (eUp) {
          var msg = mapError(eUp);
          if (msg.indexOf("SUPABASE-PICKER-WHEEL-SETUP.sql") !== -1 || msg.indexOf("Permission denied") !== -1) {
            throw new Error(msg);
          }
          droppedPhotos++;
        }
      } else if (it && it.photoPath) {
        entry.photoPath = String(it.photoPath);
        keptPaths[entry.photoPath] = true;
      }

      savedItems.push(entry);
    }

    if (!savedItems.length) throw new Error("Add some items before saving.");

    var upsertRes = await ctx.sb
      .from(TABLE)
      .upsert(
        {
          id: wheelId,
          owner_id: ctx.uid,
          name: name,
          items: savedItems
        },
        { onConflict: "id" }
      )
      .select("id, name, items, updated_at")
      .single();

    if (upsertRes.error) throw new Error(mapError(upsertRes.error));

    // Clean up replaced/removed photo objects (best-effort)
    var stale = oldPaths.filter(function (p) { return !keptPaths[p]; });
    if (stale.length) {
      storage.remove(stale).catch(function () {});
    }

    var row = upsertRes.data || {};
    return {
      id: row.id || wheelId,
      name: String(row.name || name),
      items: Array.isArray(row.items) ? row.items : savedItems,
      itemCount: savedItems.length,
      savedAt: row.updated_at ? Date.parse(row.updated_at) || Date.now() : Date.now(),
      droppedPhotos: droppedPhotos
    };
  }

  async function loadWheelItemsWithPhotos(wheel) {
    var ctx = await requireSession();
    var rows = Array.isArray(wheel && wheel.items) ? wheel.items.slice(0, MAX_ITEMS) : [];
    var storage = ctx.sb.storage.from(BUCKET);

    var loaded = await Promise.all(
      rows.map(async function (entry) {
        var text = String((entry && entry.text) || "").trim();
        if (!text) return null;
        var out = {
          text: text,
          used: !!(entry && entry.used),
          photoPath: (entry && typeof entry.photoPath === "string" && entry.photoPath) ? entry.photoPath : null,
          photoData: null
        };
        if (out.photoPath) {
          try {
            var dl = await storage.download(out.photoPath);
            if (!dl.error && dl.data) {
              out.photoData = await blobToDataUrl(dl.data);
            }
          } catch (eDl) {}
        }
        return out;
      })
    );

    return loaded.filter(Boolean);
  }

  async function deleteWheel(wheel) {
    var ctx = await requireSession();
    var wheelId = String((wheel && wheel.id) || "");
    if (!wheelId) return;

    var paths = [];
    if (Array.isArray(wheel && wheel.items)) {
      wheel.items.forEach(function (it) {
        if (it && typeof it.photoPath === "string" && it.photoPath) paths.push(it.photoPath);
      });
    }

    var delRes = await ctx.sb
      .from(TABLE)
      .delete()
      .eq("id", wheelId)
      .eq("owner_id", ctx.uid);

    if (delRes.error) throw new Error(mapError(delRes.error));

    if (paths.length) {
      ctx.sb.storage.from(BUCKET).remove(paths).catch(function () {});
    }
  }

  global.PickerWheelCloud = {
    init: init,
    login: login,
    logout: logout,
    currentPlayer: currentPlayer,
    listWheels: listWheels,
    saveWheel: saveWheel,
    loadWheelItemsWithPhotos: loadWheelItemsWithPhotos,
    deleteWheel: deleteWheel,
    mapError: mapError
  };
})(window);
