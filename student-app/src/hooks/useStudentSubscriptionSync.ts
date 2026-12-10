/**
 * useStudentSubscriptionSync.ts
 * Real-time student subscription synchronization hook (< 70 LOC)
 * Ensures Admin UTR approvals & Bonus Pro grants reflect instantly in Student Dashboard
 */
import { useEffect, useRef } from "react";
import { doc, onSnapshot } from "firebase/firestore";
import { db, auth } from "../lib/firebase";
import { safeGetItem, safeSetItem } from "../utils/safeStorage";
import {
  CURRENT_USER_SUB_KEY,
  SubscriptionState,
  getInitialSubscriptionState,
} from "../utils/subscription/subscriptionTypes";

export function deriveSyncedSubscriptionState(
  data: any,
  nowMs = Date.now()
): SubscriptionState {
  const expiryTime = data?.expiresAt
    ? typeof data.expiresAt === "number"
      ? data.expiresAt
      : new Date(data.expiresAt).getTime()
    : data?.expiryDate
    ? new Date(data.expiryDate).getTime()
    : 0;

  const isStillValid = expiryTime > nowMs;
  const isActive = data?.status === "active" && isStillValid;

  if (isActive) {
    return {
      isSubscribed: true,
      isPro: true,
      activePlan: {
        id: data.planId || "pro_plan",
        name: data.planName || "Pro Plan",
        price: data.amountINR || 149,
        priceINR: data.amountINR || 149,
        durationMonths: 6,
        features: [],
      },
      expiryDate: new Date(expiryTime).toISOString(),
      subscriptionRecord: data,
    };
  }

  return {
    ...getInitialSubscriptionState(),
    isSubscribed: false,
    isPro: false,
    subscriptionRecord: data,
  };
}

export function useStudentSubscriptionSync(
  studentId?: string,
  onToast?: (message: string, type?: "info" | "success" | "error" | "warning") => void
) {
  const activeStudentId = studentId || auth.currentUser?.uid;
  const onToastRef = useRef(onToast);
  onToastRef.current = onToast;
  const lastEmittedStateRef = useRef<string>("");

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
      const subRef = doc(db, "student_subscriptions", activeStudentId);
      const unsub = onSnapshot(
        subRef,
        (snapshot) => {
          if (!snapshot.exists()) return;
          const data = snapshot.data() as any;

          let wasSubscribed = false;
          try {
            const prevRaw = safeGetItem(CURRENT_USER_SUB_KEY, "");
            if (prevRaw) {
              wasSubscribed = Boolean(JSON.parse(prevRaw)?.isSubscribed);
            }
          } catch {}

          const freshState = deriveSyncedSubscriptionState(data);
          const serialized = JSON.stringify(freshState);

          if (serialized !== lastEmittedStateRef.current) {
            lastEmittedStateRef.current = serialized;
            safeSetItem(CURRENT_USER_SUB_KEY, serialized);
            if (typeof window !== "undefined") {
              window.dispatchEvent(
                new CustomEvent("cherry_subscription_updated", { detail: freshState })
              );
            }
            if (wasSubscribed && !freshState.isSubscribed) {
              onToastRef.current?.(
                data.status === "revoked"
                  ? "Aapka Pro subscription admin dwara revoke kar diya gaya hai."
                  : "Aapka Pro subscription expire ho gaya hai.",
                "warning"
              );
            }
          }
        },
        (error) => {
          console.warn("[StudentSubscriptionSync] Snapshot warning:", error);
        }
      );

      return () => unsub();
    } catch (err) {
      console.warn("[StudentSubscriptionSync] Listener note:", err);
      return () => {};
    }
  }, [activeStudentId]);
}
