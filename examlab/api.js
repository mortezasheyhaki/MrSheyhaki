/**
 * ExamLab Supabase API Client (via server.js Teacher Admin Bearer session)
 * Session token stays strictly in JavaScript memory (never written to localStorage).
 */

let _token = "";
let _onUnauthorized = null;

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

async function reqJson(url, options = {}) {
  const res = await fetch(url, {
    ...options,
    headers: getAuthHeaders({ "Content-Type": "application/json", ...(options.headers || {}) }),
  });
  const data = await res.json().catch(() => ({ ok: false, error: `Request failed (${res.status})` }));
  if (res.status === 401 && _token && typeof _onUnauthorized === "function") {
    _token = "";
    _onUnauthorized();
  }
  if (!res.ok || data.ok === false) {
    const err = new Error(data.error || `Request failed (${res.status})`);
    err.status = res.status;
    err.code = data.code || "";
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
      const url = role === "teacher" ? "/api/examlab/auth/logout" : "/api/admin/logout";
      await fetch(url, {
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
