/**
 * Local IndexedDB storage for uploaded multi-page exam paper images/PDFs.
 * Keeps large base64 blobs out of Firestore (1 MB document limit) during pilot mode.
 */
const DB_NAME = "mrsheyhaki_examlab_papers_v1";
const STORE = "papers";

function openDb() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE)) {
        db.createObjectStore(STORE, { keyPath: "key" });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function savePaperPages(examId, submissionId, pages) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, "readwrite");
    tx.objectStore(STORE).put({
      key: `${examId}:${submissionId}`,
      pages,
      savedAt: Date.now(),
    });
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function loadPaperPages(examId, submissionId) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, "readonly");
    const req = tx.objectStore(STORE).get(`${examId}:${submissionId}`);
    req.onsuccess = () => resolve(req.result?.pages || []);
    req.onerror = () => reject(req.error);
  });
}

export async function deletePaperPages(examId, submissionId) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, "readwrite");
    tx.objectStore(STORE).delete(`${examId}:${submissionId}`);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}
