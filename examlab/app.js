/**
 * MrSheyhaki ExamLab — Main Workspace Controller
 * Phases 1–4: Builder, Multi-Page Upload + Gemini OCR, Deterministic & Rubric Grading,
 * Side-by-Side Review & Approval, Roster, Reports & Excel/CSV/PDF Export.
 */
import {
  setUnauthorizedHandler,
  getAuthHeaders,
  getApiBase,
  setApiBase,
  apiUrl,
  getAdminStatus,
  setupTeacherPassword,
  signInTeacher,
  signInExamLabTeacher,
  signOutTeacher,
  changeTeacherPassword,
  listTeachers,
  createTeacher,
  updateTeacher,
  deleteTeacher,
  logEvent,
  listEvents,
  listClasses,
  saveClass,
  deleteClass,
  listStudents,
  saveStudent,
  deleteStudent,
  listExams,
  saveExam,
  deleteExam,
  listQuestions,
  saveQuestion,
  deleteQuestion,
  listSubmissions,
  createSubmission,
  updateSubmission,
  deleteSubmission,
  listResults,
  saveResult,
  unlockResult,
} from "./api.js?v=5";
import { savePaperPages, loadPaperPages, deletePaperPages } from "./idb.js";

// ── State ────────────────────────────────────────────────────────────────────
const state = {
  user: null,
  role: "",
  authMode: "teacher", // "teacher" | "owner"
  view: "dashboard",
  aiConfigured: false,
  aiModel: "",
  classes: [],
  students: [],
  exams: [],
  events: [],
  teachers: [],
  teachersError: "",
  activeExamId: "",
  questions: [],
  submissions: [],
  allSubCounts: new Map(), // examId -> { total, pending, approved }
  activeSubmissionId: "",
  results: [],
  paperPages: [],
  paperPageIdx: 0,
  paperZoom: 1,
  paperRotate: 0,
  draftPages: [], // staged files before upload
  paperFeedbackBySub: {}, // submissionId -> { constructiveFeedback, strengths, errorFixes, nextSteps }
  busy: false,
};

// Official 6-point scoring scale: Excellent (6), Good (5), Fair (4), Needs Improvement (1–3)
const WRITING_RUBRIC_6 = [
  {
    name: "Task response",
    maxPoints: 6,
    descriptor: "Excellent (6): Fully addressed task with strong ideas. Good (5): Addresses task with good development. Fair (4): Partially addresses task. Needs Improvement (1-3): Fails to address the task effectively.",
  },
  {
    name: "Coherence & cohesion",
    maxPoints: 6,
    descriptor: "Excellent (6): Ideas flow logically, good use of linking. Good (5): Mostly logical with good transitions. Fair (4): Some organization issues. Needs Improvement (1-3): Disorganized, hard to follow.",
  },
  {
    name: "Grammar range & accuracy",
    maxPoints: 6,
    descriptor: "Excellent (6): Wide range, mostly accurate. Good (5): Some errors but good variety. Fair (4): Limited range, frequent mistakes. Needs Improvement (1-3): Major grammar issues.",
  },
  {
    name: "Vocabulary",
    maxPoints: 6,
    descriptor: "Excellent (6): Precise, varied word choice. Good (5): Adequate variety, mostly correct usage. Fair (4): Basic vocabulary. Needs Improvement (1-3): Repetitive or inaccurate word use.",
  },
  {
    name: "Spelling & mechanics",
    maxPoints: 6,
    descriptor: "Excellent (6): No/minimal errors in spelling/punctuation. Good (5): Few minor errors. Fair (4): Some errors, don't interfere much. Needs Improvement (1-3): Frequent or distracting errors.",
  },
  {
    name: "Format & structure",
    maxPoints: 6,
    descriptor: "Excellent (6): Well-structured (intro/body/conclusion). Good (5): Mostly well structured. Fair (4): Some structural issues. Needs Improvement (1-3): Lacks clear structure.",
  },
];

const SPEAKING_RUBRIC_6 = [
  {
    name: "Fluency & coherence",
    maxPoints: 6,
    descriptor: "Excellent (6): Speaks smoothly with minimal hesitation. Good (5): Minor pauses, mostly fluent. Fair (4): Noticeable hesitation, some repetition. Needs Improvement (1-3): Frequent pauses, hard to follow.",
  },
  {
    name: "Pronunciation",
    maxPoints: 6,
    descriptor: "Excellent (6): Clear and natural, easily understood. Good (5): Mostly clear with minor errors. Fair (4): Some mispronunciations, affects clarity. Needs Improvement (1-3): Difficult to understand at times.",
  },
  {
    name: "Grammar range & accuracy",
    maxPoints: 6,
    descriptor: "Excellent (6): Wide range, mostly error-free. Good (5): Some variety, few errors. Fair (4): Limited range, several errors. Needs Improvement (1-3): Frequent grammar mistakes.",
  },
  {
    name: "Vocabulary",
    maxPoints: 6,
    descriptor: "Excellent (6): Varied and precise vocabulary. Good (5): Adequate vocabulary, some repetition. Fair (4): Limited vocabulary. Needs Improvement (1-3): Very basic vocabulary, often inaccurate.",
  },
  {
    name: "Task achievement",
    maxPoints: 6,
    descriptor: "Excellent (6): Fully addressed the prompt in detail. Good (5): Mostly addresses prompt with good support. Fair (4): Partially addresses prompt. Needs Improvement (1-3): Off-topic or poorly developed ideas.",
  },
];

function getScoreBandClient(score, maxPoints) {
  const s = Number(score) || 0;
  const m = Number(maxPoints) || 6;
  if (m === 6) {
    if (s >= 6) return "Excellent (6)";
    if (s >= 5) return "Good (5)";
    if (s >= 4) return "Fair (4)";
    if (s >= 1) return "Needs Improvement (1–3)";
    return "No attempt (0)";
  }
  const pct = m > 0 ? s / m : 0;
  if (pct >= 0.92) return "Excellent";
  if (pct >= 0.78) return "Good";
  if (pct >= 0.62) return "Fair";
  if (s > 0) return "Needs Improvement";
  return "No attempt";
}

// ── DOM & Safety Helpers ─────────────────────────────────────────────────────
const $ = (id) => document.getElementById(id);

function esc(v) {
  return String(v ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function round2(n) {
  return Math.round((Number(n) || 0) * 100) / 100;
}

function formatDate(ts) {
  if (!ts) return "—";
  const ms = typeof ts === "string"
    ? Date.parse(ts)
    : typeof ts.toMillis === "function"
      ? ts.toMillis()
      : ts instanceof Date
        ? ts.getTime()
        : Number(ts) || 0;
  if (!ms || Number.isNaN(ms)) return "—";
  return new Date(ms).toLocaleString(undefined, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
}

let _toastTimer = null;
function toast(msg, isError = false) {
  const el = $("toast");
  if (!el) return;
  el.textContent = msg;
  el.classList.toggle("is-error", isError);
  el.classList.add("is-open");
  clearTimeout(_toastTimer);
  _toastTimer = setTimeout(() => el.classList.remove("is-open"), isError ? 4600 : 2800);
}

let _modalEscHandler = null;
function openModal(title, bodyHtml, onMount, opts = {}) {
  const root = $("modalRoot");
  root.hidden = false;
  const wideCls = opts.wide ? " is-wide" : "";
  root.innerHTML = `
    <div class="el-modal-backdrop" id="modalBackdrop">
      <div class="el-modal${wideCls}" role="dialog" aria-modal="true" aria-label="${esc(title)}">
        <div class="el-panel-head" style="margin-bottom:14px;">
          <h2 class="el-panel-title">${esc(title)}</h2>
          <button type="button" class="el-btn el-btn-sm" id="modalCloseBtn">Close</button>
        </div>
        ${bodyHtml}
      </div>
    </div>`;
  const close = () => {
    root.hidden = true;
    root.innerHTML = "";
    if (_modalEscHandler) {
      document.removeEventListener("keydown", _modalEscHandler);
      _modalEscHandler = null;
    }
  };
  if (_modalEscHandler) document.removeEventListener("keydown", _modalEscHandler);
  _modalEscHandler = (ev) => { if (ev.key === "Escape") close(); };
  document.addEventListener("keydown", _modalEscHandler);
  $("modalCloseBtn").onclick = close;
  $("modalBackdrop").onclick = (ev) => { if (ev.target.id === "modalBackdrop") close(); };
  if (typeof onMount === "function") onMount(close);
}

async function apiJson(url, options = {}) {
  const res = await fetch(apiUrl(url), {
    ...options,
    headers: getAuthHeaders({ "Content-Type": "application/json", ...(options.headers || {}) }),
  });
  let isJson = false;
  const data = await res
    .json()
    .then((d) => { isJson = true; return d; })
    .catch(() => ({ ok: false, error: `Request failed (${res.status})` }));
  if (!res.ok || data.ok === false) {
    const base = getApiBase();
    const msg = res.status === 404 && !isJson
      ? (base
          ? `Server at ${base} returned 404 for ${url}. Deploy and restart the latest ExamLab backend files.`
          : `ExamLab backend (${url}) is not running on ${location.origin}. Connect your Render / Node server URL.`)
      : (data.error || `Request failed (${res.status})`);
    const err = new Error(msg);
    err.status = res.status;
    throw err;
  }
  return data;
}

// ── Theme Sync ───────────────────────────────────────────────────────────────
function applyTheme(theme) {
  const t = theme === "dark" ? "dark" : "light";
  document.documentElement.setAttribute("data-theme", t);
  try { localStorage.setItem("mrsheyhaki-theme", t); } catch {}
  const btn = $("themeToggleBtn");
  if (btn) btn.textContent = t === "dark" ? "Light mode" : "Dark mode";
}

function initTheme() {
  let saved = "light";
  try {
    const raw = localStorage.getItem("mrsheyhaki-theme");
    if (raw === "dark" || raw === "light") saved = raw;
  } catch {}
  applyTheme(saved);
  const toggle = () => {
    const cur = document.documentElement.getAttribute("data-theme");
    applyTheme(cur === "dark" ? "light" : "dark");
  };
  $("themeToggleBtn")?.addEventListener("click", toggle);
  $("authThemeBtn")?.addEventListener("click", toggle);
}

// ── Data Loading ─────────────────────────────────────────────────────────────
async function refreshAiStatus() {
  try {
    const data = await apiJson("/api/examlab/status");
    state.aiConfigured = Boolean(data.aiConfigured);
    state.aiModel = data.model || "";
    const el = $("aiStatusText");
    if (el) {
      el.textContent = state.aiConfigured ? "AI grading ready" : "AI disconnected (no key)";
      el.className = "el-ai-note " + (state.aiConfigured ? "is-ok" : "is-off");
    }
  } catch {
    const el = $("aiStatusText");
    if (el) {
      el.textContent = "Server unreachable";
      el.className = "el-ai-note is-off";
    }
  }
}

async function loadCoreData() {
  const [classes, students, exams, events] = await Promise.all([
    listClasses(),
    listStudents(),
    listExams(),
    listEvents(20),
  ]);
  state.classes = classes;
  state.students = students;
  state.exams = exams;
  state.events = events;

  if (!state.activeExamId && exams.length) {
    state.activeExamId = exams[0].id;
  } else if (state.activeExamId && !exams.some((e) => e.id === state.activeExamId)) {
    state.activeExamId = exams[0]?.id || "";
  }

  // Load lightweight submission counts per exam (bounded)
  const counts = new Map();
  await Promise.all(
    exams.slice(0, 12).map(async (ex) => {
      const subs = await listSubmissions(ex.id);
      counts.set(ex.id, {
        total: subs.length,
        pending: subs.filter((s) => s.status !== "approved").length,
        approved: subs.filter((s) => s.status === "approved").length,
      });
    })
  );
  state.allSubCounts = counts;
}

async function loadExamDetails(examId) {
  if (!examId) {
    state.questions = [];
    state.submissions = [];
    state.activeSubmissionId = "";
    state.results = [];
    state.paperPages = [];
    return;
  }
  state.activeExamId = examId;
  const [questions, submissions] = await Promise.all([
    listQuestions(examId),
    listSubmissions(examId),
  ]);
  state.questions = questions;
  state.submissions = submissions;
  state.allSubCounts.set(examId, {
    total: submissions.length,
    pending: submissions.filter((s) => s.status !== "approved").length,
    approved: submissions.filter((s) => s.status === "approved").length,
  });
  if (state.activeSubmissionId && !submissions.some((s) => s.id === state.activeSubmissionId)) {
    state.activeSubmissionId = "";
    state.results = [];
    state.paperPages = [];
  }
}

async function loadActiveSubmission(subId) {
  state.activeSubmissionId = subId;
  state.paperPageIdx = 0;
  state.paperZoom = 1;
  state.paperRotate = 0;
  if (!subId || !state.activeExamId) {
    state.results = [];
    state.paperPages = [];
    return;
  }
  const [results, pages] = await Promise.all([
    listResults(state.activeExamId, subId),
    loadPaperPages(state.activeExamId, subId).catch(() => []),
  ]);
  state.results = results;
  state.paperPages = pages;
}

async function syncExamTotals(examId) {
  const exam = state.exams.find((e) => e.id === examId);
  if (!exam) return;
  const qs = await listQuestions(examId);
  state.questions = qs;
  const total = round2(qs.reduce((s, q) => s + (Number(q.maxPoints) || 0), 0));
  await saveExam({
    ...exam,
    totalPoints: total,
    questionCount: qs.length,
  });
  exam.totalPoints = total;
  exam.questionCount = qs.length;
}

// ── Navigation ───────────────────────────────────────────────────────────────
const VIEW_TITLES = {
  dashboard: "Dashboard",
  exams: "Exams & Builder",
  upload: "Upload & Queue",
  review: "Review & Approve",
  students: "Students & Classes",
  reports: "Reports & Exports",
  teachers: "Teachers",
};

async function loadTeachersList() {
  if (state.role !== "owner") return;
  try {
    state.teachersError = "";
    state.teachers = await listTeachers();
  } catch (err) {
    state.teachers = [];
    state.teachersError = err?.message || "Could not load teachers.";
  }
}

async function goTo(view, opts = {}) {
  const next = VIEW_TITLES[view] ? view : "dashboard";
  if (next === "teachers" && state.role !== "owner") {
    return goTo("dashboard");
  }
  state.view = next;
  document.querySelectorAll(".el-nav-btn").forEach((btn) => {
    btn.classList.toggle("is-active", btn.getAttribute("data-view") === state.view);
  });
  $("pageTitle").textContent = VIEW_TITLES[state.view];
  $("sidebar")?.classList.remove("is-open");
  $("sidebarBackdrop")?.classList.remove("is-open");

  if (state.view === "teachers") {
    await loadTeachersList();
  } else if (opts.examId) {
    await loadExamDetails(opts.examId);
  } else if (["exams", "upload", "review", "reports"].includes(state.view) && state.activeExamId) {
    await loadExamDetails(state.activeExamId);
  }

  if (opts.submissionId) {
    await loadActiveSubmission(opts.submissionId);
  } else if (state.view === "review" && !state.activeSubmissionId && state.submissions.length) {
    await loadActiveSubmission(state.submissions[0].id);
  }

  render();
}

// ── View Helpers ─────────────────────────────────────────────────────────────
function examSelectHtml(id = "examPicker") {
  if (!state.exams.length) return `<span class="el-muted">No exams yet</span>`;
  return `<select id="${esc(id)}" class="el-select" style="width:auto;min-width:220px;">
    ${state.exams.map((ex) => `<option value="${esc(ex.id)}" ${ex.id === state.activeExamId ? "selected" : ""}>${esc(ex.title)} (${round2(ex.totalPoints)} pts)</option>`).join("")}
  </select>`;
}

function studentNameById(id) {
  return state.students.find((s) => s.id === id)?.name || "";
}

function classNameById(id) {
  return state.classes.find((c) => c.id === id)?.name || "—";
}

function questionTypeLabel(t) {
  return ({
    mcq: "Multiple Choice",
    true_false: "True / False",
    fill_blank: "Fill in the Blank",
    short_answer: "Short Answer",
    open_ended: "Open-Ended",
    writing: "Writing (Rubric)",
  })[t] || t;
}

function statusLabel(s) {
  return ({
    unassigned: "Unassigned",
    extracted: "Extracted",
    suggested: "AI Suggested",
    approved: "Approved",
    draft: "Draft",
    active: "Active",
    archived: "Archived",
  })[s] || s;
}

// ── Render Views ─────────────────────────────────────────────────────────────
function render() {
  const root = $("viewRoot");
  if (!root) return;
  if (state.view === "dashboard") return renderDashboard(root);
  if (state.view === "exams") return renderExams(root);
  if (state.view === "upload") return renderUpload(root);
  if (state.view === "review") return renderReview(root);
  if (state.view === "students") return renderStudents(root);
  if (state.view === "reports") return renderReports(root);
  if (state.view === "teachers" && state.role === "owner") return renderTeachers(root);
}

// 1. Dashboard
function renderDashboard(root) {
  let pendingTotal = 0;
  let approvedTotal = 0;
  state.allSubCounts.forEach((c) => {
    pendingTotal += c.pending;
    approvedTotal += c.approved;
  });

  root.innerHTML = `
    <div class="el-kpi-grid">
      <div class="el-kpi">
        <p class="el-kpi-label">Exams</p>
        <p class="el-kpi-val">${state.exams.length}</p>
      </div>
      <div class="el-kpi">
        <p class="el-kpi-label">Students</p>
        <p class="el-kpi-val">${state.students.length}</p>
      </div>
      <div class="el-kpi">
        <p class="el-kpi-label">Pending Review</p>
        <p class="el-kpi-val">${pendingTotal}</p>
      </div>
      <div class="el-kpi">
        <p class="el-kpi-label">Approved Papers</p>
        <p class="el-kpi-val">${approvedTotal}</p>
      </div>
    </div>

    <div class="el-panel" style="margin-bottom:20px;">
      <div class="el-panel-head">
        <h2 class="el-panel-title">Recent exams</h2>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button type="button" class="el-btn el-btn-sm" id="dashAddStudent">Add Student</button>
          <button type="button" class="el-btn el-btn-sm" id="dashUpload">Upload Paper</button>
          <button type="button" class="el-btn el-btn-primary el-btn-sm" id="dashNewExam">New Exam</button>
        </div>
      </div>
      ${state.exams.length ? `
        <div class="el-table-wrap">
          <table class="el-table">
            <thead>
              <tr>
                <th>Exam</th>
                <th>Level</th>
                <th>Status</th>
                <th class="num">Questions</th>
                <th class="num">Points</th>
                <th class="num">Papers</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              ${state.exams.map((ex) => {
                const c = state.allSubCounts.get(ex.id) || { total: 0, pending: 0, approved: 0 };
                return `<tr>
                  <td><strong dir="auto">${esc(ex.title)}</strong>${ex.subject ? `<br><span class="el-subtle">${esc(ex.subject)}</span>` : ""}</td>
                  <td>${esc(ex.level || "—")}</td>
                  <td><span class="el-state is-${esc(ex.status)}">${esc(statusLabel(ex.status))}</span></td>
                  <td class="num">${ex.questionCount || 0}</td>
                  <td class="num">${round2(ex.totalPoints || 0)}</td>
                  <td class="num">${c.approved}/${c.total}</td>
                  <td style="text-align:right;white-space:nowrap;">
                    <button type="button" class="el-btn el-btn-sm" data-open-exam="${esc(ex.id)}">Builder</button>
                    <button type="button" class="el-btn el-btn-sm" data-review-exam="${esc(ex.id)}">Review</button>
                  </td>
                </tr>`;
              }).join("")}
            </tbody>
          </table>
        </div>
      ` : `
        <div class="el-empty">
          <p>No exams created yet. Start by creating your first exam or loading a sample structure.</p>
          <button type="button" class="el-btn el-btn-primary" id="emptyNewExam">Create First Exam</button>
        </div>
      `}
    </div>

    <div class="el-panel">
      <div class="el-panel-head">
        <h2 class="el-panel-title">Recent activity</h2>
        <span class="el-subtle">Immutable audit log</span>
      </div>
      ${state.events.length ? `
        <div class="el-table-wrap">
          <table class="el-table">
            <tbody>
              ${state.events.slice(0, 12).map((ev) => `<tr>
                <td style="width:130px;"><span class="el-subtle">${esc(ev.action.replace(/_/g, " "))}</span></td>
                <td dir="auto">${esc(ev.summary)}</td>
                <td class="num" style="width:140px;color:var(--el-subtle);">${esc(formatDate(ev.createdAt))}</td>
              </tr>`).join("")}
            </tbody>
          </table>
        </div>
      ` : `<p class="el-muted" style="margin:0;">Grading, extraction, overrides, and approvals will appear here.</p>`}
    </div>
  `;

  $("dashNewExam")?.addEventListener("click", () => openExamModal());
  $("emptyNewExam")?.addEventListener("click", () => openExamModal());
  $("dashAddStudent")?.addEventListener("click", () => goTo("students"));
  $("dashUpload")?.addEventListener("click", () => goTo("upload"));
  root.querySelectorAll("[data-open-exam]").forEach((b) => {
    b.onclick = () => goTo("exams", { examId: b.getAttribute("data-open-exam") });
  });
  root.querySelectorAll("[data-review-exam]").forEach((b) => {
    b.onclick = () => goTo("review", { examId: b.getAttribute("data-review-exam") });
  });
}

// 2. Exams & Builder
function renderExams(root) {
  const active = state.exams.find((e) => e.id === state.activeExamId);
  root.innerHTML = `
    <div class="el-panel" style="margin-bottom:18px;">
      <div class="el-panel-head" style="margin-bottom:0;">
        <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;">
          ${examSelectHtml("builderExamSelect")}
          ${active ? `<span class="el-subtle">${esc(active.level || "Any level")} · <span class="mono">${round2(active.totalPoints)} pts</span> · ${state.questions.length} questions</span>` : ""}
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          ${active ? `<button type="button" class="el-btn el-btn-sm" id="editExamBtn">Edit Details</button>` : ""}
          ${active ? `<button type="button" class="el-btn el-btn-sm el-btn-danger" id="deleteExamBtn">Delete Exam</button>` : ""}
          <button type="button" class="el-btn el-btn-sm" id="importPaperTopBtn">Import Exam Paper</button>
          <button type="button" class="el-btn el-btn-primary el-btn-sm" id="newExamBtn">New Exam</button>
        </div>
      </div>
    </div>

    ${!active ? `
      <div class="el-panel el-empty">
        <p>Create an exam manually or upload a photo/PDF of your exam paper so the AI assistant can build the questions for you.</p>
        <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">
          <button type="button" class="el-btn" id="emptyImportPaper">Upload Exam Paper (PDF/Photo)</button>
          <button type="button" class="el-btn el-btn-primary" id="emptyCreateExam">Create Exam</button>
        </div>
      </div>
    ` : `
      <div class="el-panel">
        <div class="el-panel-head">
          <div>
            <h2 class="el-panel-title" dir="auto">${esc(active.title)}</h2>
            ${active.instructions ? `<p class="el-subtle" style="margin:4px 0 0;" dir="auto">${esc(active.instructions)}</p>` : ""}
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            ${state.questions.length ? `<button type="button" class="el-btn el-btn-sm" id="answerKeysBtn">Answer Keys</button>` : ""}
            <button type="button" class="el-btn el-btn-sm" id="importPaperExamBtn">Import Paper</button>
            <button type="button" class="el-btn el-btn-sm" id="goToUploadBtn">Upload Student Papers →</button>
            <button type="button" class="el-btn el-btn-primary el-btn-sm" id="addQuestionBtn">Add Question</button>
          </div>
        </div>

        ${state.questions.length ? state.questions.map((q, idx) => {
          const isObj = ["mcq", "true_false", "fill_blank", "short_answer"].includes(q.type);
          const keySummary = isObj
            ? `Key: ${esc(q.answerKey?.correctAnswer || "Not set")}${q.answerKey?.spellingTolerance ? ` · Spelling tol. ${q.answerKey.spellingTolerance}` : ""}${q.answerKey?.partialCredit ? " · Partial credit" : ""}`
            : q.type === "writing"
              ? `Rubric: ${(q.rubric || []).length} criteria (${round2((q.rubric || []).reduce((s, r) => s + (Number(r.maxPoints) || 0), 0))} pts)`
              : `Model answer: ${q.answerKey?.correctAnswer ? esc(q.answerKey.correctAnswer.slice(0, 70)) : "Open guidance"}`;
          return `<div class="el-q-builder">
            <div class="el-q-head">
              <div style="min-width:0;flex:1;">
                <span class="el-subtle"><span class="mono">Q${idx + 1}</span> · ${esc(q.section)} · ${esc(questionTypeLabel(q.type))} · <span class="mono">${round2(q.maxPoints)} pts</span></span>
                <p class="el-q-prompt" dir="auto">${esc(q.prompt)}</p>
                <p class="el-subtle" style="margin:6px 0 0;" dir="auto">${keySummary}</p>
              </div>
              <div style="display:flex;gap:6px;flex:0 0 auto;">
                <button type="button" class="el-btn el-btn-sm" data-edit-q="${esc(q.id)}">Edit</button>
                <button type="button" class="el-btn el-btn-sm el-btn-danger" data-del-q="${esc(q.id)}">Delete</button>
              </div>
            </div>
          </div>`;
        }).join("") : `
          <div class="el-empty">
            <p>No questions added yet. Add multiple choice, fill-in-the-blank, short answer, open-ended, or rubric-based writing questions.</p>
            <button type="button" class="el-btn el-btn-primary" id="emptyAddQ">Add First Question</button>
          </div>
        `}
      </div>
    `}
  `;

  $("builderExamSelect")?.addEventListener("change", (ev) => goTo("exams", { examId: ev.target.value }));
  $("newExamBtn")?.addEventListener("click", () => openExamModal());
  $("emptyCreateExam")?.addEventListener("click", () => openExamModal());
  $("importPaperTopBtn")?.addEventListener("click", () => openImportExamPaperModal(null));
  $("emptyImportPaper")?.addEventListener("click", () => openImportExamPaperModal(null));
  $("importPaperExamBtn")?.addEventListener("click", () => openImportExamPaperModal(active));
  $("answerKeysBtn")?.addEventListener("click", () => openAnswerKeyModal(active));
  $("editExamBtn")?.addEventListener("click", () => openExamModal(active));
  $("goToUploadBtn")?.addEventListener("click", () => goTo("upload", { examId: active.id }));
  $("addQuestionBtn")?.addEventListener("click", () => openQuestionModal(active.id));
  $("emptyAddQ")?.addEventListener("click", () => openQuestionModal(active.id));
  $("deleteExamBtn")?.addEventListener("click", async () => {
    if (!confirm(`Delete "${active.title}"? This removes the exam record.`)) return;
    await deleteExam(active.id);
    toast("Exam deleted.");
    state.activeExamId = "";
    await loadCoreData();
    render();
  });
  root.querySelectorAll("[data-edit-q]").forEach((b) => {
    b.onclick = () => {
      const q = state.questions.find((x) => x.id === b.getAttribute("data-edit-q"));
      if (q) openQuestionModal(active.id, q);
    };
  });
  root.querySelectorAll("[data-del-q]").forEach((b) => {
    b.onclick = async () => {
      const qid = b.getAttribute("data-del-q");
      if (!confirm("Delete this question?")) return;
      await deleteQuestion(active.id, qid);
      await syncExamTotals(active.id);
      toast("Question deleted.");
      render();
    };
  });
}

function openExamModal(existing = null) {
  const isEdit = Boolean(existing);
  openModal(
    isEdit ? "Edit Exam" : "New Exam",
    `<form id="examForm" style="display:flex;flex-direction:column;gap:12px;">
      <div class="el-field">
        <label for="exTitle">Exam title</label>
        <input id="exTitle" class="el-input" required maxlength="160" dir="auto" value="${esc(existing?.title || "")}" placeholder="e.g. Starter Unit 11 Midterm">
      </div>
      <div class="el-grid-2">
        <div class="el-field">
          <label for="exSubject">Subject</label>
          <input id="exSubject" class="el-input" maxlength="80" value="${esc(existing?.subject || "English")}">
        </div>
        <div class="el-field">
          <label for="exLevel">Level</label>
          <input id="exLevel" class="el-input" maxlength="60" value="${esc(existing?.level || "CEFR A1")}" placeholder="A1, A2, B1…">
        </div>
      </div>
      <div class="el-grid-2">
        <div class="el-field">
          <label for="exClass">Class (optional)</label>
          <select id="exClass" class="el-select">
            <option value="">No specific class</option>
            ${state.classes.map((c) => `<option value="${esc(c.id)}" ${c.id === existing?.classId ? "selected" : ""}>${esc(c.name)}</option>`).join("")}
          </select>
        </div>
        <div class="el-field">
          <label for="exStatus">Status</label>
          <select id="exStatus" class="el-select">
            <option value="draft" ${(existing?.status || "draft") === "draft" ? "selected" : ""}>Draft</option>
            <option value="active" ${existing?.status === "active" ? "selected" : ""}>Active</option>
            <option value="archived" ${existing?.status === "archived" ? "selected" : ""}>Archived</option>
          </select>
        </div>
      </div>
      <div class="el-field">
        <label for="exInstr">Instructions (optional)</label>
        <textarea id="exInstr" class="el-textarea" maxlength="1500" dir="auto">${esc(existing?.instructions || "")}</textarea>
      </div>
      <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:6px;">
        <button type="submit" class="el-btn el-btn-primary">${isEdit ? "Save Changes" : "Create Exam"}</button>
      </div>
    </form>`,
    (close) => {
      $("examForm").onsubmit = async (ev) => {
        ev.preventDefault();
        try {
          const id = await saveExam({
            id: existing?.id,
            title: $("exTitle").value,
            subject: $("exSubject").value,
            level: $("exLevel").value,
            classId: $("exClass").value,
            status: $("exStatus").value,
            instructions: $("exInstr").value,
            totalPoints: existing?.totalPoints || 0,
            questionCount: existing?.questionCount || 0,
          });
          close();
          toast(isEdit ? "Exam updated." : "Exam created.");
          await loadCoreData();
          await goTo("exams", { examId: id });
        } catch (err) {
          toast(err.message || "Could not save exam.", true);
        }
      };
    }
  );
}

function openQuestionModal(examId, existing = null) {
  const isEdit = Boolean(existing);
  const initialType = existing?.type || "short_answer";
  const initialRubric = Array.isArray(existing?.rubric) && existing.rubric.length
    ? existing.rubric.map((r) => ({ ...r }))
    : WRITING_RUBRIC_6.map((r) => ({ ...r }));

  let draftRubric = initialRubric;

  openModal(
    isEdit ? "Edit Question" : "Add Question",
    `<form id="qForm" style="display:flex;flex-direction:column;gap:12px;">
      <div class="el-grid-3">
        <div class="el-field">
          <label for="qSection">Section</label>
          <input id="qSection" class="el-input" maxlength="80" value="${esc(existing?.section || "Grammar")}">
        </div>
        <div class="el-field">
          <label for="qType">Question type</label>
          <select id="qType" class="el-select">
            <option value="mcq" ${initialType === "mcq" ? "selected" : ""}>Multiple Choice</option>
            <option value="true_false" ${initialType === "true_false" ? "selected" : ""}>True / False</option>
            <option value="fill_blank" ${initialType === "fill_blank" ? "selected" : ""}>Fill in the Blank</option>
            <option value="short_answer" ${initialType === "short_answer" ? "selected" : ""}>Short Answer</option>
            <option value="open_ended" ${initialType === "open_ended" ? "selected" : ""}>Open-Ended (AI)</option>
            <option value="writing" ${initialType === "writing" ? "selected" : ""}>Writing (Rubric AI)</option>
          </select>
        </div>
        <div class="el-field">
          <label for="qPoints">Max points</label>
          <input id="qPoints" type="number" step="0.25" min="0.25" max="500" class="el-input mono" value="${esc(existing?.maxPoints ?? 1)}">
        </div>
      </div>

      <div class="el-field">
        <label for="qPrompt">Question prompt</label>
        <textarea id="qPrompt" class="el-textarea" required maxlength="1500" dir="auto">${esc(existing?.prompt || "")}</textarea>
      </div>

      <div id="qObjWrap" style="display:flex;flex-direction:column;gap:10px;">
        <div class="el-field">
          <label for="qCorrect">Correct / model answer</label>
          <input id="qCorrect" class="el-input" dir="auto" value="${esc(existing?.answerKey?.correctAnswer || "")}" placeholder="e.g. watched / B / True">
        </div>
        <div class="el-field">
          <label for="qAlt">Accepted alternative answers (comma-separated)</label>
          <input id="qAlt" class="el-input" dir="auto" value="${esc((existing?.answerKey?.acceptedAnswers || []).join(", "))}" placeholder="e.g. she watched, she did watch">
        </div>
        <div class="el-grid-2">
          <div class="el-field">
            <label for="qSpell">Spelling tolerance</label>
            <select id="qSpell" class="el-select">
              <option value="0" ${Number(existing?.answerKey?.spellingTolerance || 0) === 0 ? "selected" : ""}>Exact spelling (0)</option>
              <option value="1" ${Number(existing?.answerKey?.spellingTolerance || 0) === 1 ? "selected" : ""}>Allow 1 character difference</option>
              <option value="2" ${Number(existing?.answerKey?.spellingTolerance || 0) === 2 ? "selected" : ""}>Allow 2 character differences</option>
            </select>
          </div>
          <div style="display:flex;flex-direction:column;gap:6px;justify-content:center;padding-top:16px;">
            <label class="el-check"><input type="checkbox" id="qCase" ${existing?.answerKey?.caseSensitive ? "checked" : ""}> Case sensitive</label>
            <label class="el-check"><input type="checkbox" id="qPartial" ${existing?.answerKey?.partialCredit ? "checked" : ""}> Partial credit (50%) on close spelling</label>
          </div>
        </div>
      </div>

      <div id="qOpenWrap" style="display:none;flex-direction:column;gap:10px;">
        <div class="el-field">
          <label for="qModelOpen">Expected / model answer</label>
          <textarea id="qModelOpen" class="el-textarea" dir="auto">${esc(existing?.answerKey?.correctAnswer || "")}</textarea>
        </div>
        <div class="el-field">
          <label for="qGuideOpen">Teacher grading guidance</label>
          <textarea id="qGuideOpen" class="el-textarea" dir="auto" placeholder="Key ideas to accept, common mistakes to note…">${esc(existing?.answerKey?.gradingNotes || "")}</textarea>
        </div>
      </div>

      <div id="qWritingWrap" style="display:none;flex-direction:column;gap:8px;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
          <div>
            <strong style="font-size:13.5px;">Scoring rubric criteria</strong>
            <div class="el-subtle" style="font-size:12px;">Scale: Excellent 6 · Good 5 · Fair 4 · Needs Improvement 1–3</div>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            <button type="button" class="el-btn el-btn-sm" id="presetWriting6Btn">Writing Rubric (6×6)</button>
            <button type="button" class="el-btn el-btn-sm" id="presetSpeaking6Btn">Speaking Rubric (5×6)</button>
            <button type="button" class="el-btn el-btn-sm" id="addCritBtn">Add Criterion</button>
          </div>
        </div>
        <div id="critList"></div>
      </div>

      <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:8px;">
        <button type="submit" class="el-btn el-btn-primary">${isEdit ? "Save Question" : "Add Question"}</button>
      </div>
    </form>`,
    (close) => {
      function renderCriteria() {
        const list = $("critList");
        list.innerHTML = draftRubric.map((c, i) => `
          <div class="el-crit-edit-row">
            <div style="display:grid;gap:4px;">
              <input class="el-input" style="min-height:36px;" data-crit-name="${i}" value="${esc(c.name)}" placeholder="Criterion name">
              <input class="el-input" style="min-height:34px;font-size:12.5px;" data-crit-desc="${i}" value="${esc(c.descriptor || "")}" placeholder="Short descriptor">
            </div>
            <input type="number" step="0.5" min="0.5" max="100" class="el-input mono" style="min-height:36px;" data-crit-max="${i}" value="${esc(c.maxPoints)}">
            <button type="button" class="el-btn el-btn-sm el-btn-danger" data-crit-del="${i}" style="height:36px;padding:0;" aria-label="Remove criterion">×</button>
          </div>`).join("");

        list.querySelectorAll("[data-crit-name]").forEach((el) => {
          el.oninput = () => { draftRubric[Number(el.dataset.critName)].name = el.value; };
        });
        list.querySelectorAll("[data-crit-desc]").forEach((el) => {
          el.oninput = () => { draftRubric[Number(el.dataset.critDesc)].descriptor = el.value; };
        });
        list.querySelectorAll("[data-crit-max]").forEach((el) => {
          el.oninput = () => {
            draftRubric[Number(el.dataset.critMax)].maxPoints = Number(el.value) || 1;
            if ($("qType").value === "writing") {
              $("qPoints").value = round2(draftRubric.reduce((s, r) => s + (Number(r.maxPoints) || 0), 0));
            }
          };
        });
        list.querySelectorAll("[data-crit-del]").forEach((el) => {
          el.onclick = () => {
            draftRubric.splice(Number(el.dataset.critDel), 1);
            renderCriteria();
          };
        });
      }

      function syncTypePanels() {
        const t = $("qType").value;
        $("qObjWrap").style.display = ["mcq", "true_false", "fill_blank", "short_answer"].includes(t) ? "flex" : "none";
        $("qOpenWrap").style.display = t === "open_ended" ? "flex" : "none";
        $("qWritingWrap").style.display = t === "writing" ? "flex" : "none";
        if (t === "writing") {
          renderCriteria();
          $("qPoints").value = round2(draftRubric.reduce((s, r) => s + (Number(r.maxPoints) || 0), 0));
        }
      }

      $("presetWriting6Btn").onclick = () => {
        draftRubric = WRITING_RUBRIC_6.map((r) => ({ ...r }));
        renderCriteria();
        $("qPoints").value = 36;
      };
      $("presetSpeaking6Btn").onclick = () => {
        draftRubric = SPEAKING_RUBRIC_6.map((r) => ({ ...r }));
        renderCriteria();
        $("qPoints").value = 30;
      };
      $("addCritBtn").onclick = () => {
        draftRubric.push({ name: "Criterion", maxPoints: 6, descriptor: "Excellent (6) · Good (5) · Fair (4) · Needs Improvement (1-3)" });
        renderCriteria();
        $("qPoints").value = round2(draftRubric.reduce((s, r) => s + (Number(r.maxPoints) || 0), 0));
      };
      $("qType").onchange = syncTypePanels;
      syncTypePanels();

      $("qForm").onsubmit = async (ev) => {
        ev.preventDefault();
        const t = $("qType").value;
        let answerKey = {};
        let rubric = [];
        let maxPoints = Number($("qPoints").value) || 1;

        if (["mcq", "true_false", "fill_blank", "short_answer"].includes(t)) {
          answerKey = {
            correctAnswer: $("qCorrect").value.trim(),
            acceptedAnswers: $("qAlt").value.split(",").map((s) => s.trim()).filter(Boolean).slice(0, 15),
            spellingTolerance: Number($("qSpell").value) || 0,
            caseSensitive: $("qCase").checked,
            ignorePunctuation: true,
            trimCollapseSpaces: true,
            partialCredit: $("qPartial").checked,
            partialCreditRatio: 0.5,
          };
        } else if (t === "open_ended") {
          answerKey = {
            correctAnswer: $("qModelOpen").value.trim(),
            gradingNotes: $("qGuideOpen").value.trim(),
          };
        } else if (t === "writing") {
          rubric = draftRubric.filter((c) => c.name.trim());
          if (!rubric.length) return toast("Add at least one rubric criterion.", true);
          maxPoints = round2(rubric.reduce((s, r) => s + (Number(r.maxPoints) || 0), 0));
        }

        try {
          await saveQuestion(examId, {
            id: existing?.id,
            order: existing?.order ?? state.questions.length,
            section: $("qSection").value,
            type: t,
            prompt: $("qPrompt").value,
            maxPoints,
            answerKey,
            rubric,
          });
          await syncExamTotals(examId);
          close();
          toast(isEdit ? "Question updated." : "Question added.");
          render();
        } catch (err) {
          toast(err.message || "Could not save question.", true);
        }
      };
    },
    { wide: true }
  );
}

// 3. Upload & Batch Queue
async function readFileAsResizedPage(file) {
  const mime = file.type || "image/jpeg";
  if (mime === "application/pdf") {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve({ name: file.name, mimeType: "application/pdf", dataUrl: reader.result });
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(file);
    });
  }
  // Downscale large camera photos cleanly to max 1600px JPEG for crisp OCR & fast upload
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const maxDim = 1600;
      let w = img.naturalWidth;
      let h = img.naturalHeight;
      if (w > maxDim || h > maxDim) {
        const s = maxDim / Math.max(w, h);
        w = Math.round(w * s);
        h = Math.round(h * s);
      }
      const cv = document.createElement("canvas");
      cv.width = w;
      cv.height = h;
      cv.getContext("2d").drawImage(img, 0, 0, w, h);
      URL.revokeObjectURL(url);
      resolve({ name: file.name, mimeType: "image/jpeg", dataUrl: cv.toDataURL("image/jpeg", 0.84) });
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("Could not read image.")); };
    img.src = url;
  });
}

function renderUpload(root) {
  const exam = state.exams.find((e) => e.id === state.activeExamId);
  root.innerHTML = `
    <div class="el-panel" style="margin-bottom:18px;">
      <div class="el-panel-head" style="margin-bottom:0;">
        <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;">
          ${examSelectHtml("uploadExamSelect")}
          ${exam ? `<span class="el-subtle">${state.questions.length} questions · <span class="mono">${round2(exam.totalPoints)} pts</span></span>` : ""}
        </div>
        ${exam ? `<button type="button" class="el-btn el-btn-sm" id="createManualSubBtn">New Manual Entry</button>` : ""}
      </div>
    </div>

    ${!exam ? `
      <div class="el-panel el-empty">
        <p>Create an exam first before uploading student papers.</p>
        <button type="button" class="el-btn el-btn-primary" id="upNewExam">Create Exam</button>
      </div>
    ` : `
      <div class="el-panel" style="margin-bottom:20px;">
        <h2 class="el-panel-title" style="margin-bottom:12px;">Add student paper (multi-photo or PDF)</h2>
        <div class="el-grid-2" style="margin-bottom:14px;">
          <div class="el-field">
            <label for="uploadStudentSel">Match student (optional)</label>
            <select id="uploadStudentSel" class="el-select">
              <option value="">Leave Unassigned (match during review)</option>
              ${state.students.map((s) => `<option value="${esc(s.id)}">${esc(s.name)}${s.studentCode ? ` (${esc(s.studentCode)})` : ""}</option>`).join("")}
            </select>
          </div>
          <div class="el-field" style="justify-content:flex-end;">
            <span class="el-subtle">Up to 6 pages grouped into one student submission (Page 1, Page 2…). Originals are saved locally in this browser.</span>
          </div>
        </div>

        <label class="el-dropzone" id="dropzone">
          <input type="file" id="filePicker" accept="image/jpeg,image/png,image/webp,application/pdf" multiple hidden>
          <strong style="display:block;margin-bottom:4px;">Drop exam photos or PDF here, or click to select</strong>
          <span class="el-subtle">JPG, PNG, WebP, or PDF · max 6 pages per submission</span>
        </label>

        ${state.draftPages.length ? `
          <div class="el-thumb-grid">
            ${state.draftPages.map((p, i) => `
              <div class="el-thumb">
                ${p.mimeType === "application/pdf"
                  ? `<span class="el-subtle" style="padding:8px;text-align:center;">PDF<br>${esc(p.name)}</span>`
                  : `<img src="${p.dataUrl}" alt="Page ${i + 1}">`}
                <span class="el-thumb-label">Page ${i + 1}</span>
                <button type="button" class="el-thumb-del" data-rm-page="${i}" aria-label="Remove page">×</button>
              </div>
            `).join("")}
          </div>
          <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:14px;flex-wrap:wrap;">
            <button type="button" class="el-btn" id="clearDraftBtn">Clear</button>
            <button type="button" class="el-btn" id="saveSubBtn" ${state.busy ? "disabled" : ""}>Save to Queue</button>
            <button type="button" class="el-btn el-btn-primary" id="saveAndCheckBtn" ${state.busy ? "disabled" : ""}>Save &amp; Check with AI (${state.draftPages.length} page${state.draftPages.length === 1 ? "" : "s"})</button>
          </div>
        ` : ""}
      </div>

      <div class="el-panel">
        <div class="el-panel-head">
          <h2 class="el-panel-title">Submission queue</h2>
          <span class="el-subtle">${state.submissions.length} papers</span>
        </div>
        ${state.submissions.length ? `
          <div class="el-table-wrap">
            <table class="el-table">
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Status</th>
                  <th class="num">Pages</th>
                  <th class="num">Flags</th>
                  <th class="num">Score</th>
                  <th style="text-align:right;">Actions</th>
                </tr>
              </thead>
              <tbody>
                ${state.submissions.map((s) => `<tr>
                  <td dir="auto"><strong>${esc(s.studentName || s.detectedStudentName || "Unassigned")}</strong>${!s.studentName && s.detectedStudentName ? `<br><span class="el-subtle">Detected from paper</span>` : ""}</td>
                  <td><span class="el-state is-${esc(s.status)}">${esc(statusLabel(s.status))}</span></td>
                  <td class="num">${s.pageCount || 0}</td>
                  <td class="num">${s.lowConfidenceCount || 0}</td>
                  <td class="num">${round2(s.totalFinal)} / ${round2(s.maxPoints || exam.totalPoints)}</td>
                  <td>
                    <div class="el-row-actions">
                      <button type="button" class="el-btn el-btn-sm" data-check-ai="${esc(s.id)}" ${!s.pageCount || state.busy || s.status === "approved" ? "disabled" : ""}>Check with AI</button>
                      <button type="button" class="el-btn el-btn-sm" data-extract="${esc(s.id)}" ${!s.pageCount || state.busy ? "disabled" : ""}>Extract</button>
                      <button type="button" class="el-btn el-btn-sm" data-grade="${esc(s.id)}" ${state.busy || s.status === "approved" ? "disabled" : ""}>Grade</button>
                      <button type="button" class="el-btn el-btn-primary el-btn-sm" data-review="${esc(s.id)}">Review</button>
                      <button type="button" class="el-btn el-btn-sm el-btn-danger" data-del-sub="${esc(s.id)}">Delete</button>
                    </div>
                  </td>
                </tr>`).join("")}
              </tbody>
            </table>
          </div>
        ` : `<div class="el-empty"><p>No student papers queued for this exam yet.</p></div>`}
      </div>
    `}
  `;

  $("upNewExam")?.addEventListener("click", () => openExamModal());
  $("uploadExamSelect")?.addEventListener("change", (ev) => goTo("upload", { examId: ev.target.value }));

  const addFiles = async (fileList) => {
    const allowed = Array.from(fileList || []).filter((f) =>
      ["image/jpeg", "image/png", "image/webp", "application/pdf"].includes(f.type)
    );
    const room = 6 - state.draftPages.length;
    if (room <= 0) return toast("Maximum 6 pages per submission.", true);
    for (const f of allowed.slice(0, room)) {
      try {
        const page = await readFileAsResizedPage(f);
        state.draftPages.push(page);
      } catch {
        toast(`Could not load ${f.name}.`, true);
      }
    }
    render();
  };

  $("filePicker")?.addEventListener("change", (ev) => addFiles(ev.target.files));
  const dz = $("dropzone");
  if (dz) {
    dz.addEventListener("dragover", (e) => { e.preventDefault(); dz.classList.add("is-drag"); });
    dz.addEventListener("dragleave", () => dz.classList.remove("is-drag"));
    dz.addEventListener("drop", (e) => {
      e.preventDefault();
      dz.classList.remove("is-drag");
      addFiles(e.dataTransfer?.files);
    });
  }

  root.querySelectorAll("[data-rm-page]").forEach((b) => {
    b.onclick = () => { state.draftPages.splice(Number(b.dataset.rmPage), 1); render(); };
  });
  $("clearDraftBtn")?.addEventListener("click", () => { state.draftPages = []; render(); });

  $("saveSubBtn")?.addEventListener("click", async () => {
    if (!state.draftPages.length) return;
    const stuId = $("uploadStudentSel")?.value || "";
    const stuName = studentNameById(stuId);
    try {
      state.busy = true;
      const subId = await createSubmission(exam.id, {
        studentId: stuId,
        studentName: stuName,
        status: "unassigned",
        pageCount: state.draftPages.length,
        maxPoints: exam.totalPoints || 0,
      });
      await savePaperPages(exam.id, subId, state.draftPages);
      state.draftPages = [];
      state.busy = false;
      toast("Submission saved to queue.");
      await loadExamDetails(exam.id);
      render();
    } catch (err) {
      state.busy = false;
      toast(err.message || "Could not save submission.", true);
      render();
    }
  });

  $("saveAndCheckBtn")?.addEventListener("click", async () => {
    if (!state.draftPages.length) return;
    if (!state.questions.length) {
      return toast("Add or import questions for this exam before checking student papers.", true);
    }
    const stuId = $("uploadStudentSel")?.value || "";
    const stuName = studentNameById(stuId);
    try {
      state.busy = true;
      render();
      const subId = await createSubmission(exam.id, {
        studentId: stuId,
        studentName: stuName,
        status: "unassigned",
        pageCount: state.draftPages.length,
        maxPoints: exam.totalPoints || 0,
      });
      await savePaperPages(exam.id, subId, state.draftPages);
      state.draftPages = [];
      await loadExamDetails(exam.id);
      const ok = await runExtraction(exam.id, subId);
      if (ok) {
        await runGrading(exam.id, subId);
        await goTo("review", { examId: exam.id, submissionId: subId });
      }
    } catch (err) {
      state.busy = false;
      toast(err.message || "Could not upload and check paper.", true);
      render();
    }
  });

  $("createManualSubBtn")?.addEventListener("click", async () => {
    try {
      const subId = await createSubmission(exam.id, {
        studentId: "",
        studentName: "",
        status: "extracted",
        pageCount: 0,
        maxPoints: exam.totalPoints || 0,
      });
      toast("Manual submission created.");
      await goTo("review", { examId: exam.id, submissionId: subId });
    } catch (err) {
      toast(err.message || "Could not create submission.", true);
    }
  });

  root.querySelectorAll("[data-check-ai]").forEach((b) => {
    b.onclick = async () => {
      const sid = b.dataset.checkAi;
      const ok = await runExtraction(exam.id, sid);
      if (ok) {
        await runGrading(exam.id, sid);
        await goTo("review", { examId: exam.id, submissionId: sid });
      }
    };
  });
  root.querySelectorAll("[data-extract]").forEach((b) => {
    b.onclick = () => runExtraction(exam.id, b.dataset.extract);
  });
  root.querySelectorAll("[data-grade]").forEach((b) => {
    b.onclick = () => runGrading(exam.id, b.dataset.grade);
  });
  root.querySelectorAll("[data-review]").forEach((b) => {
    b.onclick = () => goTo("review", { examId: exam.id, submissionId: b.dataset.review });
  });
  root.querySelectorAll("[data-del-sub]").forEach((b) => {
    b.onclick = async () => {
      const sid = b.dataset.delSub;
      if (!confirm("Delete this submission?")) return;
      await deleteSubmission(exam.id, sid);
      await deletePaperPages(exam.id, sid).catch(() => {});
      toast("Submission deleted.");
      await loadExamDetails(exam.id);
      render();
    };
  });
}

// ── Teacher Master Exam Paper Importer (PDF / Photos -> Questions + Keys) ───
function openImportExamPaperModal(existingExam) {
  let stagedPages = [];
  let parsedData = null;
  let selected = new Set();

  openModal(
    existingExam ? `Import Questions into "${existingExam.title}"` : "Upload Exam Paper (PDF / Photos)",
    `
      <div class="el-form">
        <p class="el-subtle" style="margin:0;">Upload 1–6 pages of your blank or answered exam paper. The AI assistant will read every question, point value, visible answer key, and default writing rubric so you can review before saving.</p>
        <label class="el-dropzone" id="impDropzone" style="padding:20px;">
          <input type="file" id="impFilePicker" accept="image/jpeg,image/png,image/webp,application/pdf" multiple hidden>
          <strong style="display:block;margin-bottom:4px;">Drop exam paper PDF or photos here, or click to select</strong>
          <span class="el-subtle">JPG, PNG, WebP, or PDF · up to 6 pages</span>
        </label>
        <div id="impPagesPreview" class="el-thumb-grid" style="margin-top:4px;"></div>
        <div style="display:flex;justify-content:flex-end;gap:8px;flex-wrap:wrap;">
          <button type="button" class="el-btn el-btn-primary" id="impReadBtn" disabled>Read Exam Paper with AI</button>
        </div>
        <div id="impResultsWrap" class="el-imp-results" hidden>
          ${existingExam ? "" : `
            <div class="el-grid-2">
              <div class="el-field">
                <label for="impExamTitle">Exam title</label>
                <input id="impExamTitle" class="el-input" maxlength="160" placeholder="Detected exam title">
              </div>
              <div class="el-field">
                <label for="impExamLevel">Level</label>
                <input id="impExamLevel" class="el-input" maxlength="60" placeholder="e.g. A1 / Pre-Intermediate">
              </div>
            </div>
          `}
          <div id="impQuestionsList" class="el-imp-list"></div>
          <div style="display:flex;justify-content:flex-end;gap:8px;flex-wrap:wrap;">
            <button type="button" class="el-btn" id="impCancelBtn">Cancel</button>
            <button type="button" class="el-btn el-btn-primary" id="impSaveBtn">Import Selected Questions</button>
          </div>
        </div>
      </div>
    `,
    (close) => {
      const renderStaged = () => {
        const box = $("impPagesPreview");
        box.innerHTML = stagedPages.map((p, i) => `
          <div class="el-thumb">
            ${p.mimeType === "application/pdf"
              ? `<span class="el-subtle" style="padding:8px;text-align:center;">PDF<br>${esc(p.name)}</span>`
              : `<img src="${p.dataUrl}" alt="Page ${i + 1}">`}
            <span class="el-thumb-label">Page ${i + 1}</span>
            <button type="button" class="el-thumb-del" data-imp-rm="${i}" aria-label="Remove page">×</button>
          </div>
        `).join("");
        box.querySelectorAll("[data-imp-rm]").forEach((btn) => {
          btn.onclick = () => {
            stagedPages.splice(Number(btn.dataset.impRm), 1);
            renderStaged();
          };
        });
        $("impReadBtn").disabled = stagedPages.length === 0;
      };

      const addImpFiles = async (fileList) => {
        const allowed = Array.from(fileList || []).filter((f) =>
          ["image/jpeg", "image/png", "image/webp", "application/pdf"].includes(f.type)
        );
        const room = 6 - stagedPages.length;
        if (room <= 0) return toast("Maximum 6 pages per exam paper.", true);
        for (const f of allowed.slice(0, room)) {
          try {
            stagedPages.push(await readFileAsResizedPage(f));
          } catch {
            toast(`Could not load ${f.name}.`, true);
          }
        }
        renderStaged();
      };

      $("impFilePicker").onchange = (ev) => addImpFiles(ev.target.files);
      const dz = $("impDropzone");
      dz.addEventListener("dragover", (e) => { e.preventDefault(); dz.classList.add("is-drag"); });
      dz.addEventListener("dragleave", () => dz.classList.remove("is-drag"));
      dz.addEventListener("drop", (e) => {
        e.preventDefault();
        dz.classList.remove("is-drag");
        addImpFiles(e.dataTransfer?.files);
      });
      $("impCancelBtn").onclick = close;

      $("impReadBtn").onclick = async () => {
        const btn = $("impReadBtn");
        btn.disabled = true;
        btn.textContent = "Reading paper with AI…";
        try {
          parsedData = await apiJson("/api/examlab/import-paper", {
            method: "POST",
            body: JSON.stringify({
              pages: stagedPages.map((p) => ({ mimeType: p.mimeType, data: p.dataUrl })),
            }),
          });
          const qs = parsedData.questions || [];
          selected = new Set(qs.map((_, i) => i));
          if (!existingExam) {
            $("impExamTitle").value = parsedData.title || "Imported Exam";
            $("impExamLevel").value = parsedData.level || "";
          }
          const list = $("impQuestionsList");
          if (!qs.length) {
            list.innerHTML = `<p class="el-muted" style="margin:8px 0;">No questions were detected on these pages. Try clearer photos or a sharper PDF.</p>`;
          } else {
            list.innerHTML = qs.map((q, i) => `
              <label class="el-imp-item">
                <input type="checkbox" data-imp-chk="${i}" checked style="margin-top:3px;flex-shrink:0;">
                <div style="min-width:0;flex:1;display:grid;gap:4px;">
                  <span class="el-subtle"><span class="mono">Q${i + 1}</span> · ${esc(q.section)} · ${esc(questionTypeLabel(q.type))} · <span class="mono">${round2(q.maxPoints)} pts</span></span>
                  <span style="font-size:13.5px;white-space:pre-wrap;overflow-wrap:anywhere;" dir="auto">${esc(q.prompt)}</span>
                  ${q.correctAnswer ? `<span class="el-subtle" dir="auto">Detected key: ${esc(q.correctAnswer)}</span>` : ""}
                  ${q.type === "writing" && q.rubric?.length ? `<span class="el-subtle">Rubric: ${q.rubric.map((r) => `${esc(r.name)} (${round2(r.maxPoints)})`).join(", ")}</span>` : ""}
                </div>
              </label>
            `).join("");
            list.querySelectorAll("[data-imp-chk]").forEach((cb) => {
              cb.onchange = () => {
                const idx = Number(cb.dataset.impChk);
                if (cb.checked) selected.add(idx);
                else selected.delete(idx);
              };
            });
          }
          $("impResultsWrap").hidden = false;
          toast(`Detected ${qs.length} question${qs.length === 1 ? "" : "s"}. Review and import.`);
        } catch (err) {
          toast(err?.message || "Could not read exam paper.", true);
        } finally {
          btn.disabled = stagedPages.length === 0;
          btn.textContent = "Read Exam Paper with AI";
        }
      };

      $("impSaveBtn").onclick = async () => {
        if (!parsedData?.questions?.length) return toast("No detected questions to import.", true);
        const chosen = parsedData.questions.filter((_, i) => selected.has(i));
        if (!chosen.length) return toast("Select at least one question to import.", true);
        const btn = $("impSaveBtn");
        btn.disabled = true;
        btn.textContent = "Importing…";
        try {
          let targetExamId = existingExam?.id || "";
          if (!targetExamId) {
            targetExamId = await saveExam({
              title: $("impExamTitle").value.trim() || "Imported Exam",
              level: $("impExamLevel").value.trim(),
              instructions: parsedData.instructions || "",
              status: "draft",
              totalPoints: 0,
              questionCount: 0,
            });
          }
          const startOrder = existingExam ? state.questions.length : 0;
          for (let i = 0; i < chosen.length; i++) {
            const q = chosen[i];
            await saveQuestion(targetExamId, {
              order: startOrder + i,
              section: q.section || "General",
              type: q.type,
              prompt: q.prompt,
              maxPoints: q.maxPoints,
              answerKey: {
                correctAnswer: q.correctAnswer || "",
                acceptedAnswers: Array.isArray(q.acceptedAnswers) ? q.acceptedAnswers : [],
                ignorePunctuation: true,
                trimCollapseSpaces: true,
                spellingTolerance: 0,
                partialCredit: false,
                caseSensitive: false,
              },
              rubric: q.type === "writing" ? (q.rubric || []) : [],
            });
          }
          await loadCoreData();
          await loadExamDetails(targetExamId);
          await syncExamTotals(targetExamId);
          close();
          toast(`Imported ${chosen.length} question${chosen.length === 1 ? "" : "s"}.`);
          await goTo("exams", { examId: targetExamId });
        } catch (err) {
          toast(err?.message || "Could not import questions.", true);
          btn.disabled = false;
          btn.textContent = "Import Selected Questions";
        }
      };
    },
    { wide: true }
  );
}

// ── Bulk Answer Keys Manager & AI Answer Key Sheet Uploader ─────────────────
function openAnswerKeyModal(exam) {
  if (!exam) return;
  const qs = state.questions.slice();
  if (!qs.length) return toast("Add questions first before setting answer keys.", true);
  let keyPages = [];

  openModal(
    `Answer Keys — ${exam.title}`,
    `
      <div class="el-form">
        <div class="el-ak-upload">
          <div>
            <strong style="font-size:13.5px;">Upload an answer key sheet (optional)</strong>
            <p class="el-subtle" style="margin:2px 0 0;">Upload 1–6 photos or a PDF of your answer key. AI will match answers to the questions below so you can check and save.</p>
          </div>
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
            <label class="el-btn el-btn-sm" style="cursor:pointer;">
              <input type="file" id="akFilePicker" accept="image/jpeg,image/png,image/webp,application/pdf" multiple hidden>
              Choose PDF / Photos
            </label>
            <button type="button" class="el-btn el-btn-sm el-btn-primary" id="akReadBtn" disabled>Read Key Sheet with AI</button>
            <span class="el-subtle" id="akFileStatus">No pages selected</span>
          </div>
        </div>

        <form id="akForm" class="el-form">
          <div class="el-ak-list">
            ${qs.map((q, idx) => {
              const isOpen = q.type === "open_ended" || q.type === "writing";
              return `<div class="el-ak-row">
                <span class="el-subtle"><span class="mono">Q${idx + 1}</span> · ${esc(q.section)} · ${esc(questionTypeLabel(q.type))} · <span class="mono">${round2(q.maxPoints)} pts</span></span>
                <span style="font-size:13.5px;overflow-wrap:anywhere;" dir="auto">${esc(q.prompt.slice(0, 180))}${q.prompt.length > 180 ? "…" : ""}</span>
                <div class="el-grid-2">
                  <div class="el-field">
                    <label style="font-size:12px;">${q.type === "writing" ? "Model notes / key points (optional)" : "Correct / model answer"}</label>
                    <input class="el-input" style="min-height:36px;" dir="auto" data-ak-correct="${esc(q.id)}" value="${esc(q.answerKey?.correctAnswer || "")}" placeholder="${q.type === "mcq" ? "e.g. B" : q.type === "true_false" ? "True or False" : "Enter answer key…"}">
                  </div>
                  ${isOpen ? `
                    <div class="el-field">
                      <label style="font-size:12px;">Grading notes (optional)</label>
                      <input class="el-input" style="min-height:36px;font-size:13px;" dir="auto" data-ak-notes="${esc(q.id)}" value="${esc(q.answerKey?.gradingNotes || "")}" placeholder="Key ideas, common errors…">
                    </div>
                  ` : `
                    <div class="el-field">
                      <label style="font-size:12px;">Accepted alternatives (comma-separated)</label>
                      <input class="el-input" style="min-height:36px;font-size:13px;" dir="auto" data-ak-alt="${esc(q.id)}" value="${esc((q.answerKey?.acceptedAnswers || []).join(", "))}" placeholder="e.g. colour, color">
                    </div>
                  `}
                </div>
              </div>`;
            }).join("")}
          </div>
          <div style="display:flex;justify-content:flex-end;gap:8px;flex-wrap:wrap;">
            <button type="button" class="el-btn" id="akCancelBtn">Cancel</button>
            <button type="submit" class="el-btn el-btn-primary" id="akSaveBtn">Save All Answer Keys</button>
          </div>
        </form>
      </div>
    `,
    (close) => {
      $("akCancelBtn").onclick = close;

      $("akFilePicker").onchange = async (ev) => {
        const files = Array.from(ev.target.files || []).filter((f) =>
          ["image/jpeg", "image/png", "image/webp", "application/pdf"].includes(f.type)
        ).slice(0, 6);
        keyPages = [];
        for (const f of files) {
          try {
            keyPages.push(await readFileAsResizedPage(f));
          } catch {
            toast(`Could not load ${f.name}.`, true);
          }
        }
        $("akFileStatus").textContent = keyPages.length ? `${keyPages.length} page${keyPages.length === 1 ? "" : "s"} ready` : "No pages selected";
        $("akReadBtn").disabled = keyPages.length === 0;
      };

      $("akReadBtn").onclick = async () => {
        const btn = $("akReadBtn");
        btn.disabled = true;
        btn.textContent = "Reading key sheet…";
        try {
          const data = await apiJson("/api/examlab/import-answer-key", {
            method: "POST",
            body: JSON.stringify({
              pages: keyPages.map((p) => ({ mimeType: p.mimeType, data: p.dataUrl })),
              questions: qs.map((q) => ({ id: q.id, type: q.type, prompt: q.prompt })),
            }),
          });
          let matched = 0;
          for (const k of data.keys || []) {
            const cEl = document.querySelector(`[data-ak-correct="${k.questionId}"]`);
            const aEl = document.querySelector(`[data-ak-alt="${k.questionId}"]`);
            const nEl = document.querySelector(`[data-ak-notes="${k.questionId}"]`);
            if (cEl && k.correctAnswer) { cEl.value = k.correctAnswer; matched += 1; }
            if (aEl && Array.isArray(k.acceptedAnswers) && k.acceptedAnswers.length) aEl.value = k.acceptedAnswers.join(", ");
            if (nEl && k.gradingNotes) nEl.value = k.gradingNotes;
          }
          toast(matched ? `Matched ${matched} answer key${matched === 1 ? "" : "s"}. Click Save to apply.` : "No matching keys found on this sheet.", !matched);
        } catch (err) {
          toast(err?.message || "Could not read answer key sheet.", true);
        } finally {
          btn.disabled = keyPages.length === 0;
          btn.textContent = "Read Key Sheet with AI";
        }
      };

      $("akForm").onsubmit = async (ev) => {
        ev.preventDefault();
        const btn = $("akSaveBtn");
        btn.disabled = true;
        btn.textContent = "Saving…";
        try {
          for (let i = 0; i < qs.length; i++) {
            const q = qs[i];
            const cEl = document.querySelector(`[data-ak-correct="${q.id}"]`);
            const aEl = document.querySelector(`[data-ak-alt="${q.id}"]`);
            const nEl = document.querySelector(`[data-ak-notes="${q.id}"]`);
            const nextKey = {
              ...(q.answerKey || {}),
              correctAnswer: cEl ? cEl.value.trim() : (q.answerKey?.correctAnswer || ""),
            };
            if (aEl) {
              nextKey.acceptedAnswers = aEl.value.split(",").map((s) => s.trim()).filter(Boolean).slice(0, 15);
            }
            if (nEl) {
              nextKey.gradingNotes = nEl.value.trim();
            }
            await saveQuestion(exam.id, { ...q, order: q.order ?? i, answerKey: nextKey });
          }
          await syncExamTotals(exam.id);
          await logEvent({ examId: exam.id, action: "answer_keys_saved", summary: `Updated answer keys for ${qs.length} questions in "${exam.title}".` });
          close();
          toast("Answer keys saved.");
          render();
        } catch (err) {
          toast(err?.message || "Could not save answer keys.", true);
          btn.disabled = false;
          btn.textContent = "Save All Answer Keys";
        }
      };
    },
    { wide: true }
  );
}

// ── Extraction & Grading Pipelines ───────────────────────────────────────────
async function runExtraction(examId, subId) {
  if (!state.questions.length) {
    toast("Add questions to this exam first.", true);
    return false;
  }
  const pages = await loadPaperPages(examId, subId).catch(() => []);
  if (!pages.length) {
    toast("No local paper images found in this browser.", true);
    return false;
  }

  state.busy = true;
  render();
  toast("Extracting answers with Gemini…");
  let succeeded = false;
  try {
    const data = await apiJson("/api/examlab/extract", {
      method: "POST",
      body: JSON.stringify({
        pages: pages.map((p) => ({ mimeType: p.mimeType, data: p.dataUrl })),
        questions: state.questions.map((q, i) => ({
          id: q.id,
          number: i + 1,
          section: q.section,
          type: q.type,
          prompt: q.prompt,
        })),
      }),
    });

    const existingResults = await listResults(examId, subId);
    const existingMap = new Map(existingResults.map((r) => [r.questionId, r]));
    let lowCount = 0;

    for (const ans of data.answers || []) {
      const prev = existingMap.get(ans.questionId);
      if (prev?.approved) continue; // Never overwrite approved question answers
      const q = state.questions.find((x) => x.id === ans.questionId);
      if (!q) continue;
      if (ans.confidence === "low") lowCount += 1;
      await saveResult(examId, subId, q.id, {
        extractedText: ans.extractedText || "",
        confidence: ans.confidence || "low",
        flagReason: ans.flagReason || "",
        suggestedScore: prev?.suggestedScore || 0,
        finalScore: prev?.finalScore || 0,
        maxPoints: q.maxPoints,
        gradingSource: prev?.gradingSource || "pending",
        feedback: prev?.feedback || "",
        teacherComment: prev?.teacherComment || "",
        criterionScores: prev?.criterionScores || [],
        keySnapshot: prev?.keySnapshot || {},
        approved: false,
      });
    }

    const sub = state.submissions.find((s) => s.id === subId);
    const patch = {
      status: sub?.status === "approved" ? "approved" : "extracted",
      lowConfidenceCount: lowCount,
      extractionNotes: data.overallNotes || "",
    };
    if (!sub?.studentName && data.detectedStudentName) {
      patch.detectedStudentName = data.detectedStudentName;
    }
    if (sub?.status !== "approved") {
      await updateSubmission(examId, subId, patch);
    }
    await logEvent({
      examId,
      submissionId: subId,
      action: "extracted",
      summary: `Extracted ${data.answers.length} answers (${lowCount} flagged low-confidence).`,
    });
    toast(`Extraction complete (${lowCount} flagged for review).`);
    succeeded = true;
  } catch (err) {
    toast(err.message || "Extraction failed.", true);
  } finally {
    state.busy = false;
    await loadExamDetails(examId);
    if (state.activeSubmissionId === subId) await loadActiveSubmission(subId);
    render();
  }
  return succeeded;
}

async function gradeSingleQuestion(examId, subId, q, existing) {
  const isObj = ["mcq", "true_false", "fill_blank", "short_answer"].includes(q.type);
  const text = existing?.extractedText || "";
  if (isObj) {
    const res = await apiJson("/api/examlab/grade-objective", {
      method: "POST",
      body: JSON.stringify({ question: q, studentText: text }),
    });
    await saveResult(examId, subId, q.id, {
      extractedText: text,
      confidence: existing?.confidence || "manual",
      flagReason: existing?.flagReason || "",
      suggestedScore: res.score,
      finalScore: res.score,
      maxPoints: q.maxPoints,
      gradingSource: "deterministic",
      feedback: res.feedback,
      teacherComment: existing?.teacherComment || "",
      criterionScores: [],
      keySnapshot: res.keySnapshot || {},
      approved: false,
    });
    return;
  }

  if (q.type === "open_ended") {
    const res = await apiJson("/api/examlab/grade-open", {
      method: "POST",
      body: JSON.stringify({ question: q, studentText: text }),
    });
    const combined = [
      res.feedback,
      res.contentFeedback ? `Content: ${res.contentFeedback}` : "",
      res.languageFeedback ? `Language: ${res.languageFeedback}` : "",
      res.howToFixErrors ? `How to fix errors: ${res.howToFixErrors}` : "",
    ].filter(Boolean).join("\n");
    await saveResult(examId, subId, q.id, {
      extractedText: text,
      confidence: existing?.confidence || res.confidence || "medium",
      flagReason: existing?.flagReason || "",
      suggestedScore: res.suggestedScore,
      finalScore: res.suggestedScore,
      maxPoints: q.maxPoints,
      gradingSource: "ai_open",
      feedback: combined,
      teacherComment: existing?.teacherComment || "",
      criterionScores: [],
      keySnapshot: res.keySnapshot || {},
      approved: false,
    });
    return;
  }

  if (q.type === "writing") {
    const res = await apiJson("/api/examlab/grade-writing", {
      method: "POST",
      body: JSON.stringify({ question: q, studentText: text }),
    });
    await saveResult(examId, subId, q.id, {
      extractedText: text,
      confidence: existing?.confidence || "medium",
      flagReason: existing?.flagReason || "",
      suggestedScore: res.suggestedScore,
      finalScore: res.suggestedScore,
      maxPoints: res.maxPoints || q.maxPoints,
      gradingSource: "ai_writing",
      feedback: res.feedback || "",
      teacherComment: existing?.teacherComment || "",
      criterionScores: res.criterionScores || [],
      keySnapshot: res.keySnapshot || {},
      approved: false,
    });
  }
}

async function runGrading(examId, subId) {
  const sub = state.submissions.find((s) => s.id === subId);
  if (sub?.status === "approved") {
    return toast("Unlock this approved paper before re-running grading.", true);
  }
  state.busy = true;
  render();
  toast("Running deterministic & AI grading…");
  try {
    const existingResults = await listResults(examId, subId);
    const map = new Map(existingResults.map((r) => [r.questionId, r]));
    let gradedCount = 0;

    for (const q of state.questions) {
      const prev = map.get(q.id);
      if (prev?.approved) continue; // Never overwrite approved grades
      await gradeSingleQuestion(examId, subId, q, prev);
      gradedCount += 1;
    }

    await recomputeSubmissionTotals(examId, subId, "suggested");
    await logEvent({ examId, submissionId: subId, action: "graded", summary: `Graded ${gradedCount} question(s) as suggestions.` });
    toast(`Suggested grades ready (${gradedCount} questions).`);
  } catch (err) {
    toast(err.message || "Grading failed.", true);
  } finally {
    state.busy = false;
    await loadExamDetails(examId);
    if (state.activeSubmissionId === subId) await loadActiveSubmission(subId);
    render();
  }
}

async function recomputeSubmissionTotals(examId, subId, nextStatus = null) {
  const results = await listResults(examId, subId);
  const totalSuggested = round2(results.reduce((s, r) => s + (Number(r.suggestedScore) || 0), 0));
  const totalFinal = round2(results.reduce((s, r) => s + (Number(r.finalScore) || 0), 0));
  const maxPoints = round2(state.questions.reduce((s, q) => s + (Number(q.maxPoints) || 0), 0));
  const lowConfidenceCount = results.filter((r) => r.confidence === "low").length;
  const patch = { totalSuggested, totalFinal, maxPoints, lowConfidenceCount };
  if (nextStatus) patch.status = nextStatus;
  if (nextStatus === "approved") patch.approvedAt = new Date().toISOString();
  await updateSubmission(examId, subId, patch);
}

// 4. Side-by-Side Review & Approve
function renderReview(root) {
  const exam = state.exams.find((e) => e.id === state.activeExamId);
  const sub = state.submissions.find((s) => s.id === state.activeSubmissionId);
  const resMap = new Map(state.results.map((r) => [r.questionId, r]));

  if (!exam) {
    root.innerHTML = `<div class="el-panel el-empty"><p>No exams available to review yet.</p><button class="el-btn el-btn-primary" id="rvNewExam">Create Exam</button></div>`;
    $("rvNewExam")?.addEventListener("click", () => openExamModal());
    return;
  }

  const page = state.paperPages[state.paperPageIdx];
  const isApproved = sub?.status === "approved";

  root.innerHTML = `
    <div class="el-panel" style="margin-bottom:16px;">
      <div class="el-panel-head" style="margin-bottom:0;">
        <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
          ${examSelectHtml("revExamSel")}
          ${state.submissions.length ? `
            <select id="revSubSel" class="el-select" style="width:auto;min-width:220px;">
              ${state.submissions.map((s) => `<option value="${esc(s.id)}" ${s.id === state.activeSubmissionId ? "selected" : ""}>${esc(s.studentName || s.detectedStudentName || "Unassigned")} — ${statusLabel(s.status)}</option>`).join("")}
            </select>
          ` : ""}
        </div>
        ${sub ? `
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button type="button" class="el-btn el-btn-sm" id="revExtractBtn" ${!state.paperPages.length || isApproved || state.busy ? "disabled" : ""}>Extract</button>
            <button type="button" class="el-btn el-btn-sm" id="revGradeBtn" ${isApproved || state.busy ? "disabled" : ""}>Run Grading</button>
            <button type="button" class="el-btn el-btn-sm" id="revPaperFeedbackBtn" ${!state.questions.length || state.busy ? "disabled" : ""}>AI Feedback</button>
            ${isApproved
              ? `<button type="button" class="el-btn el-btn-sm" id="revUnlockBtn">Unlock to Edit</button>`
              : `<button type="button" class="el-btn el-btn-primary el-btn-sm" id="revApproveBtn">Approve Paper</button>`}
          </div>
        ` : ""}
      </div>
    </div>

    ${!sub ? `
      <div class="el-panel el-empty">
        <p>No submissions queued for this exam yet.</p>
        <button type="button" class="el-btn el-btn-primary" id="revGoUpload">Go to Upload &amp; Queue</button>
      </div>
    ` : `
      <div class="el-review-split">
        <!-- Left: Multi-page Original Paper Viewer -->
        <div class="el-paper-pane">
          <div class="el-paper-toolbar">
            <span class="el-subtle">${state.paperPages.length ? `Page ${state.paperPageIdx + 1} of ${state.paperPages.length}` : "No paper attached"}</span>
            ${state.paperPages.length ? `
              <div style="display:flex;gap:4px;">
                <button type="button" class="el-btn el-btn-sm" id="pgPrev" ${state.paperPageIdx <= 0 ? "disabled" : ""}>←</button>
                <button type="button" class="el-btn el-btn-sm" id="pgNext" ${state.paperPageIdx >= state.paperPages.length - 1 ? "disabled" : ""}>→</button>
                <button type="button" class="el-btn el-btn-sm" id="pgZoomOut">−</button>
                <button type="button" class="el-btn el-btn-sm" id="pgZoomIn">+</button>
                <button type="button" class="el-btn el-btn-sm" id="pgRotate">↻</button>
              </div>
            ` : ""}
          </div>
          <div class="el-paper-canvas">
            ${!page ? `<p class="el-muted" style="text-align:center;">No local paper image available.<br><span class="el-subtle">Manual answer entry works normally on the right.</span></p>`
              : page.mimeType === "application/pdf"
                ? `<iframe src="${page.dataUrl}" title="Uploaded PDF"></iframe>`
                : `<img src="${page.dataUrl}" alt="Exam paper page ${state.paperPageIdx + 1}" style="transform:scale(${state.paperZoom}) rotate(${state.paperRotate}deg);">`}
          </div>
        </div>

        <!-- Right: Student Assignment, Extracted Answers & Teacher Grading -->
        <div>
          <div class="el-panel" style="margin-bottom:14px;">
            <div class="el-grid-2" style="align-items:end;margin-bottom:12px;">
              <div class="el-field">
                <label for="revStudentAssign">Assigned student</label>
                <select id="revStudentAssign" class="el-select" ${isApproved ? "disabled" : ""}>
                  <option value="">Unassigned${sub.detectedStudentName ? ` (Detected: ${esc(sub.detectedStudentName)})` : ""}</option>
                  ${state.students.map((s) => `<option value="${esc(s.id)}" ${s.id === sub.studentId ? "selected" : ""}>${esc(s.name)}</option>`).join("")}
                </select>
              </div>
              <div style="display:flex;justify-content:space-between;align-items:center;padding:8px 12px;border-radius:10px;background:var(--el-surface-2);">
                <span class="el-subtle"><span class="el-state is-${esc(sub.status)}">${esc(statusLabel(sub.status))}</span></span>
                <span class="mono" style="font-size:18px;font-weight:700;">${round2(sub.totalFinal)} / ${round2(sub.maxPoints || exam.totalPoints)}</span>
              </div>
            </div>
            <div class="el-field">
              <label for="revTeacherNote">Overall paper note &amp; constructive feedback</label>
              <div style="display:flex;gap:8px;align-items:flex-start;">
                <textarea id="revTeacherNote" rows="3" class="el-textarea" style="min-height:72px;" dir="auto" placeholder="Overall feedback and suggestions for the student…" ${isApproved ? "disabled" : ""}>${esc(sub.teacherNote || "")}</textarea>
                <button type="button" class="el-btn el-btn-sm" id="saveSubNoteBtn" ${isApproved ? "disabled" : ""}>Save</button>
              </div>
            </div>
            ${(() => {
              const pf = state.paperFeedbackBySub[sub.id];
              if (!pf) return "";
              const fixes = Array.isArray(pf.errorFixes) ? pf.errorFixes : [];
              return `<div id="paperFeedbackBox" class="el-feedback-box">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
                  <strong style="font-size:14px;">AI Constructive Feedback &amp; Error Fixes</strong>
                  ${!isApproved ? `<button type="button" class="el-btn el-btn-sm" id="usePaperFeedbackBtn">Use as Paper Note</button>` : ""}
                </div>
                ${pf.constructiveFeedback ? `<p style="margin:0;font-size:13.5px;white-space:pre-wrap;line-height:1.5;" dir="auto">${esc(pf.constructiveFeedback)}</p>` : ""}
                ${pf.strengths ? `<p class="el-subtle" style="margin:0;white-space:pre-wrap;line-height:1.5;" dir="auto"><strong>Strengths:</strong> ${esc(pf.strengths)}</p>` : ""}
                ${fixes.length ? `
                  <div class="el-error-fix-list">
                    <strong style="font-size:12.5px;">How to fix the errors:</strong>
                    ${fixes.map((f) => `<div class="el-error-fix-item" dir="auto">
                      <strong>${esc(f.questionLabel || "Error")}:</strong> ${esc(f.errorFound)}<br>
                      <span class="el-subtle"><strong>Fix:</strong> ${esc(f.howToFix)}</span>
                    </div>`).join("")}
                  </div>
                ` : ""}
                ${pf.nextSteps ? `<p class="el-subtle" style="margin:0;white-space:pre-wrap;line-height:1.5;" dir="auto"><strong>Next steps:</strong> ${esc(pf.nextSteps)}</p>` : ""}
              </div>`;
            })()}
          </div>

          ${state.questions.map((q, idx) => {
            const r = resMap.get(q.id) || {
              extractedText: "",
              confidence: "manual",
              flagReason: "",
              suggestedScore: 0,
              finalScore: 0,
              gradingSource: "pending",
              feedback: "",
              teacherComment: "",
              criterionScores: [],
              approved: false,
            };
            const qLocked = isApproved || r.approved;
            const flagged = r.confidence === "low";
            return `<div class="el-q-review ${qLocked ? "is-approved" : ""} ${flagged && !qLocked ? "is-flagged" : ""}">
              <div class="el-q-head">
                <div style="flex:1;min-width:0;">
                  <span class="el-subtle">
                    <span class="mono">Q${idx + 1}</span> · ${esc(q.section)} · ${esc(questionTypeLabel(q.type))} ·
                    <span class="el-state is-${esc(r.confidence)}">${esc(r.confidence === "low" ? "Low confidence — check paper" : r.confidence)}</span>
                    ${r.gradingSource !== "pending" ? ` · ${esc(r.gradingSource.replace("_", " "))}` : ""}
                  </span>
                  <p class="el-q-prompt" dir="auto">${esc(q.prompt)}</p>
                  ${r.flagReason ? `<p class="el-subtle" style="color:var(--el-warn);margin:4px 0 0;" dir="auto">${esc(r.flagReason)}</p>` : ""}
                </div>
                <span class="mono" style="font-size:13px;color:var(--el-subtle);white-space:nowrap;">Max ${round2(q.maxPoints)}</span>
              </div>

              <div class="el-field" style="margin-bottom:8px;">
                <label>Extracted / student answer</label>
                <textarea class="el-textarea" style="min-height:58px;" dir="auto" data-ans="${esc(q.id)}" ${qLocked ? "disabled" : ""}>${esc(r.extractedText || "")}</textarea>
              </div>

              ${r.criterionScores && r.criterionScores.length ? `
                <div style="margin:8px 0;padding:6px 10px;border-radius:9px;background:var(--el-bg);border:1px solid var(--el-line);">
                  ${r.criterionScores.map((c) => {
                    const band = c.band || getScoreBandClient(c.score, c.maxPoints);
                    return `
                    <div class="el-crit-row">
                      <div><strong>${esc(c.name)}</strong><br><span class="el-subtle" dir="auto">${esc(c.rationale || "")}</span></div>
                      <div style="text-align:right;white-space:nowrap;">
                        <span class="mono" style="font-weight:600;">${round2(c.score)} / ${round2(c.maxPoints)}</span>
                        <div class="el-subtle" style="font-size:11.5px;">${esc(band)}</div>
                      </div>
                    </div>`;
                  }).join("")}
                </div>
              ` : ""}

              ${r.feedback ? `<p class="el-feedback-note" style="white-space:pre-wrap;" dir="auto"><strong>Constructive feedback:</strong> ${esc(r.feedback)}</p>` : ""}

              <div style="display:grid;grid-template-columns:110px minmax(0,1fr);gap:8px;margin-top:10px;align-items:end;">
                <div class="el-field">
                  <label>Final score</label>
                  <input type="number" step="0.25" min="0" max="${round2(q.maxPoints)}" class="el-input mono" data-score="${esc(q.id)}" value="${round2(r.finalScore)}" ${qLocked ? "disabled" : ""}>
                </div>
                <div class="el-field">
                  <label>Teacher comment</label>
                  <input class="el-input" dir="auto" data-comment="${esc(q.id)}" value="${esc(r.teacherComment || "")}" placeholder="Optional note…" ${qLocked ? "disabled" : ""}>
                </div>
              </div>

              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:10px;flex-wrap:wrap;">
                <span class="el-subtle">Suggested: <span class="mono">${round2(r.suggestedScore)}</span> / ${round2(q.maxPoints)}</span>
                <div style="display:flex;gap:6px;">
                  ${qLocked ? `
                    ${!isApproved ? `<button type="button" class="el-btn el-btn-sm" data-unlock-q="${esc(q.id)}">Unlock</button>` : `<span class="el-state is-approved">Locked</span>`}
                  ` : `
                    <button type="button" class="el-btn el-btn-sm" data-regrade-q="${esc(q.id)}" ${state.busy ? "disabled" : ""}>Grade</button>
                    <button type="button" class="el-btn el-btn-sm" data-save-q="${esc(q.id)}">Save</button>
                    <button type="button" class="el-btn el-btn-primary el-btn-sm" data-approve-q="${esc(q.id)}">Approve</button>
                  `}
                </div>
              </div>
            </div>`;
          }).join("")}
        </div>
      </div>
    `}
  `;

  $("revExamSel")?.addEventListener("change", (ev) => goTo("review", { examId: ev.target.value }));
  $("revSubSel")?.addEventListener("change", (ev) => goTo("review", { submissionId: ev.target.value }));
  $("revGoUpload")?.addEventListener("click", () => goTo("upload", { examId: exam.id }));

  $("pgPrev")?.addEventListener("click", () => { state.paperPageIdx = Math.max(0, state.paperPageIdx - 1); render(); });
  $("pgNext")?.addEventListener("click", () => { state.paperPageIdx = Math.min(state.paperPages.length - 1, state.paperPageIdx + 1); render(); });
  $("pgZoomIn")?.addEventListener("click", () => { state.paperZoom = Math.min(3, round2(state.paperZoom + 0.25)); render(); });
  $("pgZoomOut")?.addEventListener("click", () => { state.paperZoom = Math.max(0.5, round2(state.paperZoom - 0.25)); render(); });
  $("pgRotate")?.addEventListener("click", () => { state.paperRotate = (state.paperRotate + 90) % 360; render(); });

  $("revExtractBtn")?.addEventListener("click", () => runExtraction(exam.id, sub.id));
  $("revGradeBtn")?.addEventListener("click", () => runGrading(exam.id, sub.id));

  $("revPaperFeedbackBtn")?.addEventListener("click", async () => {
    if (!state.questions.length) return;
    try {
      state.busy = true;
      render();
      toast("Analyzing exam paper for constructive feedback…");
      const items = state.questions.map((q) => {
        const r = resMap.get(q.id);
        const ansEl = root.querySelector(`[data-ans="${q.id}"]`);
        const scoreEl = root.querySelector(`[data-score="${q.id}"]`);
        return {
          section: q.section,
          type: q.type,
          prompt: q.prompt,
          maxPoints: q.maxPoints,
          correctAnswer: q.answerKey?.correctAnswer || "",
          studentAnswer: ansEl ? ansEl.value : (r?.extractedText || ""),
          finalScore: scoreEl ? Number(scoreEl.value) || 0 : (r?.finalScore || 0),
          note: r?.feedback || r?.teacherComment || "",
        };
      });
      const fb = await apiJson("/api/examlab/paper-feedback", {
        method: "POST",
        body: JSON.stringify({
          examTitle: exam.title,
          studentName: sub.studentName || sub.detectedStudentName || "the student",
          items,
        }),
      });
      state.paperFeedbackBySub[sub.id] = {
        constructiveFeedback: fb.constructiveFeedback || "",
        strengths: fb.strengths || "",
        errorFixes: Array.isArray(fb.errorFixes) ? fb.errorFixes : [],
        nextSteps: fb.nextSteps || "",
      };
      toast("Constructive feedback ready.");
    } catch (err) {
      toast(err?.message || "Could not generate constructive feedback.", true);
    } finally {
      state.busy = false;
      render();
    }
  });

  $("usePaperFeedbackBtn")?.addEventListener("click", async () => {
    const pf = state.paperFeedbackBySub[sub.id];
    if (!pf) return;
    const fixes = (pf.errorFixes || []).map((f) => `- ${f.questionLabel}: ${f.errorFound} -> Fix: ${f.howToFix}`).join("\n");
    const noteText = [
      pf.constructiveFeedback,
      pf.strengths ? `Strengths: ${pf.strengths}` : "",
      fixes ? `How to fix errors:\n${fixes}` : "",
      pf.nextSteps ? `Next steps: ${pf.nextSteps}` : "",
    ].filter(Boolean).join("\n\n").slice(0, 2000);
    const noteEl = $("revTeacherNote");
    if (noteEl) noteEl.value = noteText;
    try {
      await updateSubmission(exam.id, sub.id, { teacherNote: noteText });
      await loadExamDetails(exam.id);
      toast("Feedback saved to overall paper note.");
    } catch (err) {
      toast(err?.message || "Could not save paper note.", true);
    }
  });

  $("revStudentAssign")?.addEventListener("change", async (ev) => {
    const sid = ev.target.value;
    await updateSubmission(exam.id, sub.id, { studentId: sid, studentName: studentNameById(sid) });
    await loadExamDetails(exam.id);
    toast("Student assignment updated.");
    render();
  });

  $("saveSubNoteBtn")?.addEventListener("click", async () => {
    try {
      await updateSubmission(exam.id, sub.id, { teacherNote: $("revTeacherNote").value.trim() });
      await loadExamDetails(exam.id);
      toast("Paper note saved.");
    } catch (err) {
      toast(err?.message || "Could not save paper note.", true);
    }
  });

  $("revApproveBtn")?.addEventListener("click", async () => {
    try {
      // Save current edits and approve all unapproved questions + lock paper
      for (const q of state.questions) {
        const r = resMap.get(q.id);
        if (r?.approved) continue;
        const ansEl = root.querySelector(`[data-ans="${q.id}"]`);
        const scoreEl = root.querySelector(`[data-score="${q.id}"]`);
        const comEl = root.querySelector(`[data-comment="${q.id}"]`);
        await saveResult(exam.id, sub.id, q.id, {
          extractedText: ansEl ? ansEl.value : (r?.extractedText || ""),
          confidence: r?.confidence || "manual",
          flagReason: r?.flagReason || "",
          suggestedScore: r?.suggestedScore || 0,
          finalScore: scoreEl ? Number(scoreEl.value) || 0 : (r?.finalScore || 0),
          maxPoints: q.maxPoints,
          gradingSource: r?.gradingSource || "teacher",
          feedback: r?.feedback || "",
          teacherComment: comEl ? comEl.value : (r?.teacherComment || ""),
          criterionScores: r?.criterionScores || [],
          keySnapshot: r?.keySnapshot || {},
          approved: true,
        });
      }
      await recomputeSubmissionTotals(exam.id, sub.id, "approved");
      await logEvent({ examId: exam.id, submissionId: sub.id, action: "approved", summary: `Approved paper for ${sub.studentName || sub.detectedStudentName || "Unassigned"}.` });
      toast("Paper approved and locked.");
      await loadExamDetails(exam.id);
      await loadActiveSubmission(sub.id);
      render();
    } catch (err) {
      toast(err?.message || "Could not approve paper.", true);
    }
  });

  $("revUnlockBtn")?.addEventListener("click", async () => {
    try {
      await updateSubmission(exam.id, sub.id, { status: "suggested", approvedAt: null });
      await logEvent({ examId: exam.id, submissionId: sub.id, action: "unlocked", summary: `Unlocked paper for ${sub.studentName || sub.detectedStudentName || "Unassigned"}.` });
      toast("Paper unlocked for editing.");
      await loadExamDetails(exam.id);
      await loadActiveSubmission(sub.id);
      render();
    } catch (err) {
      toast(err?.message || "Could not unlock paper.", true);
    }
  });

  root.querySelectorAll("[data-save-q]").forEach((btn) => {
    btn.onclick = async () => {
      try {
        const qid = btn.dataset.saveQ;
        const q = state.questions.find((x) => x.id === qid);
        const r = resMap.get(qid);
        const finalScore = Math.max(0, Math.min(q.maxPoints, Number(root.querySelector(`[data-score="${qid}"]`).value) || 0));
        await saveResult(exam.id, sub.id, qid, {
          extractedText: root.querySelector(`[data-ans="${qid}"]`).value,
          confidence: r?.confidence || "manual",
          flagReason: r?.flagReason || "",
          suggestedScore: r?.suggestedScore || 0,
          finalScore,
          maxPoints: q.maxPoints,
          gradingSource: finalScore !== (r?.suggestedScore || 0) ? "teacher" : (r?.gradingSource || "teacher"),
          feedback: r?.feedback || "",
          teacherComment: root.querySelector(`[data-comment="${qid}"]`).value,
          criterionScores: r?.criterionScores || [],
          keySnapshot: r?.keySnapshot || {},
          approved: false,
        });
        await recomputeSubmissionTotals(exam.id, sub.id);
        await loadExamDetails(exam.id);
        await loadActiveSubmission(sub.id);
        toast("Question saved.");
        render();
      } catch (err) {
        toast(err?.message || "Could not save question.", true);
      }
    };
  });

  root.querySelectorAll("[data-approve-q]").forEach((btn) => {
    btn.onclick = async () => {
      try {
        const qid = btn.dataset.approveQ;
        const q = state.questions.find((x) => x.id === qid);
        const r = resMap.get(qid);
        const finalScore = Math.max(0, Math.min(q.maxPoints, Number(root.querySelector(`[data-score="${qid}"]`).value) || 0));
        await saveResult(exam.id, sub.id, qid, {
          extractedText: root.querySelector(`[data-ans="${qid}"]`).value,
          confidence: r?.confidence || "manual",
          flagReason: r?.flagReason || "",
          suggestedScore: r?.suggestedScore || 0,
          finalScore,
          maxPoints: q.maxPoints,
          gradingSource: r?.gradingSource || "teacher",
          feedback: r?.feedback || "",
          teacherComment: root.querySelector(`[data-comment="${qid}"]`).value,
          criterionScores: r?.criterionScores || [],
          keySnapshot: r?.keySnapshot || {},
          approved: true,
        });
        await recomputeSubmissionTotals(exam.id, sub.id);
        await loadExamDetails(exam.id);
        await loadActiveSubmission(sub.id);
        toast("Question approved.");
        render();
      } catch (err) {
        toast(err?.message || "Could not approve question.", true);
      }
    };
  });

  root.querySelectorAll("[data-unlock-q]").forEach((btn) => {
    btn.onclick = async () => {
      try {
        await unlockResult(exam.id, sub.id, btn.dataset.unlockQ);
        await loadActiveSubmission(sub.id);
        toast("Question unlocked.");
        render();
      } catch (err) {
        toast(err?.message || "Could not unlock question.", true);
      }
    };
  });

  root.querySelectorAll("[data-regrade-q]").forEach((btn) => {
    btn.onclick = async () => {
      const qid = btn.dataset.regradeQ;
      const q = state.questions.find((x) => x.id === qid);
      const r = resMap.get(qid);
      const ansText = root.querySelector(`[data-ans="${qid}"]`).value;
      try {
        state.busy = true;
        render();
        await gradeSingleQuestion(exam.id, sub.id, q, { ...r, extractedText: ansText });
        await recomputeSubmissionTotals(exam.id, sub.id, sub.status === "approved" ? null : "suggested");
        toast("Question re-graded.");
      } catch (err) {
        toast(err.message || "Could not grade question.", true);
      } finally {
        state.busy = false;
        await loadExamDetails(exam.id);
        await loadActiveSubmission(sub.id);
        render();
      }
    };
  });
}

// 5. Students & Classes
function renderStudents(root) {
  root.innerHTML = `
    <div class="el-grid-2" style="margin-bottom:20px;align-items:start;">
      <div class="el-panel">
        <div class="el-panel-head">
          <h2 class="el-panel-title">Classes</h2>
          <button type="button" class="el-btn el-btn-sm el-btn-primary" id="addClassBtn">Add Class</button>
        </div>
        ${state.classes.length ? `
          <div class="el-table-wrap">
            <table class="el-table">
              <tbody>
                ${state.classes.map((c) => `<tr>
                  <td dir="auto"><strong>${esc(c.name)}</strong><br><span class="el-subtle">${esc(c.level || "")}${c.schedule ? ` · ${esc(c.schedule)}` : ""}</span></td>
                  <td style="text-align:right;white-space:nowrap;">
                    <button type="button" class="el-btn el-btn-sm el-btn-danger" data-del-cls="${esc(c.id)}">Delete</button>
                  </td>
                </tr>`).join("")}
              </tbody>
            </table>
          </div>
        ` : `<p class="el-muted" style="margin:0;">Create classes to organize your ExamLab students.</p>`}
      </div>

      <div class="el-panel">
        <div class="el-panel-head">
          <h2 class="el-panel-title">Students (${state.students.length})</h2>
          <div style="display:flex;gap:6px;">
            <button type="button" class="el-btn el-btn-sm" id="importCsvBtn">Import CSV</button>
            <button type="button" class="el-btn el-btn-sm el-btn-primary" id="addStudentBtn">Add Student</button>
          </div>
        </div>
        ${state.students.length ? `
          <div class="el-table-wrap">
            <table class="el-table">
              <thead>
                <tr><th>Name</th><th>Code</th><th>Class</th><th></th></tr>
              </thead>
              <tbody>
                ${state.students.map((s) => `<tr>
                  <td dir="auto"><strong>${esc(s.name)}</strong>${s.email ? `<br><span class="el-subtle">${esc(s.email)}</span>` : ""}</td>
                  <td class="mono">${esc(s.studentCode || "—")}</td>
                  <td dir="auto">${esc(classNameById(s.classId))}</td>
                  <td style="text-align:right;white-space:nowrap;">
                    <button type="button" class="el-btn el-btn-sm el-btn-danger" data-del-stu="${esc(s.id)}">Delete</button>
                  </td>
                </tr>`).join("")}
              </tbody>
            </table>
          </div>
        ` : `<p class="el-muted" style="margin:0;">Separate ExamLab roster — add students individually or import CSV.</p>`}
      </div>
    </div>
  `;

  $("addClassBtn")?.addEventListener("click", () => {
    openModal("Add Class", `
      <form id="clsForm" style="display:flex;flex-direction:column;gap:12px;">
        <div class="el-field"><label>Class name</label><input id="clsName" class="el-input" required dir="auto" placeholder="e.g. Starter A — Mon/Wed"></div>
        <div class="el-grid-2">
          <div class="el-field"><label>Level</label><input id="clsLevel" class="el-input" value="CEFR A1"></div>
          <div class="el-field"><label>Schedule</label><input id="clsSched" class="el-input" placeholder="16:00–17:30"></div>
        </div>
        <button type="submit" class="el-btn el-btn-primary">Save Class</button>
      </form>`,
      (close) => {
        $("clsForm").onsubmit = async (ev) => {
          ev.preventDefault();
          await saveClass({ name: $("clsName").value, level: $("clsLevel").value, schedule: $("clsSched").value });
          close();
          toast("Class added.");
          await loadCoreData();
          render();
        };
      }
    );
  });

  $("addStudentBtn")?.addEventListener("click", () => {
    openModal("Add Student", `
      <form id="stuForm" style="display:flex;flex-direction:column;gap:12px;">
        <div class="el-field"><label>Full name (English or Persian)</label><input id="stuName" class="el-input" required dir="auto"></div>
        <div class="el-grid-2">
          <div class="el-field"><label>Student code</label><input id="stuCode" class="el-input" placeholder="Optional"></div>
          <div class="el-field"><label>Class</label>
            <select id="stuClass" class="el-select">
              <option value="">None</option>
              ${state.classes.map((c) => `<option value="${esc(c.id)}">${esc(c.name)}</option>`).join("")}
            </select>
          </div>
        </div>
        <div class="el-field"><label>Email (optional)</label><input id="stuEmail" type="email" class="el-input"></div>
        <div class="el-field"><label>Notes (optional)</label><input id="stuNotes" class="el-input" dir="auto"></div>
        <button type="submit" class="el-btn el-btn-primary">Save Student</button>
      </form>`,
      (close) => {
        $("stuForm").onsubmit = async (ev) => {
          ev.preventDefault();
          await saveStudent({
            name: $("stuName").value,
            studentCode: $("stuCode").value,
            classId: $("stuClass").value,
            email: $("stuEmail").value,
            notes: $("stuNotes").value,
          });
          close();
          toast("Student added.");
          await loadCoreData();
          render();
        };
      }
    );
  });

  $("importCsvBtn")?.addEventListener("click", () => {
    openModal("Import Students (CSV)", `
      <p class="el-subtle" style="margin-top:0;">One student per line: <code>Name,Code,Email</code></p>
      <textarea id="csvText" class="el-textarea" style="min-height:140px;" dir="auto" placeholder="Ali Rezaei,101,ali@example.com&#10;Sara Karimi,102,"></textarea>
      <div style="margin-top:10px;display:flex;gap:8px;align-items:center;">
        <select id="csvClass" class="el-select" style="flex:1;">
          <option value="">No class assigned</option>
          ${state.classes.map((c) => `<option value="${esc(c.id)}">${esc(c.name)}</option>`).join("")}
        </select>
        <button type="button" class="el-btn el-btn-primary" id="doCsvImport">Import</button>
      </div>`,
      (close) => {
        $("doCsvImport").onclick = async () => {
          const lines = $("csvText").value.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
          const classId = $("csvClass").value;
          let count = 0;
          for (const line of lines.slice(0, 100)) {
            const [name, studentCode = "", email = ""] = line.split(",").map((p) => p.trim());
            if (!name) continue;
            await saveStudent({ name, studentCode, email, classId, notes: "" });
            count += 1;
          }
          close();
          toast(`Imported ${count} students.`);
          await loadCoreData();
          render();
        };
      }
    );
  });

  root.querySelectorAll("[data-del-cls]").forEach((b) => {
    b.onclick = async () => {
      if (!confirm("Delete this class?")) return;
      await deleteClass(b.dataset.delCls);
      await loadCoreData();
      toast("Class deleted.");
      render();
    };
  });
  root.querySelectorAll("[data-del-stu]").forEach((b) => {
    b.onclick = async () => {
      if (!confirm("Delete this student?")) return;
      await deleteStudent(b.dataset.delStu);
      await loadCoreData();
      toast("Student deleted.");
      render();
    };
  });
}

// 6. Reports & Analytics
function renderReports(root) {
  const exam = state.exams.find((e) => e.id === state.activeExamId);
  if (!exam) {
    root.innerHTML = `<div class="el-panel el-empty"><p>Create an exam first to view analytics and export reports.</p></div>`;
    return;
  }

  const subs = state.submissions;
  const maxPts = round2(exam.totalPoints || 0);
  const pcts = subs.map((s) => {
    const denom = Number(s.maxPoints || maxPts);
    return denom > 0 ? ((Number(s.totalFinal) || 0) / denom) * 100 : 0;
  });
  const avg = pcts.length ? round2(pcts.reduce((a, b) => a + b, 0) / pcts.length) : 0;
  const high = pcts.length ? round2(Math.max(...pcts)) : 0;
  const approvedCount = subs.filter((s) => s.status === "approved").length;

  const bands = [
    { label: "90–100%", count: pcts.filter((p) => p >= 90).length },
    { label: "80–89%", count: pcts.filter((p) => p >= 80 && p < 90).length },
    { label: "70–79%", count: pcts.filter((p) => p >= 70 && p < 80).length },
    { label: "60–69%", count: pcts.filter((p) => p >= 60 && p < 70).length },
    { label: "Below 60%", count: pcts.filter((p) => p < 60).length },
  ];

  root.innerHTML = `
    <div class="el-panel el-no-print" style="margin-bottom:18px;">
      <div class="el-panel-head" style="margin-bottom:0;">
        ${examSelectHtml("repExamSel")}
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button type="button" class="el-btn el-btn-sm" id="expCsvBtn">Export CSV</button>
          <button type="button" class="el-btn el-btn-sm" id="expPrintBtn">Print / PDF</button>
          <button type="button" class="el-btn el-btn-primary el-btn-sm" id="expXlsxBtn">Export Excel (.xlsx)</button>
        </div>
      </div>
    </div>

    <div class="el-kpi-grid">
      <div class="el-kpi"><p class="el-kpi-label">Submissions</p><p class="el-kpi-val">${subs.length}</p></div>
      <div class="el-kpi"><p class="el-kpi-label">Class Average</p><p class="el-kpi-val">${avg}%</p></div>
      <div class="el-kpi"><p class="el-kpi-label">Highest Score</p><p class="el-kpi-val">${high}%</p></div>
      <div class="el-kpi"><p class="el-kpi-label">Approved</p><p class="el-kpi-val">${approvedCount}/${subs.length}</p></div>
    </div>

    <div class="el-panel" style="margin-bottom:18px;">
      <h2 class="el-panel-title" style="margin-bottom:14px;">Score distribution — ${esc(exam.title)}</h2>
      ${bands.map((b) => {
        const w = subs.length ? Math.round((b.count / subs.length) * 100) : 0;
        return `<div class="el-bar-row">
          <span class="mono">${esc(b.label)}</span>
          <div class="el-bar-track"><div class="el-bar-fill" style="width:${w}%;"></div></div>
          <span class="mono" style="text-align:right;">${b.count} (${w}%)</span>
        </div>`;
      }).join("")}
    </div>

    <div class="el-panel">
      <h2 class="el-panel-title" style="margin-bottom:14px;">Student results</h2>
      ${subs.length ? `
        <div class="el-table-wrap">
          <table class="el-table">
            <thead>
              <tr><th>Student</th><th>Status</th><th class="num">Suggested</th><th class="num">Final</th><th class="num">%</th><th>Note</th></tr>
            </thead>
            <tbody>
              ${subs.map((s) => {
                const d = Number(s.maxPoints || maxPts);
                const pct = d > 0 ? round2((Number(s.totalFinal || 0) / d) * 100) + "%" : "—";
                return `<tr>
                  <td dir="auto"><strong>${esc(s.studentName || s.detectedStudentName || "Unassigned")}</strong></td>
                  <td><span class="el-state is-${esc(s.status)}">${esc(statusLabel(s.status))}</span></td>
                  <td class="num">${round2(s.totalSuggested || 0)}</td>
                  <td class="num"><strong>${round2(s.totalFinal || 0)}</strong> / ${round2(d)}</td>
                  <td class="num">${pct}</td>
                  <td dir="auto" class="el-subtle">${esc(s.teacherNote || "")}</td>
                </tr>`;
              }).join("")}
            </tbody>
          </table>
        </div>
      ` : `<p class="el-muted" style="margin:0;">No submissions graded for this exam yet.</p>`}
    </div>
  `;

  $("repExamSel")?.addEventListener("change", (ev) => goTo("reports", { examId: ev.target.value }));
  $("expPrintBtn")?.addEventListener("click", () => window.print());

  $("expCsvBtn")?.addEventListener("click", () => {
    const csvCell = (v) => `"${String(v ?? "").replace(/^[=+\-@\t\r]/, "'$&").replace(/"/g, '""')}"`;
    const rows = [["Student", "Status", "Suggested", "Final", "Max", "Teacher Note"]];
    subs.forEach((s) => rows.push([
      s.studentName || s.detectedStudentName || "Unassigned",
      s.status,
      round2(s.totalSuggested),
      round2(s.totalFinal),
      round2(s.maxPoints || maxPts),
      s.teacherNote || "",
    ]));
    const blob = new Blob([rows.map((r) => r.map(csvCell).join(",")).join("\n")], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${(exam.title || "examlab").replace(/[^a-z0-9]+/gi, "-")}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  });

  $("expXlsxBtn")?.addEventListener("click", async () => {
    try {
      toast("Generating Excel report…");
      const enriched = await Promise.all(
        subs.map(async (s) => ({
          ...s,
          results: await listResults(exam.id, s.id),
        }))
      );
      const res = await fetch(apiUrl("/api/examlab/export-xlsx"), {
        method: "POST",
        headers: getAuthHeaders({ "Content-Type": "application/json" }),
        body: JSON.stringify({ exam, questions: state.questions, submissions: enriched }),
      });
      if (!res.ok) throw new Error("Export failed.");
      const blob = await res.blob();
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `${(exam.title || "examlab").replace(/[^a-z0-9]+/gi, "-")}.xlsx`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 5000);
      toast("Excel report downloaded.");
    } catch (err) {
      toast(err.message || "Could not export Excel.", true);
    }
  });
}

// 7. Teachers Management (Owner only)
function renderTeachers(root) {
  const activeCount = state.teachers.filter((t) => t.active).length;
  root.innerHTML = `
    <div class="el-panel" style="margin-bottom:20px;">
      <div class="el-panel-head" style="margin-bottom:8px;">
        <div>
          <h2 class="el-panel-title">Teacher accounts</h2>
          <p class="el-subtle" style="margin:4px 0 0;">Each teacher signs in with their own email and password on the <strong>Teacher</strong> tab. Their exams, answer keys, students, and grades stay private to their account, and they never receive site-wide Admin access.</p>
        </div>
        <button type="button" class="el-btn el-btn-primary el-btn-sm" id="addTeacherBtn">Add Teacher</button>
      </div>
      <div class="el-subtle">${state.teachers.length} total · ${activeCount} active</div>
    </div>

    ${state.teachersError ? `
      <div class="el-panel" style="border-color:color-mix(in srgb, var(--el-warn) 45%, transparent);">
        <p style="margin:0 0 6px;font-weight:600;color:var(--el-warn);">Setup needed</p>
        <p class="el-muted" style="margin:0;">${esc(state.teachersError)}</p>
      </div>
    ` : `
      <div class="el-panel">
        ${state.teachers.length ? `
          <div class="el-table-wrap">
            <table class="el-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Status</th>
                  <th>Created</th>
                  <th style="text-align:right;">Actions</th>
                </tr>
              </thead>
              <tbody>
                ${state.teachers.map((t) => `<tr>
                  <td dir="auto"><strong>${esc(t.name)}</strong></td>
                  <td class="mono">${esc(t.email)}</td>
                  <td><span class="el-state ${t.active ? "is-active" : "is-draft"}">${t.active ? "Active" : "Disabled"}</span></td>
                  <td class="el-subtle">${esc(formatDate(t.createdAt))}</td>
                  <td>
                    <div class="el-row-actions">
                      <button type="button" class="el-btn el-btn-sm" data-reset-pw="${esc(t.id)}">Reset Password</button>
                      <button type="button" class="el-btn el-btn-sm" data-toggle-teacher="${esc(t.id)}" data-next-active="${t.active ? "0" : "1"}">${t.active ? "Disable" : "Enable"}</button>
                      <button type="button" class="el-btn el-btn-sm el-btn-danger" data-del-teacher="${esc(t.id)}">Remove</button>
                    </div>
                  </td>
                </tr>`).join("")}
              </tbody>
            </table>
          </div>
        ` : `
          <div class="el-empty">
            <p>No teacher accounts yet. Add colleagues so they can sign in and check their own exam papers with AI.</p>
            <button type="button" class="el-btn el-btn-primary" id="emptyAddTeacherBtn">Add First Teacher</button>
          </div>
        `}
      </div>
    `}
  `;

  const openAddTeacher = () => {
    openModal(
      "Add Teacher Account",
      `<form id="addTeacherForm" class="el-form">
        <div class="el-field">
          <label for="tchName">Full name</label>
          <input id="tchName" class="el-input" required maxlength="120" dir="auto" placeholder="e.g. Sara Ahmadi">
        </div>
        <div class="el-field">
          <label for="tchEmail">Email address</label>
          <input id="tchEmail" type="email" class="el-input" required maxlength="200" placeholder="sara@example.com">
        </div>
        <div class="el-field">
          <label for="tchPassword">Temporary password (min 8 characters)</label>
          <input id="tchPassword" type="password" class="el-input" required minlength="8" autocomplete="new-password" placeholder="At least 8 characters">
        </div>
        <p class="el-subtle" style="margin:0;">Share this email and password with the teacher. They can sign in under the <strong>Teacher</strong> tab and change their password inside ExamLab.</p>
        <div style="display:flex;justify-content:flex-end;gap:8px;">
          <button type="button" class="el-btn" id="tchCancelBtn">Cancel</button>
          <button type="submit" class="el-btn el-btn-primary" id="tchSaveBtn">Create Account</button>
        </div>
      </form>`,
      (close) => {
        $("tchCancelBtn").onclick = close;
        $("addTeacherForm").onsubmit = async (ev) => {
          ev.preventDefault();
          const btn = $("tchSaveBtn");
          btn.disabled = true;
          try {
            await createTeacher({
              name: $("tchName").value.trim(),
              email: $("tchEmail").value.trim(),
              password: $("tchPassword").value,
            });
            close();
            toast("Teacher account created.");
            await loadTeachersList();
            render();
          } catch (err) {
            toast(err?.message || "Could not create teacher.", true);
            btn.disabled = false;
          }
        };
      }
    );
  };

  $("addTeacherBtn")?.addEventListener("click", openAddTeacher);
  $("emptyAddTeacherBtn")?.addEventListener("click", openAddTeacher);

  root.querySelectorAll("[data-reset-pw]").forEach((btn) => {
    btn.onclick = () => {
      const t = state.teachers.find((x) => x.id === btn.dataset.resetPw);
      if (!t) return;
      openModal(
        `Reset Password — ${t.name}`,
        `<form id="resetPwForm" class="el-form">
          <p class="el-subtle" style="margin:0;">Setting a new password will sign out ${esc(t.name)} on any open devices.</p>
          <div class="el-field">
            <label for="newTchPw">New password (min 8 characters)</label>
            <input id="newTchPw" type="password" class="el-input" required minlength="8" autocomplete="new-password">
          </div>
          <div style="display:flex;justify-content:flex-end;gap:8px;">
            <button type="button" class="el-btn" id="rpCancelBtn">Cancel</button>
            <button type="submit" class="el-btn el-btn-primary">Save Password</button>
          </div>
        </form>`,
        (close) => {
          $("rpCancelBtn").onclick = close;
          $("resetPwForm").onsubmit = async (ev) => {
            ev.preventDefault();
            try {
              await updateTeacher(t.id, { password: $("newTchPw").value });
              close();
              toast("Password reset.");
            } catch (err) {
              toast(err?.message || "Could not reset password.", true);
            }
          };
        }
      );
    };
  });

  root.querySelectorAll("[data-toggle-teacher]").forEach((btn) => {
    btn.onclick = async () => {
      const id = btn.dataset.toggleTeacher;
      const nextActive = btn.dataset.nextActive === "1";
      try {
        await updateTeacher(id, { active: nextActive });
        toast(nextActive ? "Teacher enabled." : "Teacher disabled and signed out.");
        await loadTeachersList();
        render();
      } catch (err) {
        toast(err?.message || "Could not update teacher.", true);
      }
    };
  });

  root.querySelectorAll("[data-del-teacher]").forEach((btn) => {
    btn.onclick = async () => {
      const t = state.teachers.find((x) => x.id === btn.dataset.delTeacher);
      if (!t) return;
      if (!confirm(`Remove teacher account "${t.name}" (${t.email})? They will be signed out immediately.`)) return;
      try {
        await deleteTeacher(t.id);
        toast("Teacher removed.");
        await loadTeachersList();
        render();
      } catch (err) {
        toast(err?.message || "Could not remove teacher.", true);
      }
    };
  });
}

function openChangePasswordModal() {
  openModal(
    "Change Password",
    `<form id="cpForm" class="el-form">
      <div class="el-field">
        <label for="cpCurrent">Current password</label>
        <input id="cpCurrent" type="password" class="el-input" required autocomplete="current-password">
      </div>
      <div class="el-field">
        <label for="cpNext">New password (min 8 characters)</label>
        <input id="cpNext" type="password" class="el-input" required minlength="8" autocomplete="new-password">
      </div>
      <div style="display:flex;justify-content:flex-end;gap:8px;">
        <button type="button" class="el-btn" id="cpCancelBtn">Cancel</button>
        <button type="submit" class="el-btn el-btn-primary">Update Password</button>
      </div>
    </form>`,
    (close) => {
      $("cpCancelBtn").onclick = close;
      $("cpForm").onsubmit = async (ev) => {
        ev.preventDefault();
        try {
          await changeTeacherPassword($("cpCurrent").value, $("cpNext").value);
          close();
          toast("Password updated.");
        } catch (err) {
          toast(err?.message || "Could not update password.", true);
        }
      };
    }
  );
}

// ── Boot & Auth Gate ─────────────────────────────────────────────────────────
function resetWorkspaceState() {
  state.classes = [];
  state.students = [];
  state.exams = [];
  state.events = [];
  state.teachers = [];
  state.teachersError = "";
  state.activeExamId = "";
  state.questions = [];
  state.submissions = [];
  state.allSubCounts = new Map();
  state.activeSubmissionId = "";
  state.results = [];
  state.paperPages = [];
  state.draftPages = [];
  state.paperFeedbackBySub = {};
  state.view = "dashboard";
}

function syncAuthModeUi() {
  const isTeacher = state.authMode === "teacher" && !state.needsSetup;
  state.authMode = isTeacher ? "teacher" : "owner";
  $("authTabTeacher")?.classList.toggle("is-active", isTeacher);
  $("authTabTeacher")?.setAttribute("aria-selected", String(isTeacher));
  $("authTabOwner")?.classList.toggle("is-active", !isTeacher);
  $("authTabOwner")?.setAttribute("aria-selected", String(!isTeacher));

  const emailWrap = $("authEmailWrap");
  const emailInput = $("teacherEmailInput");
  if (emailWrap) emailWrap.hidden = !isTeacher;
  if (emailInput) emailInput.required = isTeacher;

  const heading = $("authHeading");
  if (state.needsSetup && !isTeacher) {
    if (heading) heading.textContent = "First-time setup";
    $("authSubtitle").textContent = "Create an Owner / Admin password (at least 8 characters) to lock ExamLab and Teacher Admin.";
    $("teacherPasswordLabel").textContent = "New Owner / Admin password";
    $("teacherPasswordInput").minLength = 8;
    $("teacherSignInBtn").textContent = "Save password & enter ExamLab";
    $("authMeta").textContent = "After signing in as Owner, open the Teachers tab to create separate accounts for other teachers.";
  } else if (isTeacher) {
    if (heading) heading.textContent = "Welcome back";
    $("authSubtitle").textContent = "Sign in with your teacher email and password to manage your exams, grading, and reports.";
    $("teacherPasswordLabel").textContent = "Password";
    $("teacherPasswordInput").minLength = 1;
    $("teacherSignInBtn").textContent = "Sign in as Teacher";
    $("authMeta").textContent = "Need an account? Ask the site owner to create your login from the Teachers tab inside ExamLab.";
  } else {
    if (heading) heading.textContent = "Owner sign in";
    $("authSubtitle").textContent = "Sign in with the Teacher Admin password for Owner access and teacher management.";
    $("teacherPasswordLabel").textContent = "Owner / Admin password";
    $("teacherPasswordInput").minLength = 1;
    $("teacherSignInBtn").textContent = "Sign in as Owner";
    $("authMeta").textContent = "As Owner you can manage teacher accounts from the Teachers tab and view all ExamLab workspaces.";
  }
}

function bindShell() {
  document.querySelectorAll(".el-nav-btn").forEach((btn) => {
    btn.onclick = () => goTo(btn.getAttribute("data-view"));
  });
  $("quickNewExamBtn").onclick = () => openExamModal();
  $("changePwBtn")?.addEventListener("click", () => openChangePasswordModal());
  $("menuBtn").onclick = () => {
    $("sidebar").classList.toggle("is-open");
    $("sidebarBackdrop").classList.toggle("is-open");
  };
  $("sidebarBackdrop").onclick = () => {
    $("sidebar").classList.remove("is-open");
    $("sidebarBackdrop").classList.remove("is-open");
  };
  $("togglePwBtn")?.addEventListener("click", () => {
    const inp = $("teacherPasswordInput");
    const btn = $("togglePwBtn");
    if (!inp || !btn) return;
    const show = inp.type === "password";
    inp.type = show ? "text" : "password";
    btn.classList.toggle("is-shown", show);
    btn.setAttribute("aria-label", show ? "Hide password" : "Show password");
    btn.setAttribute("title", show ? "Hide password" : "Show password");
  });
  $("authTabTeacher")?.addEventListener("click", () => {
    if (state.needsSetup) {
      $("authError").textContent = "Complete first-time Owner password setup before teacher accounts can be created.";
      $("authError").hidden = false;
      return;
    }
    state.authMode = "teacher";
    $("authError").hidden = true;
    syncAuthModeUi();
  });
  $("authTabOwner")?.addEventListener("click", () => {
    state.authMode = "owner";
    $("authError").hidden = true;
    syncAuthModeUi();
  });
  $("teacherLoginForm").onsubmit = async (ev) => {
    ev.preventDefault();
    const email = $("teacherEmailInput").value.trim();
    const pw = $("teacherPasswordInput").value;
    const btn = $("teacherSignInBtn");
    const errEl = $("authError");
    errEl.hidden = true;
    btn.disabled = true;
    try {
      let user = { name: "Teacher Admin", role: "owner", email: "" };
      if (state.authMode === "teacher" && !state.needsSetup) {
        const res = await signInExamLabTeacher(email, pw);
        user = res.user || { name: email, role: "teacher", email };
      } else if (state.needsSetup) {
        await setupTeacherPassword(pw);
        state.needsSetup = false;
      } else {
        await signInTeacher(pw);
      }
      $("teacherPasswordInput").value = "";
      await enterWorkspace(user);
    } catch (err) {
      errEl.textContent = err?.message || "Sign-in failed.";
      errEl.hidden = false;
      if (err?.isUnreachable || err?.status === 404) {
        syncHostBarUi(true);
      }
    } finally {
      btn.disabled = false;
    }
  };
  $("backendConnectForm")?.addEventListener("submit", async (ev) => {
    ev.preventDefault();
    const raw = $("backendUrlInput").value.trim();
    const btn = $("backendConnectBtn");
    const errEl = $("authError");
    errEl.hidden = true;
    btn.disabled = true;
    try {
      setApiBase(raw);
      await checkBackendConnection();
    } catch (err) {
      errEl.textContent = err?.message || "Could not connect to that server URL.";
      errEl.hidden = false;
      syncHostBarUi(true);
    } finally {
      btn.disabled = false;
    }
  });
  $("disconnectHostBtn")?.addEventListener("click", async () => {
    setApiBase("");
    $("backendUrlInput").value = "";
    await checkBackendConnection();
  });
  $("signOutBtn").onclick = async () => {
    const prevRole = state.role || "owner";
    await signOutTeacher(prevRole);
    resetWorkspaceState();
    showAuthGate();
  };
}

function syncHostBarUi(showForm = false) {
  const base = getApiBase();
  const form = $("backendConnectForm");
  const input = $("backendUrlInput");
  if (input && base && !input.value) input.value = base;
  if (form) form.hidden = !showForm;
}

function showAuthGate(message = "", showBackendForm = false) {
  state.user = null;
  state.role = "";
  $("navTeachersBtn").hidden = true;
  $("changePwBtn").hidden = true;
  $("loadingGate").hidden = true;
  $("appShell").hidden = true;
  $("authGate").hidden = false;
  const errEl = $("authError");
  if (message) {
    errEl.textContent = message;
    errEl.hidden = false;
  } else {
    errEl.hidden = true;
  }
  syncHostBarUi(showBackendForm);
  syncAuthModeUi();
}

async function enterWorkspace(user = { name: "Teacher Admin", role: "owner", email: "" }) {
  resetWorkspaceState();
  state.user = user;
  state.role = user.role === "teacher" ? "teacher" : "owner";
  $("userEmail").textContent = state.role === "owner"
    ? "Teacher Admin · Owner"
    : `${user.name || user.email} · Teacher`;
  $("navTeachersBtn").hidden = state.role !== "owner";
  $("changePwBtn").hidden = state.role !== "teacher";
  document.querySelectorAll(".el-nav-btn").forEach((btn) => {
    btn.classList.toggle("is-active", btn.getAttribute("data-view") === "dashboard");
  });
  $("pageTitle").textContent = VIEW_TITLES.dashboard;
  $("loadingGate").hidden = true;
  $("authGate").hidden = true;
  $("appShell").hidden = false;
  try {
    await loadCoreData();
    render();
  } catch (err) {
    toast(err?.message || "Could not load Supabase data. Check SUPABASE_SERVICE_ROLE_KEY and examlab.sql.", true);
    render();
  }
}

async function checkBackendConnection() {
  refreshAiStatus();
  try {
    const status = await getAdminStatus();
    state.needsSetup = Boolean(status?.needsSetup);
    state.authMode = state.needsSetup ? "owner" : "teacher";
    showAuthGate("", false);
  } catch (err) {
    const showForm = Boolean(err?.isUnreachable || err?.status === 404 || err?.status === 0);
    showAuthGate(err?.message || "Could not reach ExamLab server.", showForm);
  }
}

async function boot() {
  initTheme();
  bindShell();
  setUnauthorizedHandler(() => {
    resetWorkspaceState();
    showAuthGate("Your session expired. Please sign in again.");
  });
  await checkBackendConnection();
}

boot();
