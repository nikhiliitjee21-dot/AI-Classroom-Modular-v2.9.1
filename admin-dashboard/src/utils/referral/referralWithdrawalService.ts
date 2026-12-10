import { safeGetItem, safeSetItem } from "../safeStorage";
import {
  WithdrawalRecord,
  ReferralAccountState,
  WITHDRAWALS_KEY,
  isPendingPayoutStatus,
  normalizeWithdrawalRecord,
} from "./referralTypes";
import { getReferralCommissionConfig } from "./referralTierService";
import { loadReferralState, saveReferralState } from "./referralAccountService";
import { saveWithdrawalToCloud, updateCloudWithdrawalStatus } from "./cloudPayoutService";
import { syncCloudPayoutResolutionToStudentAccount } from "./cloudReferralService";

function dispatchReferralsUpdated(detail: any) {
  if (typeof window !== "undefined") {
    try {
      window.dispatchEvent(new CustomEvent("cherry_referrals_updated", { detail }));
    } catch (_) {}
  }
}

// In-memory mutex to prevent concurrent race conditions on rapid double-taps
const activeWithdrawalLocks = new Set<string>();

export function getAllWithdrawalRequests(_mergedStudents?: any): WithdrawalRecord[] {
  try {
    const raw = safeGetItem(WITHDRAWALS_KEY, "[]");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map((w) => normalizeWithdrawalRecord(w)) : [];
  } catch {
    return [];
  }
}

export function extractUtrAndNotes(
  utrOrNotes?: string,
  extraNotesOrMerged?: any,
  fallbackUtr?: string
): { resolvedUtr: string; resolvedNotes?: string } {
  const raw = typeof utrOrNotes === "string" ? utrOrNotes.trim() : "";
  const explicitNotes = typeof extraNotesOrMerged === "string" ? extraNotesOrMerged.trim() : undefined;

  if (raw) {
    const prefixed = raw.match(/^UTR:\s*([^\s].*?)(?:\s+-\s+(.+))?$/i);
    if (prefixed) {
      return {
        resolvedUtr: prefixed[1].trim(),
        resolvedNotes: [prefixed[2]?.trim(), explicitNotes].filter(Boolean).join(" - ") || raw,
      };
    }
    if (explicitNotes !== undefined || !raw.includes(" ")) {
      return {
        resolvedUtr: raw,
        resolvedNotes: explicitNotes || raw,
      };
    }
    return {
      resolvedUtr: fallbackUtr || raw,
      resolvedNotes: raw,
    };
  }

  return {
    resolvedUtr: fallbackUtr || `UTR${Date.now()}`,
    resolvedNotes: explicitNotes,
  };
}

export function requestWithdrawal(
  arg1: any,
  arg2?: any,
  arg3?: any,
  arg4?: any,
  arg5?: any
): { success: boolean; message: string; record?: WithdrawalRecord; updatedState?: ReferralAccountState } {
  let state: ReferralAccountState;
  let amountINR: number;
  let upiId: string;
  let userId: string;
  let userName: string;

  if (typeof arg1 === "object" && arg1 !== null) {
    state = { ...arg1 };
    amountINR = Number(arg2) || 0;
    upiId = String(arg3 || "").trim();
    userId = String(arg4 || state.userId || "user_local");
    userName = String(arg5 || state.userName || "Student");
  } else {
    userId = String(arg1 || "user_local");
    userName = String(arg2 || "Student");
    upiId = String(arg3 || "").trim();
    amountINR = Number(arg4) || 0;
    state = loadReferralState(userName, userId);
  }

  // 0. Frozen / Suspended Account Guard
  if (state.isFrozen || state.status === "frozen" || state.status === "suspended") {
    return {
      success: false,
      message:
        state.freezeReason ||
        (state.status === "suspended"
          ? "Referral account is suspended. Withdrawals are disabled."
          : "Referral account is frozen. Withdrawals cannot be requested."),
      updatedState: state,
    };
  }

  // 1. Concurrency Mutex Lock: Prevent concurrent clicks within 2 seconds
  if (activeWithdrawalLocks.has(userId)) {
    return {
      success: false,
      message: "A withdrawal request is currently processing. Please wait a moment.",
      updatedState: state,
    };
  }

  // 2. Duplicate Idempotency Guard: Prevent duplicate submissions within 8 seconds
  const now = Date.now();
  const recentDuplicate = (state.withdrawals || []).find((w) => {
    if (w.status !== "pending") return false;
    const reqTime = new Date(w.requestedAt).getTime();
    return (now - reqTime < 8000) || (w.upiId === upiId && w.amountINR === amountINR && now - reqTime < 45000);
  });

  if (recentDuplicate) {
    return {
      success: false,
      message: "A pending withdrawal request is already in progress. Please wait for it to be processed.",
      updatedState: state,
    };
  }

  if (!upiId || !upiId.includes("@")) {
    return {
      success: false,
      message: "Please enter a valid UPI ID (e.g. name@oksbi).",
      updatedState: state,
    };
  }

  const config = getReferralCommissionConfig();
  const minLimit = config.minWithdrawalLimit || config.minimumWithdrawalINR || 50;

  if (amountINR < minLimit) {
    return {
      success: false,
      message: `Minimum withdrawal amount is ₹${minLimit}.`,
      updatedState: state,
    };
  }

  const currentBalance = state.walletBalance ?? state.currentBalanceINR ?? 0;
  if (amountINR > currentBalance) {
    return {
      success: false,
      message: "Insufficient wallet balance.",
      updatedState: state,
    };
  }

  activeWithdrawalLocks.add(userId);
  setTimeout(() => activeWithdrawalLocks.delete(userId), 2500);

  const record: WithdrawalRecord = {
    id: `wdr_${Date.now()}`,
    userId,
    userName,
    upiId,
    amount: amountINR,
    amountINR,
    status: "pending",
    requestedAt: new Date().toISOString(),
  };

  state.walletBalance = currentBalance - amountINR;
  state.currentBalanceINR = state.walletBalance;
  state.totalWithdrawnINR = (state.totalWithdrawnINR || 0) + amountINR;
  state.withdrawals = [record, ...(state.withdrawals || [])];
  saveReferralState(state, userId);

  const allWd = getAllWithdrawalRequests();
  const updatedAllWd = [record, ...allWd.filter((w) => w.id !== record.id)];
  safeSetItem(WITHDRAWALS_KEY, JSON.stringify(updatedAllWd));
  if (typeof window !== "undefined") {
    try {
      window.dispatchEvent(new CustomEvent("cherry_referrals_updated", { detail: updatedAllWd }));
    } catch (_) {}
  }
  saveWithdrawalToCloud(record).catch((e) => console.warn("Cloud payout save deferred:", e));

  return {
    success: true,
    message: "Withdrawal requested successfully!",
    record,
    updatedState: state,
  };
}

export function approveWithdrawalRequest(
  id: string,
  utrOrNotes?: string,
  notesOrMerged?: any
): { success: boolean; message: string } {
  const all = getAllWithdrawalRequests();
  const target = all.find((w) => w.id === id);
  if (!target) {
    return { success: false, message: "Withdrawal request not found." };
  }
  if (!isPendingPayoutStatus(target.status)) {
    return { success: false, message: `Payout request is already ${target.status}.` };
  }
  const { resolvedUtr, resolvedNotes } = extractUtrAndNotes(utrOrNotes, notesOrMerged, target.utrNumber);
  const processedAt = new Date().toISOString();
  const updated = all.map((w) =>
    w.id === id
      ? normalizeWithdrawalRecord({
          ...w,
          status: "approved" as WithdrawalRecord["status"],
          processedAt,
          adminNotes: resolvedNotes,
          utrNumber: resolvedUtr,
        })
      : w
  );
  safeSetItem(WITHDRAWALS_KEY, JSON.stringify(updated));

  try {
    const studentState = loadReferralState(target.userName, target.userId);
    studentState.withdrawals = (studentState.withdrawals || []).map((w) =>
      w.id === id
        ? { ...w, status: "approved" as WithdrawalRecord["status"], processedAt, adminNotes: resolvedNotes, utrNumber: resolvedUtr }
        : w
    );
    saveReferralState(studentState, target.userId);
  } catch (err) {
    console.warn("[ReferralWithdrawal] Error updating student account state:", err);
  }

  dispatchReferralsUpdated(updated);
  updateCloudWithdrawalStatus(id, "approved", resolvedUtr, resolvedNotes).catch((e) =>
    console.warn("Cloud payout approval deferred:", e)
  );
  void syncCloudPayoutResolutionToStudentAccount({
    studentId: target.userId,
    studentName: target.userName,
    withdrawalId: id,
    nextStatus: "approved",
    utrNumber: resolvedUtr,
    adminNotes: resolvedNotes,
    processedAt,
  });
  const payoutAmt = target.amountINR ?? target.amount ?? 0;
  return { success: true, message: `Approved payout of ₹${payoutAmt} for ${target.userName || "Student"} ✅` };
}

export function rejectWithdrawalRequest(id: string, notes?: string, _mergedStudents?: any): { success: boolean; message: string } {
  const all = getAllWithdrawalRequests();
  const target = all.find((w) => w.id === id);
  if (!target) {
    return { success: false, message: "Withdrawal request not found." };
  }
  if (!isPendingPayoutStatus(target.status)) {
    return { success: false, message: `Payout request is already ${target.status}; refund skipped.` };
  }
  const refundAmt = target.amountINR ?? target.amount ?? 0;
  const processedAt = new Date().toISOString();
  const state = loadReferralState(target.userName, target.userId);
  state.currentBalanceINR = (state.currentBalanceINR || 0) + refundAmt;
  state.walletBalance = state.currentBalanceINR;
  state.totalWithdrawnINR = Math.max(0, (state.totalWithdrawnINR || 0) - refundAmt);
  state.withdrawals = (state.withdrawals || []).map((w) =>
    w.id === id
      ? { ...w, status: "rejected" as WithdrawalRecord["status"], processedAt, adminNotes: notes, rejectionReason: notes }
      : w
  );
  saveReferralState(state, target.userId);

  const updated = all.map((w) =>
    w.id === id
      ? normalizeWithdrawalRecord({ ...w, status: "rejected" as WithdrawalRecord["status"], processedAt, adminNotes: notes, rejectionReason: notes })
      : w
  );
  safeSetItem(WITHDRAWALS_KEY, JSON.stringify(updated));
  dispatchReferralsUpdated(updated);

  updateCloudWithdrawalStatus(id, "rejected", undefined, notes).catch((e) =>
    console.warn("Cloud payout reject deferred:", e)
  );
  void syncCloudPayoutResolutionToStudentAccount({
    studentId: target.userId,
    studentName: target.userName,
    withdrawalId: id,
    nextStatus: "rejected",
    refundAmountINR: refundAmt,
    adminNotes: notes,
    processedAt,
  });
  return { success: true, message: `Rejected payout request. ₹${refundAmt} refunded to student wallet. 🔄` };
}
