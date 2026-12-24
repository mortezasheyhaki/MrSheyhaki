/**
 * MrSheyhaki ExamLab — Supabase Data API Routes (server-only via service_role)
 * Every route is protected by requireAdmin (Teacher Admin Bearer session).
 * Tables have RLS enabled with zero anon/authenticated policies (see examlab.sql).
 */
import crypto from "crypto";
import express from "express";

const ID_RE = /^[a-zA-Z0-9_-]{1,128}$/;
const EXAM_STATUSES = new Set(["draft", "active", "archived"]);
const Q_TYPES = new Set(["mcq", "true_false", "fill_blank", "short_answer", "open_ended", "writing"]);
const SUB_STATUSES = new Set(["unassigned", "extracted", "suggested", "approved"]);
const CONFIDENCES = new Set(["high", "medium", "low", "manual"]);
const GRADING_SOURCES = new Set(["pending", "deterministic", "ai_open", "ai_writing", "teacher"]);
const EVENT_ACTIONS = new Set(["exam_created", "extracted", "graded", "override", "approved", "unlocked", "answer_keys_saved"]);

function makeId(prefix = "id") {
  return `${prefix}_${crypto.randomBytes(8).toString("hex")}`;
}

function validId(raw) {
  const s = String(raw || "").trim();
  return ID_RE.test(s) ? s : "";
}

function optFk(raw) {
  const s = String(raw || "").trim();
  if (!s) return null;
  return ID_RE.test(s) ? s : null;
}

function clamp(n, min, max) {
  const v = Number(n);
  if (!Number.isFinite(v)) return min;
  return Math.max(min, Math.min(max, v));
}

function str(val, maxLen) {
  return String(val ?? "").trim().slice(0, maxLen);
}

function isMissingTable(err) {
  const code = String(err?.code || "");
  const msg = String(err?.message || "").toLowerCase();
  return (
    code === "42P01" ||
    code === "PGRST205" ||
    msg.includes("does not exist") ||
    msg.includes("schema cache")
  );
}

function isInvalidApiKey(err) {
  const code = String(err?.code || "");
  const msg = String(err?.message || "");
  return (
    code === "PGRST301" ||
    code === "401" ||
    /invalid api key|invalid jwt|jwt expired|no api key/i.test(msg)
  );
}

function handleDbError(res, err, fallback) {
  if (isMissingTable(err)) {
    return res.status(503).json({
      ok: false,
      code: "MISSING_TABLES",
      error: "ExamLab tables are not created yet. Run examlab.sql in your Supabase SQL Editor.",
    });
  }
  if (isInvalidApiKey(err)) {
    return res.status(503).json({
      ok: false,
      code: "INVALID_API_KEY",
      error: "Supabase rejected SUPABASE_SERVICE_ROLE_KEY (Invalid API key). Check SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in Secrets.",
    });
  }
  console.error("[examlab/db]", err?.code || "", err?.message || err);
  return res.status(500).json({ ok: false, error: fallback || "Database request failed." });
}

function needDb(getSupabaseAdmin, res) {
  const db = getSupabaseAdmin?.();
  if (!db) {
    res.status(503).json({
      ok: false,
      code: "NO_SUPABASE_KEY",
      error: "Supabase is not connected yet. Add SUPABASE_SERVICE_ROLE_KEY in Settings > Secrets and run examlab.sql in Supabase.",
    });
    return null;
  }
  return db;
}

// ── Row Mappers (snake_case DB -> camelCase API) ─────────────────────────────
const mapClass = (r) => ({
  id: r.id,
  ownerId: r.owner_id || "admin",
  name: r.name,
  level: r.level || "",
  schedule: r.schedule || "",
  createdAt: r.created_at,
  updatedAt: r.updated_at,
});

const mapStudent = (r) => ({
  id: r.id,
  ownerId: r.owner_id || "admin",
  name: r.name,
  studentCode: r.student_code || "",
  classId: r.class_id || "",
  email: r.email || "",
  notes: r.notes || "",
  createdAt: r.created_at,
  updatedAt: r.updated_at,
});

const mapExam = (r) => ({
  id: r.id,
  ownerId: r.owner_id || "admin",
  title: r.title,
  subject: r.subject || "",
  level: r.level || "",
  classId: r.class_id || "",
  instructions: r.instructions || "",
  status: r.status || "draft",
  totalPoints: Number(r.total_points || 0),
  questionCount: Number(r.question_count || 0),
  createdAt: r.created_at,
  updatedAt: r.updated_at,
});

const mapQuestion = (r) => ({
  id: r.id,
  examId: r.exam_id,
  order: Number(r.sort_order || 0),
  section: r.section || "General",
  type: r.type,
  prompt: r.prompt,
  maxPoints: Number(r.max_points || 1),
  answerKey: r.answer_key && typeof r.answer_key === "object" ? r.answer_key : {},
  rubric: Array.isArray(r.rubric) ? r.rubric : [],
  createdAt: r.created_at,
  updatedAt: r.updated_at,
});

const mapSubmission = (r) => ({
  id: r.id,
  examId: r.exam_id,
  studentId: r.student_id || "",
  studentName: r.student_name || "",
  detectedStudentName: r.detected_student_name || "",
  status: r.status || "unassigned",
  pageCount: Number(r.page_count || 0),
  totalSuggested: Number(r.total_suggested || 0),
  totalFinal: Number(r.total_final || 0),
  maxPoints: Number(r.max_points || 0),
  lowConfidenceCount: Number(r.low_confidence_count || 0),
  teacherNote: r.teacher_note || "",
  extractionNotes: r.extraction_notes || "",
  approvedAt: r.approved_at || null,
  createdAt: r.created_at,
  updatedAt: r.updated_at,
});

const mapResult = (r) => ({
  id: r.question_id,
  examId: r.exam_id,
  submissionId: r.submission_id,
  questionId: r.question_id,
  extractedText: r.extracted_text || "",
  confidence: r.confidence || "manual",
  flagReason: r.flag_reason || "",
  suggestedScore: Number(r.suggested_score || 0),
  finalScore: Number(r.final_score || 0),
  maxPoints: Number(r.max_points || 1),
  gradingSource: r.grading_source || "pending",
  feedback: r.feedback || "",
  teacherComment: r.teacher_comment || "",
  criterionScores: Array.isArray(r.criterion_scores) ? r.criterion_scores : [],
  keySnapshot: r.key_snapshot && typeof r.key_snapshot === "object" ? r.key_snapshot : {},
  approved: Boolean(r.approved),
  updatedAt: r.updated_at,
});

const mapEvent = (r) => ({
  id: r.id,
  ownerId: r.owner_id || "admin",
  examId: r.exam_id || "",
  submissionId: r.submission_id || "",
  action: r.action,
  summary: r.summary,
  createdAt: r.created_at,
});

function sanitizeRubric(raw) {
  if (!Array.isArray(raw)) return [];
  return raw
    .slice(0, 20)
    .map((r) => ({
      name: str(r?.name, 80),
      maxPoints: clamp(r?.maxPoints ?? 1, 0.5, 100),
      descriptor: str(r?.descriptor, 500),
    }))
    .filter((r) => r.name);
}

async function appendEvent(db, { ownerId = "admin", examId = "", submissionId = "", action, summary }) {
  if (!EVENT_ACTIONS.has(action)) return;
  const cleanSummary = str(summary, 400);
  if (!cleanSummary) return;
  await db.from("examlab_events").insert({
    id: makeId("evt"),
    owner_id: ownerId || "admin",
    exam_id: optFk(examId),
    submission_id: optFk(submissionId),
    action,
    summary: cleanSummary,
  });
}

function getUser(req) {
  return req.examlabUser || { id: "admin", role: "owner", name: "Teacher Admin" };
}

function isOwner(user) {
  return user?.role === "owner";
}

async function assertRowAccess(db, table, id, user, res, label = "Record") {
  const { data, error } = await db
    .from(table)
    .select("id, owner_id")
    .eq("id", id)
    .maybeSingle();
  if (error) {
    handleDbError(res, error, `Could not check ${label.toLowerCase()}.`);
    return false;
  }
  if (!data) {
    res.status(404).json({ ok: false, error: `${label} not found.` });
    return false;
  }
  if (!isOwner(user) && data.owner_id !== user.id) {
    res.status(403).json({ ok: false, error: "Forbidden." });
    return false;
  }
  return true;
}

export function createExamLabDbRouter({ getSupabaseAdmin, requireAdmin, requireExamLabUser }) {
  const router = express.Router();
  const base = "/api/examlab";
  const auth = requireExamLabUser || requireAdmin;

  // ── Events ─────────────────────────────────────────────────────────────────
  router.get(`${base}/events`, auth, async (req, res) => {
    const db = needDb(getSupabaseAdmin, res);
    if (!db) return;
    const user = getUser(req);
    const max = Math.round(clamp(req.query.limit ?? 25, 1, 100));
    try {
      let query = db
        .from("examlab_events")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(max);
      if (!isOwner(user)) query = query.eq("owner_id", user.id);
      const { data, error } = await query;
      if (error) return handleDbError(res, error, "Could not load activity log.");
      return res.json({ ok: true, items: (data || []).map(mapEvent) });
    } catch (err) {
      return handleDbError(res, err, "Could not load activity log.");
    }
  });

  router.post(`${base}/events`, auth, async (req, res) => {
    const db = needDb(getSupabaseAdmin, res);
    if (!db) return;
    const user = getUser(req);
    const action = String(req.body?.action || "");
    const summary = str(req.body?.summary, 400);
    if (!EVENT_ACTIONS.has(action) || !summary) {
      return res.status(400).json({ ok: false, error: "Invalid event payload." });
    }
    try {
      await appendEvent(db, {
        ownerId: user.id,
        examId: req.body?.examId,
        submissionId: req.body?.submissionId,
        action,
        summary,
      });
      return res.json({ ok: true });
    } catch (err) {
      return handleDbError(res, err, "Could not log event.");
    }
  });

  // ── Classes ────────────────────────────────────────────────────────────────
  router.get(`${base}/classes`, auth, async (req, res) => {
    const db = needDb(getSupabaseAdmin, res);
    if (!db) return;
    const user = getUser(req);
    try {
      let query = db
        .from("examlab_classes")
        .select("*")
        .order("name", { ascending: true })
        .limit(200);
      if (!isOwner(user)) query = query.eq("owner_id", user.id);
      const { data, error } = await query;
      if (error) return handleDbError(res, error, "Could not load classes.");
      return res.json({ ok: true, items: (data || []).map(mapClass) });
    } catch (err) {
      return handleDbError(res, err, "Could not load classes.");
    }
  });

  router.post(`${base}/classes`, auth, async (req, res) => {
    const db = needDb(getSupabaseAdmin, res);
    if (!db) return;
    const user = getUser(req);
    const name = str(req.body?.name, 120);
    if (!name) return res.status(400).json({ ok: false, error: "Class name is required." });
    const incomingId = validId(req.body?.id);
    const id = incomingId || makeId("cls");
    const row = {
      name,
      level: str(req.body?.level, 60),
      schedule: str(req.body?.schedule, 120),
      updated_at: new Date().toISOString(),
    };
    try {
      if (incomingId) {
        const ok = await assertRowAccess(db, "examlab_classes", id, user, res, "Class");
        if (!ok) return;
        const { error } = await db.from("examlab_classes").update(row).eq("id", id);
        if (error) return handleDbError(res, error, "Could not save class.");
      } else {
        const { error } = await db.from("examlab_classes").insert({ id, owner_id: user.id, ...row });
        if (error) return handleDbError(res, error, "Could not save class.");
      }
      return res.json({ ok: true, id });
    } catch (err) {
      return handleDbError(res, err, "Could not save class.");
    }
  });

  router.delete(`${base}/classes/:id`, auth, async (req, res) => {
    const db = needDb(getSupabaseAdmin, res);
    if (!db) return;
    const user = getUser(req);
    const id = validId(req.params.id);
    if (!id) return res.status(400).json({ ok: false, error: "Invalid class id." });
    try {
      const ok = await assertRowAccess(db, "examlab_classes", id, user, res, "Class");
      if (!ok) return;
      const { error } = await db.from("examlab_classes").delete().eq("id", id);
      if (error) return handleDbError(res, error, "Could not delete class.");
      return res.json({ ok: true });
    } catch (err) {
      return handleDbError(res, err, "Could not delete class.");
    }
  });

  // ── Students ───────────────────────────────────────────────────────────────
  router.get(`${base}/students`, auth, async (req, res) => {
    const db = needDb(getSupabaseAdmin, res);
    if (!db) return;
    const user = getUser(req);
    try {
      let query = db
        .from("examlab_students")
        .select("*")
        .order("name", { ascending: true })
        .limit(1000);
      if (!isOwner(user)) query = query.eq("owner_id", user.id);
      const { data, error } = await query;
      if (error) return handleDbError(res, error, "Could not load students.");
      return res.json({ ok: true, items: (data || []).map(mapStudent) });
    } catch (err) {
      return handleDbError(res, err, "Could not load students.");
    }
  });

  router.post(`${base}/students`, auth, async (req, res) => {
    const db = needDb(getSupabaseAdmin, res);
    if (!db) return;
    const user = getUser(req);
    const name = str(req.body?.name, 120);
    if (!name) return res.status(400).json({ ok: false, error: "Student name is required." });
    const incomingId = validId(req.body?.id);
    const id = incomingId || makeId("stu");
    const row = {
      name,
      student_code: str(req.body?.studentCode, 40),
      class_id: optFk(req.body?.classId),
      email: str(req.body?.email, 200),
      notes: str(req.body?.notes, 500),
      updated_at: new Date().toISOString(),
    };
    try {
      if (incomingId) {
        const ok = await assertRowAccess(db, "examlab_students", id, user, res, "Student");
        if (!ok) return;
        const { error } = await db.from("examlab_students").update(row).eq("id", id);
        if (error) return handleDbError(res, error, "Could not save student.");
      } else {
        const { error } = await db.from("examlab_students").insert({ id, owner_id: user.id, ...row });
        if (error) return handleDbError(res, error, "Could not save student.");
      }
      return res.json({ ok: true, id });
    } catch (err) {
      return handleDbError(res, err, "Could not save student.");
    }
  });

  router.delete(`${base}/students/:id`, auth, async (req, res) => {
    const db = needDb(getSupabaseAdmin, res);
    if (!db) return;
    const user = getUser(req);
    const id = validId(req.params.id);
    if (!id) return res.status(400).json({ ok: false, error: "Invalid student id." });
    try {
      const ok = await assertRowAccess(db, "examlab_students", id, user, res, "Student");
      if (!ok) return;
      const { error } = await db.from("examlab_students").delete().eq("id", id);
      if (error) return handleDbError(res, error, "Could not delete student.");
      return res.json({ ok: true });
    } catch (err) {
      return handleDbError(res, err, "Could not delete student.");
    }
  });

  // ── Exams ──────────────────────────────────────────────────────────────────
  router.get(`${base}/exams`, auth, async (req, res) => {
    const db = needDb(getSupabaseAdmin, res);
    if (!db) return;
    const user = getUser(req);
    try {
      let query = db
        .from("examlab_exams")
        .select("*")
        .order("updated_at", { ascending: false })
        .limit(200);
      if (!isOwner(user)) query = query.eq("owner_id", user.id);
      const { data, error } = await query;
      if (error) return handleDbError(res, error, "Could not load exams.");
      return res.json({ ok: true, items: (data || []).map(mapExam) });
    } catch (err) {
      return handleDbError(res, err, "Could not load exams.");
    }
  });

  router.post(`${base}/exams`, auth, async (req, res) => {
    const db = needDb(getSupabaseAdmin, res);
    if (!db) return;
    const user = getUser(req);
    const title = str(req.body?.title, 160);
    if (!title) return res.status(400).json({ ok: false, error: "Exam title is required." });
    const incomingId = validId(req.body?.id);
    const id = incomingId || makeId("exam");
    const status = EXAM_STATUSES.has(req.body?.status) ? req.body.status : "draft";
    const row = {
      title,
      subject: str(req.body?.subject, 80),
      level: str(req.body?.level, 60),
      class_id: optFk(req.body?.classId),
      instructions: str(req.body?.instructions, 1500),
      status,
      total_points: clamp(req.body?.totalPoints ?? 0, 0, 10000),
      question_count: Math.round(clamp(req.body?.questionCount ?? 0, 0, 500)),
      updated_at: new Date().toISOString(),
    };
    try {
      if (incomingId) {
        const ok = await assertRowAccess(db, "examlab_exams", id, user, res, "Exam");
        if (!ok) return;
        const { error } = await db.from("examlab_exams").update(row).eq("id", id);
        if (error) return handleDbError(res, error, "Could not save exam.");
      } else {
        const { error } = await db.from("examlab_exams").insert({ id, owner_id: user.id, ...row });
        if (error) return handleDbError(res, error, "Could not save exam.");
        await appendEvent(db, { ownerId: user.id, examId: id, action: "exam_created", summary: `Created exam "${title}".` });
      }
      return res.json({ ok: true, id });
    } catch (err) {
      return handleDbError(res, err, "Could not save exam.");
    }
  });

  router.delete(`${base}/exams/:id`, auth, async (req, res) => {
    const db = needDb(getSupabaseAdmin, res);
    if (!db) return;
    const user = getUser(req);
    const id = validId(req.params.id);
    if (!id) return res.status(400).json({ ok: false, error: "Invalid exam id." });
    try {
      const ok = await assertRowAccess(db, "examlab_exams", id, user, res, "Exam");
      if (!ok) return;
      const { error } = await db.from("examlab_exams").delete().eq("id", id);
      if (error) return handleDbError(res, error, "Could not delete exam.");
      return res.json({ ok: true });
    } catch (err) {
      return handleDbError(res, err, "Could not delete exam.");
    }
  });

  // ── Questions ──────────────────────────────────────────────────────────────
  router.get(`${base}/exams/:examId/questions`, auth, async (req, res) => {
    const db = needDb(getSupabaseAdmin, res);
    if (!db) return;
    const user = getUser(req);
    const examId = validId(req.params.examId);
    if (!examId) return res.status(400).json({ ok: false, error: "Invalid exam id." });
    try {
      if (!(await assertRowAccess(db, "examlab_exams", examId, user, res, "Exam"))) return;
      const { data, error } = await db
        .from("examlab_questions")
        .select("*")
        .eq("exam_id", examId)
        .order("sort_order", { ascending: true })
        .limit(300);
      if (error) return handleDbError(res, error, "Could not load questions.");
      return res.json({ ok: true, items: (data || []).map(mapQuestion) });
    } catch (err) {
      return handleDbError(res, err, "Could not load questions.");
    }
  });

  router.post(`${base}/exams/:examId/questions`, auth, async (req, res) => {
    const db = needDb(getSupabaseAdmin, res);
    if (!db) return;
    const user = getUser(req);
    const examId = validId(req.params.examId);
    if (!examId) return res.status(400).json({ ok: false, error: "Invalid exam id." });
    const prompt = str(req.body?.prompt, 1500);
    if (!prompt) return res.status(400).json({ ok: false, error: "Question prompt is required." });
    const incomingId = validId(req.body?.id);
    const id = incomingId || makeId("q");
    const row = {
      exam_id: examId,
      sort_order: Math.round(clamp(req.body?.order ?? 0, 0, 500)),
      section: str(req.body?.section, 80) || "General",
      type: Q_TYPES.has(req.body?.type) ? req.body.type : "short_answer",
      prompt,
      max_points: clamp(req.body?.maxPoints ?? 1, 0.25, 500),
      answer_key: req.body?.answerKey && typeof req.body.answerKey === "object" ? req.body.answerKey : {},
      rubric: sanitizeRubric(req.body?.rubric),
      updated_at: new Date().toISOString(),
    };
    try {
      if (!(await assertRowAccess(db, "examlab_exams", examId, user, res, "Exam"))) return;
      const { error } = incomingId
        ? await db.from("examlab_questions").update(row).eq("id", id).eq("exam_id", examId)
        : await db.from("examlab_questions").insert({ id, ...row });
      if (error) return handleDbError(res, error, "Could not save question.");
      return res.json({ ok: true, id });
    } catch (err) {
      return handleDbError(res, err, "Could not save question.");
    }
  });

  router.delete(`${base}/exams/:examId/questions/:questionId`, auth, async (req, res) => {
    const db = needDb(getSupabaseAdmin, res);
    if (!db) return;
    const user = getUser(req);
    const examId = validId(req.params.examId);
    const questionId = validId(req.params.questionId);
    if (!examId || !questionId) return res.status(400).json({ ok: false, error: "Invalid id." });
    try {
      if (!(await assertRowAccess(db, "examlab_exams", examId, user, res, "Exam"))) return;
      const { error } = await db
        .from("examlab_questions")
        .delete()
        .eq("id", questionId)
        .eq("exam_id", examId);
      if (error) return handleDbError(res, error, "Could not delete question.");
      return res.json({ ok: true });
    } catch (err) {
      return handleDbError(res, err, "Could not delete question.");
    }
  });

  // ── Submissions ────────────────────────────────────────────────────────────
  router.get(`${base}/exams/:examId/submissions`, auth, async (req, res) => {
    const db = needDb(getSupabaseAdmin, res);
    if (!db) return;
    const user = getUser(req);
    const examId = validId(req.params.examId);
    if (!examId) return res.status(400).json({ ok: false, error: "Invalid exam id." });
    try {
      if (!(await assertRowAccess(db, "examlab_exams", examId, user, res, "Exam"))) return;
      const { data, error } = await db
        .from("examlab_submissions")
        .select("*")
        .eq("exam_id", examId)
        .order("updated_at", { ascending: false })
        .limit(300);
      if (error) return handleDbError(res, error, "Could not load submissions.");
      return res.json({ ok: true, items: (data || []).map(mapSubmission) });
    } catch (err) {
      return handleDbError(res, err, "Could not load submissions.");
    }
  });

  router.post(`${base}/exams/:examId/submissions`, auth, async (req, res) => {
    const db = needDb(getSupabaseAdmin, res);
    if (!db) return;
    const user = getUser(req);
    const examId = validId(req.params.examId);
    if (!examId) return res.status(400).json({ ok: false, error: "Invalid exam id." });
    const incomingId = validId(req.body?.id);
    const id = incomingId || makeId("sub");
    const status = SUB_STATUSES.has(req.body?.status) ? req.body.status : "unassigned";
    try {
      if (!(await assertRowAccess(db, "examlab_exams", examId, user, res, "Exam"))) return;
      const { error } = await db.from("examlab_submissions").insert({
        id,
        exam_id: examId,
        student_id: optFk(req.body?.studentId),
        student_name: str(req.body?.studentName, 120),
        detected_student_name: str(req.body?.detectedStudentName, 120),
        status,
        page_count: Math.round(clamp(req.body?.pageCount ?? 0, 0, 20)),
        total_suggested: clamp(req.body?.totalSuggested ?? 0, 0, 10000),
        total_final: clamp(req.body?.totalFinal ?? 0, 0, 10000),
        max_points: clamp(req.body?.maxPoints ?? 0, 0, 10000),
        low_confidence_count: Math.round(clamp(req.body?.lowConfidenceCount ?? 0, 0, 500)),
        teacher_note: str(req.body?.teacherNote, 2000),
        extraction_notes: str(req.body?.extractionNotes, 1000),
        approved_at: null,
      });
      if (error) return handleDbError(res, error, "Could not create submission.");
      return res.json({ ok: true, id });
    } catch (err) {
      return handleDbError(res, err, "Could not create submission.");
    }
  });

  router.patch(`${base}/exams/:examId/submissions/:submissionId`, auth, async (req, res) => {
    const db = needDb(getSupabaseAdmin, res);
    if (!db) return;
    const user = getUser(req);
    const examId = validId(req.params.examId);
    const submissionId = validId(req.params.submissionId);
    if (!examId || !submissionId) return res.status(400).json({ ok: false, error: "Invalid id." });
    try {
      if (!(await assertRowAccess(db, "examlab_exams", examId, user, res, "Exam"))) return;
      const { data: existing, error: readErr } = await db
        .from("examlab_submissions")
        .select("status")
        .eq("id", submissionId)
        .eq("exam_id", examId)
        .maybeSingle();
      if (readErr) return handleDbError(res, readErr, "Could not check submission.");
      if (!existing) return res.status(404).json({ ok: false, error: "Submission not found." });

      const body = req.body || {};
      const isUnlock = existing.status === "approved" && body.status === "suggested";
      if (existing.status === "approved" && !isUnlock) {
        return res.status(409).json({
          ok: false,
          error: "This submission is approved and locked. Unlock it before editing.",
        });
      }

      const patch = { updated_at: new Date().toISOString() };
      if (isUnlock) {
        patch.status = "suggested";
        patch.approved_at = null;
      } else {
        if ("studentId" in body) patch.student_id = optFk(body.studentId);
        if ("studentName" in body) patch.student_name = str(body.studentName, 120);
        if ("detectedStudentName" in body) patch.detected_student_name = str(body.detectedStudentName, 120);
        if ("status" in body && SUB_STATUSES.has(body.status)) patch.status = body.status;
        if ("pageCount" in body) patch.page_count = Math.round(clamp(body.pageCount, 0, 20));
        if ("totalSuggested" in body) patch.total_suggested = clamp(body.totalSuggested, 0, 10000);
        if ("totalFinal" in body) patch.total_final = clamp(body.totalFinal, 0, 10000);
        if ("maxPoints" in body) patch.max_points = clamp(body.maxPoints, 0, 10000);
        if ("lowConfidenceCount" in body) patch.low_confidence_count = Math.round(clamp(body.lowConfidenceCount, 0, 500));
        if ("teacherNote" in body) patch.teacher_note = str(body.teacherNote, 2000);
        if ("extractionNotes" in body) patch.extraction_notes = str(body.extractionNotes, 1000);
        if ("approvedAt" in body) {
          patch.approved_at = body.approvedAt ? new Date(body.approvedAt).toISOString() : null;
        }
      }

      const { error } = await db
        .from("examlab_submissions")
        .update(patch)
        .eq("id", submissionId)
        .eq("exam_id", examId);
      if (error) return handleDbError(res, error, "Could not update submission.");
      if (isUnlock) {
        await db
          .from("examlab_results")
          .update({ approved: false, updated_at: patch.updated_at })
          .eq("exam_id", examId)
          .eq("submission_id", submissionId);
      }
      return res.json({ ok: true });
    } catch (err) {
      return handleDbError(res, err, "Could not update submission.");
    }
  });

  router.delete(`${base}/exams/:examId/submissions/:submissionId`, auth, async (req, res) => {
    const db = needDb(getSupabaseAdmin, res);
    if (!db) return;
    const user = getUser(req);
    const examId = validId(req.params.examId);
    const submissionId = validId(req.params.submissionId);
    if (!examId || !submissionId) return res.status(400).json({ ok: false, error: "Invalid id." });
    try {
      if (!(await assertRowAccess(db, "examlab_exams", examId, user, res, "Exam"))) return;
      const { error } = await db
        .from("examlab_submissions")
        .delete()
        .eq("id", submissionId)
        .eq("exam_id", examId);
      if (error) return handleDbError(res, error, "Could not delete submission.");
      return res.json({ ok: true });
    } catch (err) {
      return handleDbError(res, err, "Could not delete submission.");
    }
  });

  // ── Per-Question Grading Results ───────────────────────────────────────────
  router.get(`${base}/exams/:examId/submissions/:submissionId/results`, auth, async (req, res) => {
    const db = needDb(getSupabaseAdmin, res);
    if (!db) return;
    const user = getUser(req);
    const examId = validId(req.params.examId);
    const submissionId = validId(req.params.submissionId);
    if (!examId || !submissionId) return res.status(400).json({ ok: false, error: "Invalid id." });
    try {
      if (!(await assertRowAccess(db, "examlab_exams", examId, user, res, "Exam"))) return;
      const { data, error } = await db
        .from("examlab_results")
        .select("*")
        .eq("exam_id", examId)
        .eq("submission_id", submissionId)
        .limit(300);
      if (error) return handleDbError(res, error, "Could not load grading results.");
      return res.json({ ok: true, items: (data || []).map(mapResult) });
    } catch (err) {
      return handleDbError(res, err, "Could not load grading results.");
    }
  });

  router.put(`${base}/exams/:examId/submissions/:submissionId/results/:questionId`, auth, async (req, res) => {
    const db = needDb(getSupabaseAdmin, res);
    if (!db) return;
    const user = getUser(req);
    const examId = validId(req.params.examId);
    const submissionId = validId(req.params.submissionId);
    const questionId = validId(req.params.questionId);
    if (!examId || !submissionId || !questionId) {
      return res.status(400).json({ ok: false, error: "Invalid id." });
    }
    try {
      if (!(await assertRowAccess(db, "examlab_exams", examId, user, res, "Exam"))) return;
      const { data: existing, error: readErr } = await db
        .from("examlab_results")
        .select("approved")
        .eq("submission_id", submissionId)
        .eq("question_id", questionId)
        .maybeSingle();
      if (readErr) return handleDbError(res, readErr, "Could not check result lock.");
      if (existing?.approved === true) {
        return res.status(409).json({
          ok: false,
          error: "This question result is approved and locked. Unlock it first.",
        });
      }

      const b = req.body || {};
      const maxPoints = clamp(b.maxPoints ?? 1, 0.25, 500);
      const row = {
        submission_id: submissionId,
        question_id: questionId,
        exam_id: examId,
        extracted_text: str(b.extractedText, 6000),
        confidence: CONFIDENCES.has(b.confidence) ? b.confidence : "manual",
        flag_reason: str(b.flagReason, 400),
        suggested_score: clamp(b.suggestedScore ?? 0, 0, maxPoints),
        final_score: clamp(b.finalScore ?? 0, 0, maxPoints),
        max_points: maxPoints,
        grading_source: GRADING_SOURCES.has(b.gradingSource) ? b.gradingSource : "pending",
        feedback: str(b.feedback, 2000),
        teacher_comment: str(b.teacherComment, 1500),
        criterion_scores: Array.isArray(b.criterionScores) ? b.criterionScores.slice(0, 20) : [],
        key_snapshot: b.keySnapshot && typeof b.keySnapshot === "object" ? b.keySnapshot : {},
        approved: Boolean(b.approved),
        updated_at: new Date().toISOString(),
      };
      const { error } = await db
        .from("examlab_results")
        .upsert(row, { onConflict: "submission_id,question_id" });
      if (error) return handleDbError(res, error, "Could not save grading result.");
      return res.json({ ok: true });
    } catch (err) {
      return handleDbError(res, err, "Could not save grading result.");
    }
  });

  router.post(`${base}/exams/:examId/submissions/:submissionId/results/:questionId/unlock`, auth, async (req, res) => {
    const db = needDb(getSupabaseAdmin, res);
    if (!db) return;
    const user = getUser(req);
    const examId = validId(req.params.examId);
    const submissionId = validId(req.params.submissionId);
    const questionId = validId(req.params.questionId);
    if (!examId || !submissionId || !questionId) {
      return res.status(400).json({ ok: false, error: "Invalid id." });
    }
    try {
      if (!(await assertRowAccess(db, "examlab_exams", examId, user, res, "Exam"))) return;
      const { error } = await db
        .from("examlab_results")
        .update({ approved: false, updated_at: new Date().toISOString() })
        .eq("exam_id", examId)
        .eq("submission_id", submissionId)
        .eq("question_id", questionId);
      if (error) return handleDbError(res, error, "Could not unlock result.");
      return res.json({ ok: true });
    } catch (err) {
      return handleDbError(res, err, "Could not unlock result.");
    }
  });

  return router;
}
