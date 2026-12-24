# ExamLab Firestore Security Spec (Phase 0)

## Data Invariants
1. **Default-Deny & Pilot Owner Lock:** No unauthenticated or unverified user can read or write any ExamLab collection. Access requires `request.auth != null && request.auth.token.email_verified == true` AND either the verified owner email (`morteza8986@gmail.com`) or an existing allowlist doc in `/examlab_teachers/{uid}`.
2. **Owner Isolation:** Every top-level document and subcollection document carries `ownerId == request.auth.uid`, which is immutable after creation.
3. **Master Gate on Subcollections:** `questions`, `submissions`, and `results` verify ownership of the parent `examId` document via `get()`.
4. **Immutable Audit Trail:** `/examlab_events/{eventId}` is append-only (no `update` or `delete` from client SDKs).
5. **Terminal Approval Lock:** Once a submission reaches `status == 'approved'`, score/note edits are blocked unless the teacher explicitly executes the unlock action (`status: 'approved' -> 'suggested'`).
6. **Strict Schema & Bounds:** Every string and array enforces explicit `.size()` limits, every ID matches `^[a-zA-Z0-9_-]+$`, and `createdAt`/`updatedAt` must equal `request.time`.

## Dirty Dozen Adversarial Payloads (All Must Deny)
1. Unauthenticated `get` on `/examlab_exams/exam1` → DENIED.
2. Verified user not in `examlab_teachers` creating `/examlab_exams/exam1` → DENIED.
3. Spoofed owner email (`morteza8986@gmail.com`) with `email_verified: false` → DENIED.
4. Valid owner creating an exam with `ownerId: "someone-else"` → DENIED.
5. Valid owner creating an exam with extra shadow field `isAdmin: true` → DENIED.
6. Valid owner creating a question with a 200-char non-slug document ID → DENIED.
7. Valid owner creating a submission with `pageCount: 999` or `extractedText` > 6000 chars → DENIED.
8. Valid owner updating `createdAt` or `ownerId` on an existing exam → DENIED.
9. Valid owner updating `totalFinal` directly on an `approved` submission without unlocking first → DENIED.
10. Valid owner attempting to `delete` or `update` an `/examlab_events/{eventId}` audit record → DENIED.
11. Valid owner creating a `result` whose `finalScore` is negative or exceeds `maxPoints` → DENIED.
12. Non-owner `list` query on `/examlab_students` without matching `ownerId == request.auth.uid` → DENIED.
