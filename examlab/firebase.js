/**
 * ExamLab Firebase Client (Web Modular SDK via CDN ESM)
 * Connects strictly to the provisioned Firestore databaseId in firebase-applet-config.json
 */
import { initializeApp, getApps, getApp } from "https://www.gstatic.com/firebasejs/11.4.0/firebase-app.js";
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from "https://www.gstatic.com/firebasejs/11.4.0/firebase-auth.js";
import {
  getFirestore,
  collection,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  limit,
  serverTimestamp,
} from "https://www.gstatic.com/firebasejs/11.4.0/firebase-firestore.js";

export const OperationType = Object.freeze({
  CREATE: "create",
  UPDATE: "update",
  DELETE: "delete",
  LIST: "list",
  GET: "get",
  WRITE: "write",
});

const OWNER_EMAIL = "morteza8986@gmail.com";

let _readyPromise = null;
let _app = null;
let _auth = null;
let _db = null;
let _googleProvider = null;

export function makeId(prefix = "id") {
  const rand = (globalThis.crypto && crypto.randomUUID)
    ? crypto.randomUUID().replace(/-/g, "").slice(0, 14)
    : Math.random().toString(36).slice(2, 12) + Date.now().toString(36);
  return `${prefix}_${rand}`.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 64);
}

export async function initFirebase() {
  if (_readyPromise) return _readyPromise;
  _readyPromise = (async () => {
    const cfg = await fetch("/firebase-applet-config.json", { cache: "no-store" }).then((r) => {
      if (!r.ok) throw new Error("Could not load Firebase configuration.");
      return r.json();
    });
    _app = getApps().length ? getApp() : initializeApp(cfg);
    _auth = getAuth(_app);
    // CRITICAL: Always pass explicit firestoreDatabaseId
    _db = getFirestore(_app, cfg.firestoreDatabaseId);
    _googleProvider = new GoogleAuthProvider();
    _googleProvider.setCustomParameters({ prompt: "select_account" });
    return { app: _app, auth: _auth, db: _db };
  })();
  return _readyPromise;
}

export function handleFirestoreError(error, operationType, path) {
  const user = _auth?.currentUser;
  const errInfo = {
    error: error instanceof Error ? error.message : String(error),
    operationType,
    path: path || null,
    authInfo: {
      userId: user?.uid || null,
      email: user?.email || null,
      emailVerified: Boolean(user?.emailVerified),
      isAnonymous: Boolean(user?.isAnonymous),
      tenantId: user?.tenantId || null,
      providerInfo: (user?.providerData || []).map((p) => ({
        providerId: p.providerId || null,
        email: p.email || null,
      })),
    },
  };
  console.error("Firestore Error:", JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function testConnection() {
  try {
    const { db } = await initFirebase();
    await getDocFromServer(doc(db, "test", "connection"));
  } catch (error) {
    if (error instanceof Error && error.message.includes("the client is offline")) {
      console.error("Please check your Firebase configuration.");
    }
  }
}

export async function subscribeAuth(cb) {
  const { auth } = await initFirebase();
  return onAuthStateChanged(auth, cb);
}

export async function signInTeacher() {
  const { auth } = await initFirebase();
  return signInWithPopup(auth, _googleProvider);
}

export async function signOutTeacher() {
  const { auth } = await initFirebase();
  return signOut(auth);
}

export function currentUser() {
  return _auth?.currentUser || null;
}

export async function checkTeacherAccess(user) {
  if (!user || !user.emailVerified) return { allowed: false, reason: "Verified Google account required." };
  if (String(user.email || "").toLowerCase() === OWNER_EMAIL) {
    return { allowed: true, role: "owner" };
  }
  try {
    const { db } = await initFirebase();
    const snap = await getDoc(doc(db, "examlab_teachers", user.uid));
    if (snap.exists()) {
      return { allowed: true, role: snap.data().role || "teacher" };
    }
    return {
      allowed: false,
      reason: `Pilot access is restricted. Your account (${user.email}) is not on the ExamLab teacher list.`,
    };
  } catch (err) {
    return {
      allowed: false,
      reason: `Pilot access is restricted to authorized teachers (${user.email}).`,
    };
  }
}

// ── Audit Events (append-only) ───────────────────────────────────────────────
export async function logEvent({ examId = "", submissionId = "", action, summary }) {
  const user = currentUser();
  if (!user) return;
  const { db } = await initFirebase();
  const id = makeId("evt");
  const path = `examlab_events/${id}`;
  try {
    const payload = {
      ownerId: user.uid,
      action,
      summary: String(summary || "").slice(0, 400),
      createdAt: serverTimestamp(),
    };
    if (examId) payload.examId = String(examId).slice(0, 128);
    if (submissionId) payload.submissionId = String(submissionId).slice(0, 128);
    await setDoc(doc(db, "examlab_events", id), payload);
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function listEvents(max = 25) {
  const user = currentUser();
  if (!user) return [];
  const { db } = await initFirebase();
  try {
    const q = query(
      collection(db, "examlab_events"),
      where("ownerId", "==", user.uid),
      limit(max)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({ id: d.id, ...d.data() }))
      .sort((a, b) => (b.createdAt?.toMillis?.() || 0) - (a.createdAt?.toMillis?.() || 0));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, "examlab_events");
  }
}

// ── Classes ──────────────────────────────────────────────────────────────────
export async function listClasses() {
  const user = currentUser();
  if (!user) return [];
  const { db } = await initFirebase();
  try {
    const q = query(collection(db, "examlab_classes"), where("ownerId", "==", user.uid), limit(100));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({ id: d.id, ...d.data() }))
      .sort((a, b) => String(a.name || "").localeCompare(String(b.name || "")));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, "examlab_classes");
  }
}

export async function saveClass(cls) {
  const user = currentUser();
  if (!user) throw new Error("Not signed in");
  const { db } = await initFirebase();
  const id = cls.id || makeId("cls");
  const ref = doc(db, "examlab_classes", id);
  try {
    if (cls.id) {
      await updateDoc(ref, {
        name: String(cls.name || "").trim().slice(0, 120),
        level: String(cls.level || "").trim().slice(0, 60),
        schedule: String(cls.schedule || "").trim().slice(0, 120),
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        ownerId: user.uid,
        name: String(cls.name || "").trim().slice(0, 120),
        level: String(cls.level || "").trim().slice(0, 60),
        schedule: String(cls.schedule || "").trim().slice(0, 120),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    return id;
  } catch (err) {
    handleFirestoreError(err, cls.id ? OperationType.UPDATE : OperationType.CREATE, `examlab_classes/${id}`);
  }
}

export async function deleteClass(id) {
  const { db } = await initFirebase();
  try {
    await deleteDoc(doc(db, "examlab_classes", id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `examlab_classes/${id}`);
  }
}

// ── Students ─────────────────────────────────────────────────────────────────
export async function listStudents() {
  const user = currentUser();
  if (!user) return [];
  const { db } = await initFirebase();
  try {
    const q = query(collection(db, "examlab_students"), where("ownerId", "==", user.uid), limit(500));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({ id: d.id, ...d.data() }))
      .sort((a, b) => String(a.name || "").localeCompare(String(b.name || "")));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, "examlab_students");
  }
}

export async function saveStudent(st) {
  const user = currentUser();
  if (!user) throw new Error("Not signed in");
  const { db } = await initFirebase();
  const id = st.id || makeId("stu");
  const ref = doc(db, "examlab_students", id);
  const fields = {
    name: String(st.name || "").trim().slice(0, 120),
    studentCode: String(st.studentCode || "").trim().slice(0, 40),
    classId: String(st.classId || "").trim().slice(0, 128),
    email: String(st.email || "").trim().slice(0, 200),
    notes: String(st.notes || "").trim().slice(0, 500),
    updatedAt: serverTimestamp(),
  };
  try {
    if (st.id) {
      await updateDoc(ref, fields);
    } else {
      await setDoc(ref, { ownerId: user.uid, ...fields, createdAt: serverTimestamp() });
    }
    return id;
  } catch (err) {
    handleFirestoreError(err, st.id ? OperationType.UPDATE : OperationType.CREATE, `examlab_students/${id}`);
  }
}

export async function deleteStudent(id) {
  const { db } = await initFirebase();
  try {
    await deleteDoc(doc(db, "examlab_students", id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `examlab_students/${id}`);
  }
}

// ── Exams ────────────────────────────────────────────────────────────────────
export async function listExams() {
  const user = currentUser();
  if (!user) return [];
  const { db } = await initFirebase();
  try {
    const q = query(collection(db, "examlab_exams"), where("ownerId", "==", user.uid), limit(100));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({ id: d.id, ...d.data() }))
      .sort((a, b) => (b.updatedAt?.toMillis?.() || 0) - (a.updatedAt?.toMillis?.() || 0));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, "examlab_exams");
  }
}

export async function saveExam(exam) {
  const user = currentUser();
  if (!user) throw new Error("Not signed in");
  const { db } = await initFirebase();
  const id = exam.id || makeId("exam");
  const ref = doc(db, "examlab_exams", id);
  const fields = {
    title: String(exam.title || "").trim().slice(0, 160),
    subject: String(exam.subject || "").trim().slice(0, 80),
    level: String(exam.level || "").trim().slice(0, 60),
    classId: String(exam.classId || "").trim().slice(0, 128),
    instructions: String(exam.instructions || "").trim().slice(0, 1500),
    status: ["draft", "active", "archived"].includes(exam.status) ? exam.status : "draft",
    totalPoints: Math.max(0, Math.min(10000, Number(exam.totalPoints) || 0)),
    questionCount: Math.max(0, Math.min(500, Number(exam.questionCount) || 0)),
    updatedAt: serverTimestamp(),
  };
  try {
    if (exam.id) {
      await updateDoc(ref, fields);
    } else {
      await setDoc(ref, { ownerId: user.uid, ...fields, createdAt: serverTimestamp() });
      await logEvent({ examId: id, action: "exam_created", summary: `Created exam "${fields.title}".` });
    }
    return id;
  } catch (err) {
    handleFirestoreError(err, exam.id ? OperationType.UPDATE : OperationType.CREATE, `examlab_exams/${id}`);
  }
}

export async function deleteExam(id) {
  const { db } = await initFirebase();
  try {
    await deleteDoc(doc(db, "examlab_exams", id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `examlab_exams/${id}`);
  }
}

// ── Questions ────────────────────────────────────────────────────────────────
export async function listQuestions(examId) {
  const user = currentUser();
  if (!user || !examId) return [];
  const { db } = await initFirebase();
  const path = `examlab_exams/${examId}/questions`;
  try {
    const q = query(collection(db, path), where("ownerId", "==", user.uid), limit(200));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({ id: d.id, ...d.data() }))
      .sort((a, b) => (Number(a.order) || 0) - (Number(b.order) || 0));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function saveQuestion(examId, qData) {
  const user = currentUser();
  if (!user) throw new Error("Not signed in");
  const { db } = await initFirebase();
  const id = qData.id || makeId("q");
  const path = `examlab_exams/${examId}/questions/${id}`;
  const rubricClean = Array.isArray(qData.rubric)
    ? qData.rubric.slice(0, 20).map((r) => ({
        name: String(r?.name || "").trim().slice(0, 80),
        maxPoints: Math.max(0.5, Math.min(100, Number(r?.maxPoints) || 1)),
        descriptor: String(r?.descriptor || "").trim().slice(0, 500),
      })).filter((r) => r.name)
    : [];

  const fields = {
    order: Math.max(0, Math.min(500, Number(qData.order) || 0)),
    section: String(qData.section || "General").trim().slice(0, 80) || "General",
    type: ["mcq", "true_false", "fill_blank", "short_answer", "open_ended", "writing"].includes(qData.type)
      ? qData.type
      : "short_answer",
    prompt: String(qData.prompt || "").trim().slice(0, 1500),
    maxPoints: Math.max(0.25, Math.min(500, Number(qData.maxPoints) || 1)),
    answerKey: qData.answerKey && typeof qData.answerKey === "object" ? qData.answerKey : {},
    rubric: rubricClean,
    updatedAt: serverTimestamp(),
  };

  try {
    if (qData.id) {
      await updateDoc(doc(db, path), fields);
    } else {
      await setDoc(doc(db, path), {
        ownerId: user.uid,
        examId: String(examId),
        ...fields,
        createdAt: serverTimestamp(),
      });
    }
    return id;
  } catch (err) {
    handleFirestoreError(err, qData.id ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function deleteQuestion(examId, questionId) {
  const { db } = await initFirebase();
  const path = `examlab_exams/${examId}/questions/${questionId}`;
  try {
    await deleteDoc(doc(db, path));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

// ── Submissions ──────────────────────────────────────────────────────────────
export async function listSubmissions(examId) {
  const user = currentUser();
  if (!user || !examId) return [];
  const { db } = await initFirebase();
  const path = `examlab_exams/${examId}/submissions`;
  try {
    const q = query(collection(db, path), where("ownerId", "==", user.uid), limit(250));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({ id: d.id, ...d.data() }))
      .sort((a, b) => (b.updatedAt?.toMillis?.() || 0) - (a.updatedAt?.toMillis?.() || 0));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function createSubmission(examId, sub) {
  const user = currentUser();
  if (!user) throw new Error("Not signed in");
  const { db } = await initFirebase();
  const id = sub.id || makeId("sub");
  const path = `examlab_exams/${examId}/submissions/${id}`;
  const status = ["unassigned", "extracted", "suggested", "approved"].includes(sub.status) ? sub.status : "unassigned";
  try {
    await setDoc(doc(db, path), {
      ownerId: user.uid,
      examId: String(examId),
      studentId: String(sub.studentId || "").slice(0, 128),
      studentName: String(sub.studentName || "").slice(0, 120),
      detectedStudentName: String(sub.detectedStudentName || "").slice(0, 120),
      status,
      pageCount: Math.max(0, Math.min(20, Number(sub.pageCount) || 0)),
      totalSuggested: Math.max(0, Math.min(10000, Number(sub.totalSuggested) || 0)),
      totalFinal: Math.max(0, Math.min(10000, Number(sub.totalFinal) || 0)),
      maxPoints: Math.max(0, Math.min(10000, Number(sub.maxPoints) || 0)),
      lowConfidenceCount: Math.max(0, Math.min(500, Number(sub.lowConfidenceCount) || 0)),
      teacherNote: String(sub.teacherNote || "").slice(0, 2000),
      extractionNotes: String(sub.extractionNotes || "").slice(0, 1000),
      approvedAt: null,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function updateSubmission(examId, submissionId, patch) {
  const { db } = await initFirebase();
  const path = `examlab_exams/${examId}/submissions/${submissionId}`;
  try {
    await updateDoc(doc(db, path), { ...patch, updatedAt: serverTimestamp() });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function deleteSubmission(examId, submissionId) {
  const { db } = await initFirebase();
  const path = `examlab_exams/${examId}/submissions/${submissionId}`;
  try {
    await deleteDoc(doc(db, path));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

// ── Per-Question Grading Results ─────────────────────────────────────────────
export async function listResults(examId, submissionId) {
  const user = currentUser();
  if (!user || !examId || !submissionId) return [];
  const { db } = await initFirebase();
  const path = `examlab_exams/${examId}/submissions/${submissionId}/results`;
  try {
    const q = query(collection(db, path), where("ownerId", "==", user.uid), limit(200));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function saveResult(examId, submissionId, questionId, data) {
  const user = currentUser();
  if (!user) throw new Error("Not signed in");
  const { db } = await initFirebase();
  const path = `examlab_exams/${examId}/submissions/${submissionId}/results/${questionId}`;
  const ref = doc(db, path);
  const maxPoints = Math.max(0.25, Math.min(500, Number(data.maxPoints) || 1));
  const payload = {
    extractedText: String(data.extractedText || "").slice(0, 6000),
    confidence: ["high", "medium", "low", "manual"].includes(data.confidence) ? data.confidence : "manual",
    flagReason: String(data.flagReason || "").slice(0, 400),
    suggestedScore: Math.max(0, Math.min(maxPoints, Number(data.suggestedScore) || 0)),
    finalScore: Math.max(0, Math.min(maxPoints, Number(data.finalScore) || 0)),
    maxPoints,
    gradingSource: ["pending", "deterministic", "ai_open", "ai_writing", "teacher"].includes(data.gradingSource)
      ? data.gradingSource
      : "pending",
    feedback: String(data.feedback || "").slice(0, 2000),
    teacherComment: String(data.teacherComment || "").slice(0, 1500),
    criterionScores: Array.isArray(data.criterionScores) ? data.criterionScores.slice(0, 20) : [],
    keySnapshot: data.keySnapshot && typeof data.keySnapshot === "object" ? data.keySnapshot : {},
    approved: Boolean(data.approved),
    updatedAt: serverTimestamp(),
  };

  try {
    const existing = await getDoc(ref);
    if (existing.exists()) {
      await updateDoc(ref, payload);
    } else {
      await setDoc(ref, {
        ownerId: user.uid,
        examId: String(examId),
        submissionId: String(submissionId),
        questionId: String(questionId),
        ...payload,
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function unlockResult(examId, submissionId, questionId) {
  const { db } = await initFirebase();
  const path = `examlab_exams/${examId}/submissions/${submissionId}/results/${questionId}`;
  try {
    await updateDoc(doc(db, path), { approved: false, updatedAt: serverTimestamp() });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}
