import express from "express";

const WAY_SHE_GOES_LYRICS = [
  "Yeah, yeah...\nI see her every day...\nAnd I think she doesn't know...",
  "She gets up when the morning light comes in,\nShe brushes her teeth and wears a little grin.\nShe gets dressed, then she brushes her hair,\nShe goes to school like she doesn't even care.",
  "She always looks cool, she's got her own style,\nShe sometimes laughs, and it makes me smile.\nShe studies hard, but she knows how to play,\nAnd I think about her all through the day!",
  "She goes, she knows, she steals the show,\nShe's got that special kind of glow.\nShe plays it cool, but I can see,\nMaybe she's thinking about me!",
  "He goes, she goes, everybody knows!\nHe shines, she shines, and the feeling grows!\nHe plays, she plays, they steal the show,\nOne little smile and the hearts say GO!",
  "Oh-oh-oh! It's a feeling we can't hide!\nOh-oh-oh! Got that sunshine inside!\nHe goes, she goes, wherever life flows,\nMaybe it's love... who knows? Who knows?",
  "He gets up late, he's always in a rush,\nHe brushes his teeth, then he starts to blush.\nHe gets dressed, then he goes to school,\nHe thinks he's quiet, but he acts so cool!",
  "He exercises, he likes to play,\nHe hangs out with his friends all day.\nHe comes home, relaxes for a while,\nAnd somehow he always makes me smile!",
  "He goes, he knows, he steals the show,\nHe's got that special kind of glow.\nHe plays it cool, but I can see,\nMaybe he's thinking about me!",
  "He goes, she goes, everybody knows!\nHe shines, she shines, and the feeling grows!\nHe plays, she plays, they steal the show,\nOne little smile and the hearts say GO!",
  "Oh-oh-oh! It's a feeling we can't hide!\nOh-oh-oh! Got that sunshine inside!\nHe goes, she goes, wherever life flows,\nMaybe it's love... who knows? Who knows?",
  "She takes a shower, then she gets undressed...\nHe takes a bath, but he thinks he's the best!",
  "She brushes her hair before she goes to bed...\nHe's got a million little thoughts in his head!",
  "She sometimes calls me late at night...\nHe always makes me feel alright!",
  "Maybe tomorrow, maybe tonight,\nWe'll finally get the timing right!",
  "Does she like me?\nDoes he like me?",
  "Is she thinking?\nIs he dreaming?",
  "One, two, three, let's make it clear!\nThe one I want is standing here!",
  "He goes, she goes, everybody knows!\nHe shines, she shines, and the feeling grows!\nHe plays, she plays, they steal the show,\nOne little smile and the hearts say GO!",
  "Oh-oh-oh! It's a feeling we can't hide!\nOh-oh-oh! Got that sunshine inside!\nHe goes, she goes, wherever life flows,\nMaybe it's love... who knows? Who knows?",
  "She likes me?\nHe likes me?\nI think she knows!\nI think he knows!\nHe goes, she goes...\nAnd everybody knows!\nOh-oh-oh!",
].join("\n\n");

const DEFAULT_SONGS = [
  { grammar: "Simple Past", title: "Simple Past · Version 1", url: "https://cdn.imgurl.ir/uploads/u14256_.mp3", cover_url: null, lyrics: null, sort_order: 10 },
  { grammar: "Simple Past", title: "Simple Past · Version 2", url: "https://cdn.imgurl.ir/uploads/x82844_.mp3", cover_url: null, lyrics: null, sort_order: 20 },
  { grammar: "Present Simple", title: "Present Simple · Love, Like, Hate", url: "https://cdn.imgurl.ir/uploads/n63894_.mp3", cover_url: null, lyrics: null, sort_order: 30 },
  { grammar: "Present Simple", title: "The Way She Goes, The Way He Knows · Version 1", url: "https://cdn.imgurl.ir/uploads/s824794_.mp3", cover_url: null, lyrics: WAY_SHE_GOES_LYRICS, sort_order: 40 },
  { grammar: "Present Simple", title: "The Way She Goes, The Way He Knows · Version 2", url: "https://cdn.imgurl.ir/uploads/v67040_.mp3", cover_url: null, lyrics: WAY_SHE_GOES_LYRICS, sort_order: 50 },
  { grammar: "Adjectives", title: "Big or Small · Version 1", url: "https://cdn.imgurl.ir/uploads/u188041_.mp3", cover_url: null, lyrics: null, sort_order: 60 },
  { grammar: "Adjectives", title: "Big or Small · Version 2", url: "https://cdn.imgurl.ir/uploads/t30249_.mp3", cover_url: null, lyrics: null, sort_order: 70 },
  { grammar: "Present Continuous", title: "We're on Our Way · Version 1", url: "https://cdn.imgurl.ir/uploads/j017445_.mp3", cover_url: null, lyrics: null, sort_order: 80 },
  { grammar: "Present Continuous", title: "We're on Our Way · Version 2", url: "https://cdn.imgurl.ir/uploads/h496200_.mp3", cover_url: null, lyrics: null, sort_order: 90 },
  { grammar: "Possessives", title: "Whose Is It? · Version 1", url: "https://cdn.imgurl.ir/uploads/d866739_.mp3", cover_url: null, lyrics: null, sort_order: 100 },
  { grammar: "Possessives", title: "Whose Is It? · Version 2", url: "https://cdn.imgurl.ir/uploads/b53799_.mp3", cover_url: null, lyrics: null, sort_order: 110 },
  { grammar: "Present Continuous", title: "What Are We Doing Tonight? · Version 1", url: "https://cdn.imgurl.ir/uploads/e752103_.mp3", cover_url: null, lyrics: null, sort_order: 120 },
  { grammar: "Present Continuous", title: "What Are We Doing Tonight? · Version 2", url: "https://cdn.imgurl.ir/uploads/g910741_.mp3", cover_url: null, lyrics: null, sort_order: 130 },
];

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function isMissingTableError(err) {
  const code = String(err?.code || "");
  const msg = String(err?.message || "").toLowerCase();
  return code === "42P01" || code === "PGRST205" || msg.includes("jukebox_songs") && (msg.includes("does not exist") || msg.includes("could not find the table"));
}

function isMissingUnlistedColumnError(err) {
  const code = String(err?.code || "");
  const msg = String(err?.message || "").toLowerCase();
  return (code === "42703" || code === "PGRST204" || code === "PGRST200") && msg.includes("is_unlisted");
}

function validateHttpUrl(raw, label, required) {
  const s = String(raw ?? "").trim();
  if (!s) {
    return required ? { ok: false, error: `${label} is required.` } : { ok: true, value: null };
  }
  if (s.length > 1000) {
    return { ok: false, error: `${label} is too long.` };
  }
  try {
    const u = new URL(s);
    if (u.protocol !== "https:" && u.protocol !== "http:") {
      return { ok: false, error: `${label} must start with https:// or http://.` };
    }
    return { ok: true, value: u.href };
  } catch {
    return { ok: false, error: `Please enter a valid ${label.toLowerCase()} starting with https:// or http://.` };
  }
}

function sanitizeSongPayload(body) {
  const title = String(body?.title ?? "").trim().slice(0, 140);
  if (!title) return { ok: false, error: "Song title is required." };

  const grammar = String(body?.grammar ?? "").trim().slice(0, 60);
  if (!grammar) return { ok: false, error: "Grammar topic is required." };

  const urlCheck = validateHttpUrl(body?.url, "Audio URL", true);
  if (!urlCheck.ok) return urlCheck;

  const coverCheck = validateHttpUrl(body?.coverUrl ?? body?.cover_url, "Cover image URL", false);
  if (!coverCheck.ok) return coverCheck;

  const rawLyrics = String(body?.lyrics ?? "").replace(/\r\n/g, "\n").trim();
  if (rawLyrics.length > 20000) {
    return { ok: false, error: "Lyrics must be under 20,000 characters." };
  }

  const rawOrder = body?.sortOrder ?? body?.sort_order;
  const sortOrder = Number.isFinite(Number(rawOrder)) ? Math.max(-9999, Math.min(99999, Math.round(Number(rawOrder)))) : 0;
  const isUnlisted = Boolean(body?.isUnlisted ?? body?.is_unlisted);

  return {
    ok: true,
    row: {
      title,
      grammar,
      url: urlCheck.value,
      cover_url: coverCheck.value,
      lyrics: rawLyrics || null,
      sort_order: sortOrder,
      is_unlisted: isUnlisted,
    },
  };
}

function serializeSong(r) {
  return {
    id: r.id,
    title: r.title || "",
    grammar: r.grammar || "General",
    url: r.url || "",
    coverUrl: r.cover_url || "",
    lyrics: r.lyrics || "",
    sortOrder: Number(r.sort_order) || 0,
    isUnlisted: Boolean(r.is_unlisted),
    createdAt: r.created_at || null,
    updatedAt: r.updated_at || null,
  };
}

export function createJukeboxRouter({ getSupabase, getSupabaseAdmin, requireAdmin }) {
  const router = express.Router();

  const COLS_WITH_UNLISTED = "id,title,grammar,url,cover_url,lyrics,sort_order,is_unlisted,created_at,updated_at";
  const COLS_LEGACY = "id,title,grammar,url,cover_url,lyrics,sort_order,created_at,updated_at";

  async function fetchSongs(client, { publicOnly = false } = {}) {
    let q = client
      .from("jukebox_songs")
      .select(COLS_WITH_UNLISTED)
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: true });
    if (publicOnly) q = q.eq("is_unlisted", false);
    const res = await q;
    if (res.error && isMissingUnlistedColumnError(res.error)) {
      const legacy = await client
        .from("jukebox_songs")
        .select(COLS_LEGACY)
        .order("sort_order", { ascending: true })
        .order("created_at", { ascending: true });
      return { data: legacy.data || [], error: legacy.error, needsUnlistedColumn: true };
    }
    return { data: res.data || [], error: res.error, needsUnlistedColumn: false };
  }

  async function fetchSongById(client, id) {
    const res = await client
      .from("jukebox_songs")
      .select(COLS_WITH_UNLISTED)
      .eq("id", id)
      .maybeSingle();
    if (res.error && isMissingUnlistedColumnError(res.error)) {
      const legacy = await client
        .from("jukebox_songs")
        .select(COLS_LEGACY)
        .eq("id", id)
        .maybeSingle();
      return { data: legacy.data || null, error: legacy.error };
    }
    return { data: res.data || null, error: res.error };
  }

  // Public read for /tools/Jukebox/ (excludes unlisted share-only songs)
  router.get("/api/jukebox/songs", async (_req, res) => {
    const client = getSupabaseAdmin?.() || getSupabase?.();
    if (!client) {
      return res.json({ ok: true, songs: [], needsConfig: true });
    }
    try {
      const { data, error } = await fetchSongs(client, { publicOnly: true });
      if (error) {
        if (isMissingTableError(error)) {
          return res.json({ ok: true, songs: [], needsSetup: true });
        }
        console.error("[jukebox/list] error:", error.message);
        return res.status(500).json({ ok: false, error: "Could not load jukebox songs." });
      }
      return res.json({ ok: true, songs: data.map(serializeSong) });
    } catch (err) {
      console.error("[jukebox/list] error:", err?.message || err);
      return res.status(500).json({ ok: false, error: "Could not load jukebox songs." });
    }
  });

  // Public single-song read for /tools/Jukebox/?song=<uuid> (includes unlisted share-only songs)
  router.get("/api/jukebox/songs/:id", async (req, res) => {
    const id = String(req.params.id || "").trim();
    if (!UUID_RE.test(id)) return res.status(400).json({ ok: false, error: "Invalid song link." });

    const client = getSupabaseAdmin?.() || getSupabase?.();
    if (!client) {
      return res.status(503).json({ ok: false, error: "Song lookup is not configured." });
    }
    try {
      const { data, error } = await fetchSongById(client, id);
      if (error) {
        if (isMissingTableError(error)) {
          return res.status(404).json({ ok: false, error: "Song not found.", needsSetup: true });
        }
        console.error("[jukebox/single] error:", error.message);
        return res.status(500).json({ ok: false, error: "Could not load this song." });
      }
      if (!data) return res.status(404).json({ ok: false, error: "Song not found." });
      return res.json({ ok: true, song: serializeSong(data) });
    } catch (err) {
      console.error("[jukebox/single] error:", err?.message || err);
      return res.status(500).json({ ok: false, error: "Could not load this song." });
    }
  });

  // Admin read (includes both public and unlisted share-only songs)
  router.get("/api/admin/jukebox/songs", requireAdmin, async (_req, res) => {
    const adminDb = getSupabaseAdmin?.();
    if (!adminDb) {
      return res.status(503).json({
        ok: false,
        needsConfig: true,
        error: "SUPABASE_SERVICE_ROLE_KEY is required in server secrets to manage Jukebox songs.",
      });
    }
    try {
      const { data, error, needsUnlistedColumn } = await fetchSongs(adminDb, { publicOnly: false });
      if (error) {
        if (isMissingTableError(error)) {
          return res.json({ ok: true, songs: [], needsSetup: true });
        }
        console.error("[admin/jukebox/list] error:", error.message);
        return res.status(500).json({ ok: false, error: error.message || "Could not load songs." });
      }
      return res.json({ ok: true, songs: data.map(serializeSong), needsSetup: false, needsUnlistedColumn });
    } catch (err) {
      console.error("[admin/jukebox/list] error:", err?.message || err);
      return res.status(500).json({ ok: false, error: "Could not load songs." });
    }
  });

  // Admin create
  router.post("/api/admin/jukebox/songs", requireAdmin, async (req, res) => {
    const adminDb = getSupabaseAdmin?.();
    if (!adminDb) {
      return res.status(503).json({
        ok: false,
        error: "SUPABASE_SERVICE_ROLE_KEY is required in server secrets to add Jukebox songs.",
      });
    }
    const clean = sanitizeSongPayload(req.body);
    if (!clean.ok) return res.status(400).json({ ok: false, error: clean.error });

    try {
      let result = await adminDb
        .from("jukebox_songs")
        .insert(clean.row)
        .select(COLS_WITH_UNLISTED)
        .single();
      if (result.error && isMissingUnlistedColumnError(result.error)) {
        if (clean.row.is_unlisted) {
          return res.status(400).json({
            ok: false,
            needsUnlistedColumn: true,
            error: "Run the updated SUPABASE-JUKEBOX-SETUP.sql once in Supabase SQL Editor to enable private link-only songs.",
          });
        }
        const legacyRow = { ...clean.row };
        delete legacyRow.is_unlisted;
        result = await adminDb
          .from("jukebox_songs")
          .insert(legacyRow)
          .select(COLS_LEGACY)
          .single();
      }
      const { data, error } = result;
      if (error) {
        if (isMissingTableError(error)) {
          return res.status(503).json({
            ok: false,
            needsSetup: true,
            error: "Run SUPABASE-JUKEBOX-SETUP.sql in Supabase SQL Editor first.",
          });
        }
        console.error("[admin/jukebox/create] error:", error.message);
        return res.status(500).json({ ok: false, error: error.message || "Could not add song." });
      }
      return res.status(201).json({ ok: true, song: serializeSong(data) });
    } catch (err) {
      console.error("[admin/jukebox/create] error:", err?.message || err);
      return res.status(500).json({ ok: false, error: "Could not add song." });
    }
  });

  // Admin update
  router.put("/api/admin/jukebox/songs/:id", requireAdmin, async (req, res) => {
    const adminDb = getSupabaseAdmin?.();
    if (!adminDb) {
      return res.status(503).json({
        ok: false,
        error: "SUPABASE_SERVICE_ROLE_KEY is required in server secrets to update Jukebox songs.",
      });
    }
    const id = String(req.params.id || "").trim();
    if (!UUID_RE.test(id)) return res.status(400).json({ ok: false, error: "Invalid song ID." });

    const clean = sanitizeSongPayload(req.body);
    if (!clean.ok) return res.status(400).json({ ok: false, error: clean.error });

    try {
      let result = await adminDb
        .from("jukebox_songs")
        .update(clean.row)
        .eq("id", id)
        .select(COLS_WITH_UNLISTED)
        .maybeSingle();
      if (result.error && isMissingUnlistedColumnError(result.error)) {
        if (clean.row.is_unlisted) {
          return res.status(400).json({
            ok: false,
            needsUnlistedColumn: true,
            error: "Run the updated SUPABASE-JUKEBOX-SETUP.sql once in Supabase SQL Editor to enable private link-only songs.",
          });
        }
        const legacyRow = { ...clean.row };
        delete legacyRow.is_unlisted;
        result = await adminDb
          .from("jukebox_songs")
          .update(legacyRow)
          .eq("id", id)
          .select(COLS_LEGACY)
          .maybeSingle();
      }
      const { data, error } = result;
      if (error) {
        console.error("[admin/jukebox/update] error:", error.message);
        return res.status(500).json({ ok: false, error: error.message || "Could not update song." });
      }
      if (!data) return res.status(404).json({ ok: false, error: "Song not found." });
      return res.json({ ok: true, song: serializeSong(data) });
    } catch (err) {
      console.error("[admin/jukebox/update] error:", err?.message || err);
      return res.status(500).json({ ok: false, error: "Could not update song." });
    }
  });

  // Admin delete
  router.delete("/api/admin/jukebox/songs/:id", requireAdmin, async (req, res) => {
    const adminDb = getSupabaseAdmin?.();
    if (!adminDb) {
      return res.status(503).json({
        ok: false,
        error: "SUPABASE_SERVICE_ROLE_KEY is required in server secrets to delete Jukebox songs.",
      });
    }
    const id = String(req.params.id || "").trim();
    if (!UUID_RE.test(id)) return res.status(400).json({ ok: false, error: "Invalid song ID." });

    try {
      const { error } = await adminDb.from("jukebox_songs").delete().eq("id", id);
      if (error) {
        console.error("[admin/jukebox/delete] error:", error.message);
        return res.status(500).json({ ok: false, error: error.message || "Could not delete song." });
      }
      return res.json({ ok: true, id });
    } catch (err) {
      console.error("[admin/jukebox/delete] error:", err?.message || err);
      return res.status(500).json({ ok: false, error: "Could not delete song." });
    }
  });

  // Admin seed starter 5 songs
  router.post("/api/admin/jukebox/seed", requireAdmin, async (_req, res) => {
    const adminDb = getSupabaseAdmin?.();
    if (!adminDb) {
      return res.status(503).json({
        ok: false,
        error: "SUPABASE_SERVICE_ROLE_KEY is required in server secrets.",
      });
    }
    try {
      const existingRes = await fetchSongs(adminDb);
      if (existingRes.error) {
        if (isMissingTableError(existingRes.error)) {
          return res.status(503).json({
            ok: false,
            needsSetup: true,
            error: "Run SUPABASE-JUKEBOX-SETUP.sql in Supabase SQL Editor first.",
          });
        }
        return res.status(500).json({ ok: false, error: existingRes.error.message });
      }
      const existingUrls = new Set(existingRes.data.map((r) => String(r.url || "").trim()));
      const toInsert = DEFAULT_SONGS.filter((s) => !existingUrls.has(s.url));
      if (toInsert.length) {
        const { error: insErr } = await adminDb.from("jukebox_songs").insert(toInsert);
        if (insErr) return res.status(500).json({ ok: false, error: insErr.message });
      }
      const finalRes = await fetchSongs(adminDb);
      return res.json({
        ok: true,
        added: toInsert.length,
        songs: (finalRes.data || []).map(serializeSong),
      });
    } catch (err) {
      console.error("[admin/jukebox/seed] error:", err?.message || err);
      return res.status(500).json({ ok: false, error: "Could not import starter songs." });
    }
  });

  return router;
}
