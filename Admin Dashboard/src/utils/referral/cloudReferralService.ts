/**
 * cloudReferralService.ts
 * Real-time Firestore sync for Student Referral Accounts across Student App & Admin Dashboard.
 */
import {
  collection,
  doc,
  limit,
  onSnapshot,
  getDoc,
  getDocs,
  query,
  setDoc,
  serverTimestamp,
} from "firebase/firestore";
import { db, auth } from "../../lib/firebase";
import { safeGetItem, safeSetItem } from "../safeStorage";
import { SUMMARIES_KEY, StudentReferralSummary } from "./referralTypes";

const REFERRAL_ACCOUNTS_COLLECTION = "student_referral_accounts";

export function mapCloudDocToSummary(id: string, data: any): StudentReferralSummary {
  const bal = Number(data?.currentBalanceINR ?? data?.walletBalance ?? 0);
  const earned = Number(data?.totalEarningsINR ?? data?.totalEarned ?? 0);
  const withdrawn = Number(data?.totalWithdrawnINR ?? data?.withdrawnAmount ?? 0);
  const direct = Number(data?.directReferralsCount ?? data?.referralsCount ?? 0);
  const level5 = Number(data?.level5NetworkCount ?? 0);

  return {
    studentId: data?.studentId || data?.userId || id,
    studentName: data?.studentName || data?.userName || "Scholar",
    studentEmail: data?.studentEmail,
    referralCode: data?.referralCode || `CHERRY${id.slice(-4).toUpperCase()}`,
    totalEarningsINR: earned,
    totalEarned: earned,
    currentBalanceINR: bal,
    walletBalance: bal,
    totalWithdrawnINR: withdrawn,
    withdrawnAmount: withdrawn,
    referralsCount: direct,
    totalTeamMembers: Number(data?.totalTeamMembers ?? direct + level5),
    status: data?.status || (data?.isFrozen ? "frozen" : "active"),
    isFrozen: Boolean(data?.isFrozen),
    freezeReason: data?.freezeReason,
    fraudFlags: Array.isArray(data?.fraudFlags) ? data.fraudFlags : [],
    planTierMonths: Number(data?.planTierMonths || 1),
    joinedAt: data?.joinedAt || Date.now(),
  };
}

export async function syncReferralAccountPatchToCloud(
  studentId: string,
  patch: Record<string, any>
): Promise<boolean> {
  if (!studentId || studentId.startsWith("local_") || !auth.currentUser) {
    return false;
  }
  try {
    const ref = doc(db, REFERRAL_ACCOUNTS_COLLECTION, studentId);
    await setDoc(
      ref,
      {
        ...patch,
        studentId,
        userId: studentId,
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
    return true;
  } catch (err) {
    console.warn("[CloudReferralService] Failed syncing referral patch:", err);
    return false;
  }
}

export async function fetchCloudReferralSummariesOnce(): Promise<StudentReferralSummary[]> {
  if (!auth.currentUser) return [];
  try {
    const q = query(collection(db, REFERRAL_ACCOUNTS_COLLECTION), limit(100));
    const snap = await getDocs(q);
    const list: StudentReferralSummary[] = [];
    snap.forEach((d) => list.push(mapCloudDocToSummary(d.id, d.data())));
    if (list.length > 0) {
      safeSetItem(SUMMARIES_KEY, JSON.stringify(list));
    }
    return list;
  } catch (err) {
    console.warn("[CloudReferralService] Initial fetch skipped/failed:", err);
    return [];
  }
}

export function subscribeToCloudReferralAccounts(
  onChange: (summaries: StudentReferralSummary[]) => void
): () => void {
  if (!auth.currentUser) return () => {};
  try {
    const q = query(collection(db, REFERRAL_ACCOUNTS_COLLECTION), limit(100));
    return onSnapshot(
      q,
      (snap) => {
        const list: StudentReferralSummary[] = [];
        snap.forEach((d) => list.push(mapCloudDocToSummary(d.id, d.data())));
        if (list.length > 0) {
          safeSetItem(SUMMARIES_KEY, JSON.stringify(list));
        }
        onChange(list);
      },
      (err) => {
        console.warn("[CloudReferralService] Snapshot warning:", err);
      }
    );
  } catch {
    return () => {};
  }
}

/**
 * Syncs payout approval UTR or rejection wallet refund directly onto the student's cloud referral account.
 * Fetches existing Firestore balances first so Admin never clobbers cloud balances with empty local storage.
 */
export async function syncCloudPayoutResolutionToStudentAccount(params: {
  studentId: string;
  studentName?: string;
  withdrawalId: string;
  nextStatus: "approved" | "rejected";
  refundAmountINR?: number;
  utrNumber?: string;
  adminNotes?: string;
  processedAt: string;
}): Promise<boolean> {
  const { studentId, withdrawalId, nextStatus, refundAmountINR = 0, utrNumber, adminNotes, processedAt } = params;
  if (!studentId || studentId.startsWith("local_") || studentId.startsWith("user_unknown") || !auth.currentUser) {
    return false;
  }
  try {
    const ref = doc(db, REFERRAL_ACCOUNTS_COLLECTION, studentId);
    const snap = await getDoc(ref);
    const existing = snap.exists() ? (snap.data() as any) : {};
    const existingWithdrawals: any[] = Array.isArray(existing.withdrawals) ? existing.withdrawals : [];
    const updatedWithdrawals = existingWithdrawals.map((w) =>
      w.id === withdrawalId
        ? {
            ...w,
            status: nextStatus,
            processedAt,
            ...(utrNumber ? { utrNumber } : {}),
            ...(adminNotes ? { adminNotes, ...(nextStatus === "rejected" ? { rejectionReason: adminNotes } : {}) } : {}),
          }
        : w
    );

    const patch: Record<string, any> = {
      withdrawals: updatedWithdrawals,
      updatedAt: serverTimestamp(),
    };

    if (nextStatus === "rejected" && refundAmountINR > 0) {
      const currentCloudBal = Number(existing.currentBalanceINR ?? existing.walletBalance ?? 0) || 0;
      const currentCloudWithdrawn = Number(existing.totalWithdrawnINR ?? 0) || 0;
      const nextBal = currentCloudBal + refundAmountINR;
      patch.currentBalanceINR = nextBal;
      patch.walletBalance = nextBal;
      patch.totalWithdrawnINR = Math.max(0, currentCloudWithdrawn - refundAmountINR);
    }

    await setDoc(ref, { studentId, userId: studentId, ...patch }, { merge: true });

    // Update cached admin summary row if present
    try {
      const rawSummaries = safeGetItem(SUMMARIES_KEY, "[]");
      const summaries = JSON.parse(rawSummaries);
      if (Array.isArray(summaries) && summaries.length > 0 && nextStatus === "rejected") {
        const updatedSummaries = summaries.map((s: any) =>
          s.studentId === studentId
            ? {
                ...s,
                currentBalanceINR: patch.currentBalanceINR ?? s.currentBalanceINR,
                walletBalance: patch.walletBalance ?? s.walletBalance,
                totalWithdrawnINR: patch.totalWithdrawnINR ?? s.totalWithdrawnINR,
                withdrawnAmount: patch.totalWithdrawnINR ?? s.withdrawnAmount,
              }
            : s
        );
        safeSetItem(SUMMARIES_KEY, JSON.stringify(updatedSummaries));
      }
    } catch (_) {}

    return true;
  } catch (err) {
    console.warn("[CloudReferralService] Payout resolution account sync failed:", err);
    return false;
  }
}
