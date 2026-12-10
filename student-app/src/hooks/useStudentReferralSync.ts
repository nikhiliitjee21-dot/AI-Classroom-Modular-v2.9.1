/**
 * useStudentReferralSync.ts
 * Real-time Firestore listener for Student Referral Account (wallet adjustments, freezes, fraud flags, tiers).
 */
import { useEffect, useRef } from "react";
import { doc, onSnapshot } from "firebase/firestore";
import { auth, db } from "../lib/firebase";
import { loadReferralState, saveReferralState } from "../utils/referral/referralAccountService";
import { subscribeToCloudPayoutRequests } from "../utils/referral/cloudPayoutService";

export function mergeCloudReferralUpdate(localState: any, cloudData: any) {
  const nextBalance =
    cloudData?.currentBalanceINR ?? cloudData?.walletBalance ?? localState.currentBalanceINR ?? 0;
  return {
    ...localState,
    walletBalance: nextBalance,
    currentBalanceINR: nextBalance,
    totalEarningsINR: cloudData?.totalEarningsINR ?? localState.totalEarningsINR ?? 0,
    totalWithdrawnINR: cloudData?.totalWithdrawnINR ?? localState.totalWithdrawnINR ?? 0,
    directReferralsCount: cloudData?.directReferralsCount ?? localState.directReferralsCount ?? 0,
    tierCounts: cloudData?.tierCounts || localState.tierCounts,
    activities: Array.isArray(cloudData?.activities) ? cloudData.activities : localState.activities,
    referredUsers: Array.isArray(cloudData?.referredUsers) ? cloudData.referredUsers : localState.referredUsers,
    withdrawals: Array.isArray(cloudData?.withdrawals) ? cloudData.withdrawals : localState.withdrawals,
    lastMissedEarning: cloudData?.lastMissedEarning ?? localState.lastMissedEarning,
    status: cloudData?.status ?? localState.status,
    isFrozen:
      typeof cloudData?.isFrozen === "boolean" ? cloudData.isFrozen : localState.isFrozen,
    freezeReason: cloudData?.freezeReason ?? localState.freezeReason,
    fraudFlags: Array.isArray(cloudData?.fraudFlags)
      ? cloudData.fraudFlags
      : localState.fraudFlags,
    planTierMonths: cloudData?.planTierMonths ?? localState.planTierMonths,
  };
}

export function useStudentReferralSync(
  studentId?: string,
  onToast?: (message: string, type?: "info" | "success" | "error" | "warning") => void
) {
  const activeStudentId = studentId || auth.currentUser?.uid;
  const onToastRef = useRef(onToast);
  onToastRef.current = onToast;
  const lastSerializedRef = useRef<string>("");

  useEffect(() => {
    if (
      !activeStudentId ||
      !auth.currentUser ||
      activeStudentId.startsWith("local_") ||
      activeStudentId.startsWith("test_")
    ) {
      return;
    }

    try {
      const ref = doc(db, "student_referral_accounts", activeStudentId);
      const unsub = onSnapshot(
        ref,
        (snap) => {
          if (!snap.exists()) return;
          const cloudData = snap.data() as any;
          const localState = loadReferralState(auth.currentUser?.displayName || "Student", activeStudentId);
          const merged = mergeCloudReferralUpdate(localState, cloudData);
          const serialized = JSON.stringify(merged);

          if (serialized !== lastSerializedRef.current) {
            lastSerializedRef.current = serialized;
            saveReferralState(merged, activeStudentId, true);
            if (cloudData?.isFrozen && !localState?.isFrozen) {
              onToastRef.current?.("Your referral account has been frozen by Admin.", "warning");
            }
          }
        },
        (err) => {
          console.warn("[StudentReferralSync] Snapshot warning:", err);
        }
      );

      const knownStatuses = new Map<string, string>();
      const unsubPayouts = subscribeToCloudPayoutRequests((records) => {
        for (const w of records) {
          const prevStatus = knownStatuses.get(w.id);
          knownStatuses.set(w.id, w.status);
          if (!prevStatus || prevStatus === w.status) continue;
          if (w.status === "approved" || w.status === "successful") {
            onToastRef.current?.(
              `🎉 Payout Approved! ₹${w.amountINR} sent to ${w.upiId} (UTR: ${w.utrNumber || "Verified"})`,
              "success"
            );
          } else if (w.status === "rejected") {
            onToastRef.current?.(
              `Payout of ₹${w.amountINR} was rejected & refunded to your wallet (${w.rejectionReason || w.adminNotes || "Check UPI ID"})`,
              "warning"
            );
          }
        }
      }, activeStudentId);

      return () => {
        unsub();
        unsubPayouts();
      };
    } catch {
      return () => {};
    }
  }, [activeStudentId]);
}
