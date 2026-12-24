/**
 * ExamLab Supabase API Client (via server.js Teacher Admin Bearer session)
 * Session token stays strictly in JavaScript memory (never written to localStorage).
 */

const API_BASE_STORAGE_KEY = "laAdminApiBase";
let _token = "";
let _onUnauthorized = null;
let _apiBase = "";

function normalizeApiBase(raw) {
  let s = String(raw || "").trim();
  if (!s) return "";
  if (!/^https?:\/\//i.test(s)) s = `https://${s}`;
  try {
    const u = new URL(s);
    if (u.username || u.password) return "";
    const isLocal = u.hostname === "localhost" || u.hostname === "127.0.0.1";
    if (u.protocol !== "https:" && !(u.protocol === "http:" && isLocal)) return "";
    return u.origin === location.origin ? "" : u.origin;
  } catch {
    return "";
  }
}

// The ExamLab backend is the multiplayer server. When ExamLab is opened from a site that
// does not run that backend (for example the static site), requests would go to a host with
// no ExamLab routes and return 404. So by default we use the backend. A saved URL or ?api=
// still takes priority, and local development keeps using its own server.
const DEFAULT_EXAMLAB_BACKEND = "https://mrsheyhaki-multiplayer.onrender.com";

function defaultApiBase() {
  const host = location.hostname;
  const isLocal = host === "localhost" || host === "127.0.0.1";
  if (isLocal || location.origin === DEFAULT_EXAMLAB_BACKEND) return "";
  return DEFAULT_EXAMLAB_BACKEND;
}

(function initApiBase() {
  try {
    const params = new URLSearchParams(location.search || "");
    const fromQuery = params.get("api");
    if (fromQuery) {
      const norm = normalizeApiBase(fromQuery);
      if (norm) {
        _apiBase = norm;
        localStorage.setItem(API_BASE_STORAGE_KEY, norm);
        return;
      }
    }
    const saved = localStorage.getItem(API_BASE_STORAGE_KEY);
    if (saved) _apiBase = normalizeApiBase(saved);
  } catch {}
  if (!_apiBase) _apiBase = defaultApiBase();
})();

export function getApiBase() {
  return _apiBase;
}

export function setApiBase(raw) {
  const s = String(raw || "").trim();
  if (!s) {
    _apiBase = "";
    try { localStorage.removeItem(API_BASE_STORAGE_KEY); } catch {}
    return "";
  }
  const norm = normalizeApiBase(s);
  let sameOrigin = false;
  try { sameOrigin = new URL(/^https?:\/\//i.test(s) ? s : `https://${s}`).origin === location.origin; } catch {}
  if (!norm && !sameOrigin) {
    throw new Error("Enter a valid https:// server URL (e.g. https://mrsheyhaki-multiplayer.onrender.com).");
  }
  _apiBase = norm;
  try {
    if (norm) localStorage.setItem(API_BASE_STORAGE_KEY, norm);
    else localStorage.removeItem(API_BASE_STORAGE_KEY);
  } catch {}
  return _apiBase;
}

export function apiUrl(path) {
  const p = String(path || "");
  if (/^https?:\/\//i.test(p)) return p;
  return (_apiBase || "") + p;
}

export function setUnauthorizedHandler(fn) {
  _onUnauthorized = typeof fn === "function" ? fn : null;
}

export function getToken() {
  return _token;
}

export function getAuthHeaders(extra = {}) {
  return {
    ...extra,
    ...(_token ? { Authorization: `Bearer ${_token}` } : {}),
  };
}

export function makeId(prefix = "id") {
  const rand = (globalThis.crypto && crypto.randomUUID)
    ? crypto.randomUUID().replace(/-/g, "").slice(0, 14)
    : Math.random().toString(36).slice(2, 12) + Date.now().toString(36);
  return `${prefix}_${rand}`.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 64);
}

function buildMissingBackendMsg(path) {
  if (_apiBase) {
    return `Server at ${_apiBase} returned 404 for ${path}. Deploy and restart the latest ExamLab backend files on that server.`;
  }
  return `ExamLab backend (${path}) is not running on ${location.origin}. Enter your Render / Node server URL below.`;
}

async function reqJson(url, options = {}) {
  const target = apiUrl(url);
  let res;
  try {
    res = await fetch(target, {
      ...options,
      headers: getAuthHeaders({ "Content-Type": "application/json", ...(options.headers || {}) }),
    });
  } catch (netErr) {
    const err = new Error(
      _apiBase
        ? `Could not reach ${_apiBase}. Check the URL, CORS settings, and that the server is awake.`
        : `Could not reach ${location.origin}. Check your connection or connect your backend server URL below.`
    );
    err.status = 0;
    err.isUnreachable = true;
    err.cause = netErr;
    throw err;
  }
  let isJson = false;
  const data = await res
    .json()
    .then((d) => { isJson = true; return d; })
    .catch(() => ({
      ok: false,
      error: res.status === 404 ? buildMissingBackendMsg(url) : `Request failed (${res.status})`,
    }));
  if (res.status === 401 && _token && typeof _onUnauthorized === "function") {
    _token = "";
    _onUnauthorized();
  }
  if (!res.ok || data.ok === false) {
    const msg =
      res.status === 404 && !isJson
        ? buildMissingBackendMsg(url)
        : (data.error || `Request failed (${res.status})`);
    const err = new Error(msg);
    err.status = res.status;
    err.code = data.code || "";
    err.isUnreachable = res.status === 404 && !isJson;
    throw err;
  }
  return data;
}

// ── Teacher Admin Auth (matches /api/admin/* in server.js) ───────────────────
export async function getAdminStatus() {
  return reqJson("/api/admin/status", { method: "GET" });
}

export async function setupTeacherPassword(password) {
  const data = await reqJson("/api/admin/setup", {
    method: "POST",
    body: JSON.stringify({ password }),
  });
  _token = data.token || "";
  return data;
}

export async function signInTeacher(password) {
  const data = await reqJson("/api/admin/login", {
    method: "POST",
    body: JSON.stringify({ password }),
  });
  _token = data.token || "";
  return data;
}

export async function signInExamLabTeacher(email, password) {
  const data = await reqJson("/api/examlab/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
  _token = data.token || "";
  return data;
}

export async function signOutTeacher(role = "owner") {
  try {
    if (_token) {
      const path = role === "teacher" ? "/api/examlab/auth/logout" : "/api/admin/logout";
      await fetch(apiUrl(path), {
        method: "POST",
        headers: getAuthHeaders(),
      });
    }
  } finally {
    _token = "";
  }
}

export async function changeTeacherPassword(currentPassword, newPassword) {
  return reqJson("/api/examlab/auth/change-password", {
    method: "POST",
    body: JSON.stringify({ currentPassword, newPassword }),
  });
}

// ── Owner-only Teacher Account Management ───────────────────────────────────
export async function listTeachers() {
  const data = await reqJson("/api/examlab/teachers");
  return data.items || [];
}

export async function createTeacher({ name, email, password }) {
  return reqJson("/api/examlab/teachers", {
    method: "POST",
    body: JSON.stringify({ name, email, password }),
  });
}

export async function updateTeacher(id, patch) {
  return reqJson(`/api/examlab/teachers/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: JSON.stringify(patch),
  });
}

export async function deleteTeacher(id) {
  return reqJson(`/api/examlab/teachers/${encodeURIComponent(id)}`, { method: "DELETE" });
}

// ── Audit Events (append-only) ───────────────────────────────────────────────
export async function logEvent({ examId = "", submissionId = "", action, summary }) {
  try {
    await reqJson("/api/examlab/events", {
      method: "POST",
      body: JSON.stringify({ examId, submissionId, action, summary }),
    });
  } catch (err) {
    console.warn("Could not log ExamLab event:", err?.message || err);
  }
}

export async function listEvents(max = 25) {
  const data = await reqJson(`/api/examlab/events?limit=${encodeURIComponent(max)}`);
  return data.items || [];
}

// ── Classes ──────────────────────────────────────────────────────────────────
export async function listClasses() {
  const data = await reqJson("/api/examlab/classes");
  return data.items || [];
}

export async function saveClass(cls) {
  const data = await reqJson("/api/examlab/classes", {
    method: "POST",
    body: JSON.stringify(cls),
  });
  return data.id;
}

export async function deleteClass(id) {
  await reqJson(`/api/examlab/classes/${encodeURIComponent(id)}`, { method: "DELETE" });
}

// ── Students ─────────────────────────────────────────────────────────────────
export async function listStudents() {
  const data = await reqJson("/api/examlab/students");
  return data.items || [];
}

export async function saveStudent(st) {
  const data = await reqJson("/api/examlab/students", {
    method: "POST",
    body: JSON.stringify(st),
  });
  return data.id;
}

export async function deleteStudent(id) {
  await reqJson(`/api/examlab/students/${encodeURIComponent(id)}`, { method: "DELETE" });
}

// ── Exams ────────────────────────────────────────────────────────────────────
export async function listExams() {
  const data = await reqJson("/api/examlab/exams");
  return data.items || [];
}

export async function saveExam(exam) {
  const data = await reqJson("/api/examlab/exams", {
    method: "POST",
    body: JSON.stringify(exam),
  });
  return data.id;
}

export async function deleteExam(id) {
  await reqJson(`/api/examlab/exams/${encodeURIComponent(id)}`, { method: "DELETE" });
}

// ── Questions ────────────────────────────────────────────────────────────────
export async function listQuestions(examId) {
  if (!examId) return [];
  const data = await reqJson(`/api/examlab/exams/${encodeURIComponent(examId)}/questions`);
  return data.items || [];
}

export async function saveQuestion(examId, qData) {
  const data = await reqJson(`/api/examlab/exams/${encodeURIComponent(examId)}/questions`, {
    method: "POST",
    body: JSON.stringify(qData),
  });
  return data.id;
}

export async function deleteQuestion(examId, questionId) {
  await reqJson(
    `/api/examlab/exams/${encodeURIComponent(examId)}/questions/${encodeURIComponent(questionId)}`,
    { method: "DELETE" }
  );
}

// ── Submissions ──────────────────────────────────────────────────────────────
export async function listSubmissions(examId) {
  if (!examId) return [];
  const data = await reqJson(`/api/examlab/exams/${encodeURIComponent(examId)}/submissions`);
  return data.items || [];
}

export async function createSubmission(examId, sub) {
  const data = await reqJson(`/api/examlab/exams/${encodeURIComponent(examId)}/submissions`, {
    method: "POST",
    body: JSON.stringify(sub),
  });
  return data.id;
}

export async function updateSubmission(examId, submissionId, patch) {
  await reqJson(
    `/api/examlab/exams/${encodeURIComponent(examId)}/submissions/${encodeURIComponent(submissionId)}`,
    { method: "PATCH", body: JSON.stringify(patch) }
  );
}

export async function deleteSubmission(examId, submissionId) {
  await reqJson(
    `/api/examlab/exams/${encodeURIComponent(examId)}/submissions/${encodeURIComponent(submissionId)}`,
    { method: "DELETE" }
  );
}

// ── Per-Question Grading Results ─────────────────────────────────────────────
export async function listResults(examId, submissionId) {
  if (!examId || !submissionId) return [];
  const data = await reqJson(
    `/api/examlab/exams/${encodeURIComponent(examId)}/submissions/${encodeURIComponent(submissionId)}/results`
  );
  return data.items || [];
}

export async function saveResult(examId, submissionId, questionId, resultData) {
  await reqJson(
    `/api/examlab/exams/${encodeURIComponent(examId)}/submissions/${encodeURIComponent(submissionId)}/results/${encodeURIComponent(questionId)}`,
    { method: "PUT", body: JSON.stringify(resultData) }
  );
}

export async function unlockResult(examId, submissionId, questionId) {
  await reqJson(
    `/api/examlab/exams/${encodeURIComponent(examId)}/submissions/${encodeURIComponent(submissionId)}/results/${encodeURIComponent(questionId)}/unlock`,
    { method: "POST" }
  );
}
