/**
 * cloudPayoutService.ts
 * Real-time Firestore synchronization for Student Referral UPI Payout Requests
 * Domain: Referral & Monetization (< 150 LOC)
 */
import { collection, doc, onSnapshot, getDocs, setDoc, query, where, limit, serverTimestamp } from "firebase/firestore";
import { auth, db } from "../../lib/firebase";
import { WithdrawalRecord, WITHDRAWALS_KEY } from "./referralTypes";
import { safeGetItem, safeSetItem } from "../safeStorage";
import { loadReferralState, saveReferralState } from "./referralAccountService";

function mapCloudPayoutDoc(docSnap: any): WithdrawalRecord {
  const d = docSnap.data();
  const amountINR = d.amountINR ?? d.amount ?? 0;
  return {
    id: docSnap.id,
    referenceId: d.referenceId || docSnap.id,
    userId: d.userId || "user_unknown",
    userName: d.userName || d.studentName || "Scholar",
    userEmail: d.userEmail,
    upiId: d.upiId || "",
    amountINR,
    amount: amountINR,
    status: d.status || "pending",
    requestedAt: d.requestedAt || new Date().toISOString(),
    processedAt: d.processedAt,
    adminNotes: d.adminNotes,
    rejectionReason: d.rejectionReason || (d.status === "rejected" ? d.adminNotes : undefined),
    utrNumber: d.utrNumber,
  };
}

/**
 * Merge cloud and local withdrawal records seamlessly
 */
export function mergeWithdrawalRecords(
  cloudRecords: WithdrawalRecord[],
  localRecords: WithdrawalRecord[]
): WithdrawalRecord[] {
  const map = new Map<string, WithdrawalRecord>();

  localRecords.forEach((rec) => {
    if (rec.id) map.set(rec.id, rec);
  });

  cloudRecords.forEach((rec) => {
    if (rec.id) map.set(rec.id, { ...map.get(rec.id), ...rec });
  });

  return Array.from(map.values()).sort((a, b) => {
    const tA = new Date(a.requestedAt).getTime() || 0;
    const tB = new Date(b.requestedAt).getTime() || 0;
    return tB - tA;
  });
}

/**
 * Save new withdrawal request to Firestore payout_requests collection
 */
export async function saveWithdrawalToCloud(record: WithdrawalRecord): Promise<boolean> {
  try {
    const docRef = doc(db, "payout_requests", record.id);
    await setDoc(docRef, { ...record, updatedAt: serverTimestamp() }, { merge: true });
    return true;
  } catch (err) {
    console.warn("[CloudPayoutService] Save to cloud failed:", err);
    return false;
  }
}

/**
 * Update withdrawal status (approved/rejected with UTR) in Firestore
 */
export async function updateCloudWithdrawalStatus(
  id: string,
  status: "approved" | "rejected",
  utrNumber?: string,
  adminNotes?: string
): Promise<boolean> {
  try {
    const docRef = doc(db, "payout_requests", id);
    await setDoc(
      docRef,
      {
        status,
        processedAt: new Date().toISOString(),
        ...(utrNumber ? { utrNumber } : {}),
        ...(adminNotes ? { adminNotes } : {}),
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
    return true;
  } catch (err) {
    console.warn("[CloudPayoutService] Update status failed:", err);
    return false;
  }
}

/**
 * Real-time listener for the authenticated student's own `payout_requests` documents
 */
export function subscribeToCloudPayoutRequests(
  callback: (records: WithdrawalRecord[]) => void,
  userId?: string
): () => void {
  const targetUid = userId || auth.currentUser?.uid;
  if (!targetUid || !auth.currentUser || targetUid.startsWith("local_") || targetUid.startsWith("test_")) {
    return () => {};
  }
  try {
    const colRef = collection(db, "payout_requests");
    const q = query(colRef, where("userId", "==", targetUid), limit(100));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const cloudRecords: WithdrawalRecord[] = [];
        snapshot.forEach((docSnap) => {
          cloudRecords.push(mapCloudPayoutDoc(docSnap));
        });

        const raw = safeGetItem(WITHDRAWALS_KEY, "[]");
        let local: WithdrawalRecord[] = [];
        try {
          local = JSON.parse(raw);
        } catch (_) {}

        const merged = mergeWithdrawalRecords(cloudRecords, local);
        safeSetItem(WITHDRAWALS_KEY, JSON.stringify(merged));

        const stdState = loadReferralState(auth.currentUser?.displayName || "Student", targetUid);
        const existingMap = new Map((stdState.withdrawals || []).map((w) => [w.id, w]));
        let hasChange = false;
        cloudRecords.forEach((cr) => {
          const prev = existingMap.get(cr.id);
          if (
            !prev ||
            prev.status !== cr.status ||
            prev.utrNumber !== cr.utrNumber ||
            prev.adminNotes !== cr.adminNotes
          ) {
            hasChange = true;
            existingMap.set(cr.id, { ...prev, ...cr });
          }
        });
        if (hasChange) {
          stdState.withdrawals = Array.from(existingMap.values()).sort(
            (a, b) => (new Date(b.requestedAt).getTime() || 0) - (new Date(a.requestedAt).getTime() || 0)
          );
          saveReferralState(stdState, targetUid, true);
        }

        if (typeof window !== "undefined") {
          try {
            window.dispatchEvent(new CustomEvent("cherry_referrals_updated", { detail: merged }));
          } catch (_) {}
        }

        callback(merged);
      },
      (error) => {
        console.warn("[CloudPayoutService] Snapshot error:", error);
      }
    );

    return unsubscribe;
  } catch (err) {
    console.warn("[CloudPayoutService] Setup failed:", err);
    return () => {};
  }
}

/**
 * One-off fetch of the authenticated student's own payout requests
 */
export async function fetchCloudPayoutRequestsOnce(userId?: string): Promise<WithdrawalRecord[]> {
  const targetUid = userId || auth.currentUser?.uid;
  if (!targetUid || !auth.currentUser || targetUid.startsWith("local_") || targetUid.startsWith("test_")) {
    return [];
  }
  try {
    const colRef = collection(db, "payout_requests");
    const q = query(colRef, where("userId", "==", targetUid), limit(100));
    const snap = await getDocs(q);
    const cloudRecords: WithdrawalRecord[] = [];
    snap.forEach((docSnap) => {
      cloudRecords.push(mapCloudPayoutDoc(docSnap));
    });

    const raw = safeGetItem(WITHDRAWALS_KEY, "[]");
    let local: WithdrawalRecord[] = [];
    try {
      local = JSON.parse(raw);
    } catch (_) {}

    const merged = mergeWithdrawalRecords(cloudRecords, local);
    safeSetItem(WITHDRAWALS_KEY, JSON.stringify(merged));
    return merged;
  } catch (err) {
    console.warn("[CloudPayoutService] One-off fetch failed:", err);
    return [];
  }
}

/**
 * Strictly sync only the 5 withdrawal-debit keys permitted by firestore.rules
 * (`isValidOwnerWithdrawalDebit`) on `student_referral_accounts/{userId}`.
 */
export async function syncWithdrawalDebitToCloud(
  userId: string,
  payload: {
    walletBalance: number;
    currentBalanceINR: number;
    totalWithdrawnINR: number;
    withdrawals: WithdrawalRecord[];
  }
): Promise<boolean> {
  const targetUid = userId || auth.currentUser?.uid;
  if (!targetUid || !auth.currentUser || targetUid.startsWith("local_") || targetUid.startsWith("test_")) {
    return false;
  }
  try {
    const docRef = doc(db, "student_referral_accounts", targetUid);
    await setDoc(
      docRef,
      {
        walletBalance: payload.walletBalance,
        currentBalanceINR: payload.currentBalanceINR,
        totalWithdrawnINR: payload.totalWithdrawnINR,
        withdrawals: payload.withdrawals,
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
    return true;
  } catch (err) {
    console.warn("[CloudPayoutService] Strict withdrawal debit sync failed:", err);
    return false;
  }
}
