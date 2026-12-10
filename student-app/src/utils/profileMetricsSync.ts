import { doc, updateDoc, serverTimestamp } from "firebase/firestore";
import { auth, db } from "../lib/firebase";

export function isRealFirebaseUid(uid?: string | null): uid is string {
  return Boolean(
    uid &&
      auth.currentUser?.uid === uid &&
      uid !== "local_guest_student" &&
      !uid.startsWith("local_") &&
      !uid.startsWith("test_")
  );
}

export async function syncStudentProfileCounts(
  uid: string | undefined | null,
  counts: { totalSessions?: number; notesCount?: number }
): Promise<boolean> {
  if (!isRealFirebaseUid(uid)) return false;
  const payload: Record<string, any> = { updatedAt: serverTimestamp() };
  if (typeof counts.totalSessions === "number") {
    payload.totalSessions = Math.max(0, Math.round(counts.totalSessions));
  }
  if (typeof counts.notesCount === "number") {
    payload.notesCount = Math.max(0, Math.round(counts.notesCount));
  }
  if (Object.keys(payload).length <= 1) return false;

  try {
    await updateDoc(doc(db, "studentProfiles", uid), payload);
    return true;
  } catch (err) {
    console.warn("[ProfileMetricsSync] Deferred profile count sync:", err);
    return false;
  }
}
