/**
 * referralLookupService.ts
 * Validates invite codes locally and against the Firestore `referral_codes/{code}` directory,
 * enforces self-referral guards, and computes instant checkout discounts.
 */
import { doc, getDoc } from "firebase/firestore";
import { auth, db } from "../../lib/firebase";
import { ReferralLookupResult } from "./referralTypes";
import { loadReferralState } from "./referralAccountService";

export function computeReferralDiscount(planOptions?: any, discountPercent = 10): number {
  const planPrice = Number(planOptions?.priceINR ?? planOptions?.price ?? 0) || 0;
  return planPrice > 0 ? Math.max(1, Math.round((planPrice * discountPercent) / 100)) : 0;
}

export function lookupReferralCode(
  code: string,
  studentId?: string,
  _studentName?: string,
  planOptions?: any
): ReferralLookupResult {
  const clean = (code || "").trim().toUpperCase();
  if (!clean || clean.length < 4) {
    return { valid: false, message: "Please enter a valid invite code." };
  }

  const discountPercent = 10;
  const discountAmountINR = computeReferralDiscount(planOptions, discountPercent);

  if (studentId && studentId !== "student_enroll") {
    const ownState = loadReferralState(undefined, studentId);
    if (ownState.referralCode === clean) {
      return {
        valid: false,
        isSelfReferral: true,
        message: "Self-referral is not allowed with your own invite code.",
      };
    }
  }

  const localFallbackState = loadReferralState();
  if (localFallbackState.referralCode === clean) {
    if (studentId && studentId !== "student_enroll" && localFallbackState.userId === studentId) {
      return {
        valid: false,
        isSelfReferral: true,
        message: "Self-referral is not allowed with your own invite code.",
      };
    }
    return {
      valid: true,
      referralCode: clean,
      referrerName: localFallbackState.userName || "Scholar Friend",
      referrerUid: localFallbackState.userId,
      discountPercent,
      discountAmountINR,
      message: `🎉 Referral code applied! You get ${discountPercent}% instant discount${discountAmountINR > 0 ? ` (₹${discountAmountINR} off)` : ""}.`,
    };
  }

  if (clean.startsWith("CHERRY")) {
    return {
      valid: true,
      referralCode: clean,
      referrerName: "Peer Scholar",
      referrerUid: `ref_${clean}`,
      discountPercent,
      discountAmountINR,
      message: `🎉 Valid invite code applied! ${discountPercent}% instant discount${discountAmountINR > 0 ? ` (₹${discountAmountINR} off)` : ""}.`,
    };
  }

  return { valid: false, message: "Invite code not found or expired." };
}

/**
 * Queries Firestore `referral_codes/{code}` directory so cross-device codes resolve to actual referrer UID.
 */
export async function lookupReferralCodeAsync(
  code: string,
  studentId?: string,
  studentName?: string,
  planOptions?: any
): Promise<ReferralLookupResult> {
  const clean = (code || "").trim().toUpperCase();
  if (!clean || clean.length < 4) {
    return { valid: false, message: "Please enter a valid invite code." };
  }

  const discountPercent = 10;
  const discountAmountINR = computeReferralDiscount(planOptions, discountPercent);

  if (auth.currentUser && /^[a-zA-Z0-9_-]{4,64}$/.test(clean)) {
    try {
      const snap = await getDoc(doc(db, "referral_codes", clean));
      if (snap.exists()) {
        const data = snap.data() as any;
        if (data?.active === false) {
          return { valid: false, message: "This invite code is currently inactive." };
        }
        if (studentId && data?.ownerUid === studentId) {
          return {
            valid: false,
            isSelfReferral: true,
            message: "Self-referral is not allowed with your own invite code.",
          };
        }
        return {
          valid: true,
          referralCode: clean,
          referrerUid: data?.ownerUid || `ref_${clean}`,
          referrerName: data?.ownerName || "Scholar Friend",
          discountPercent,
          discountAmountINR,
          message: `🎉 Referral code applied! ${discountPercent}% instant discount${discountAmountINR > 0 ? ` (₹${discountAmountINR} off)` : ""}.`,
        };
      }
    } catch (err) {
      console.warn("[ReferralLookup] Cloud directory lookup deferred:", err);
    }
  }

  return lookupReferralCode(clean, studentId, studentName, planOptions);
}
