import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";
import { auth, db } from "../../lib/firebase";
import { safeGetItem, safeSetItem } from "../safeStorage";
import {
  ReferralAccountState,
  ReferralLookupResult,
  REFERRAL_STATE_KEY,
} from "./referralTypes";
import {
  calculateTieredReferralReward,
  getDynamicTierConfig,
  getPlanReferralTiers,
  getReferralCommissionConfig,
} from "./referralTierService";

export function loadReferralState(nameOrId?: string, uid?: string): ReferralAccountState {
  const effectiveUid = uid || (nameOrId && nameOrId.startsWith("user_") ? nameOrId : "local_user");
  const key = `${REFERRAL_STATE_KEY}_${effectiveUid}`;
  try {
    const raw =
      safeGetItem(key, "") ||
      (effectiveUid === "local_user" ? safeGetItem(REFERRAL_STATE_KEY, "") : "");
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed) {
        const bal = parsed.walletBalance ?? parsed.currentBalanceINR ?? 0;
        return {
          userId: parsed.userId || effectiveUid,
          userName: parsed.userName || (typeof nameOrId === "string" && !nameOrId.startsWith("user_") ? nameOrId : "Student"),
          referralCode: parsed.referralCode || `CHERRY${effectiveUid.slice(-4).toUpperCase()}`,
          walletBalance: bal,
          currentBalanceINR: bal,
          totalEarningsINR: parsed.totalEarningsINR ?? 0,
          totalWithdrawnINR: parsed.totalWithdrawnINR ?? 0,
          directReferralsCount: parsed.directReferralsCount ?? 0,
          level5NetworkCount: parsed.level5NetworkCount ?? 0,
          tierCounts: parsed.tierCounts || { 1: parsed.directReferralsCount || 0, 2: 0, 3: 0, 4: 0, 5: 0 },
          activities: parsed.activities || [],
          withdrawals: parsed.withdrawals || [],
          referredUsers: parsed.referredUsers || [],
          lastMissedEarning: parsed.lastMissedEarning,
          status: parsed.status || (parsed.isFrozen ? "frozen" : "active"),
          isFrozen: Boolean(parsed.isFrozen || parsed.status === "frozen"),
          freezeReason: parsed.freezeReason,
          fraudFlags: Array.isArray(parsed.fraudFlags) ? parsed.fraudFlags : [],
          planTierMonths: parsed.planTierMonths,
        };
      }
    }
  } catch {}

  const initial: ReferralAccountState = {
    userId: effectiveUid,
    userName: typeof nameOrId === "string" && !nameOrId.startsWith("user_") ? nameOrId : "Student",
    referralCode: `CHERRY${effectiveUid.slice(-4).toUpperCase()}`,
    walletBalance: 0,
    currentBalanceINR: 0,
    totalEarningsINR: 0,
    totalWithdrawnINR: 0,
    directReferralsCount: 0,
    level5NetworkCount: 0,
    tierCounts: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
    activities: [],
    withdrawals: [],
    referredUsers: [],
  };
  saveReferralState(initial, effectiveUid);
  return initial;
}

export function saveReferralState(state: ReferralAccountState, uid?: string): void {
  const effectiveUid = uid || state.userId || "local_user";
  state.walletBalance = state.walletBalance ?? state.currentBalanceINR ?? 0;
  state.currentBalanceINR = state.currentBalanceINR ?? state.walletBalance ?? 0;
  safeSetItem(`${REFERRAL_STATE_KEY}_${effectiveUid}`, JSON.stringify(state));
  if (effectiveUid === "local_user") {
    safeSetItem(REFERRAL_STATE_KEY, JSON.stringify(state));
  }
  if (typeof window !== "undefined") {
    try {
      window.dispatchEvent(new CustomEvent("cherry_referrals_updated", { detail: state }));
    } catch (_) {}
  }
}

export function lookupReferralCode(
  code: string,
  _studentId?: string,
  _studentName?: string,
  _planOptions?: any
): ReferralLookupResult {
  const clean = (code || "").trim().toUpperCase();
  if (!clean || clean.length < 4) {
    return { valid: false, message: "Please enter a valid invite code." };
  }

  // Check locally
  const state = loadReferralState();
  if (state.referralCode === clean) {
    return {
      valid: true,
      referrerName: "Scholar Friend",
      referrerUid: state.userId,
      discountPercent: 10,
      message: "🎉 Referral code applied! You get a 10% instant discount.",
    };
  }

  // Accept general format CHERRY*
  if (clean.startsWith("CHERRY")) {
    return {
      valid: true,
      referrerName: "Peer Scholar",
      referrerUid: `ref_${clean}`,
      discountPercent: 10,
      message: "🎉 Valid invite code applied! 10% instant discount credited.",
    };
  }

  return { valid: false, message: "Invite code not found or expired." };
}

export async function distributeAndCreditReferralCommission(params: {
  referralCode?: string;
  referrerCode?: string;
  referrerUid?: string;
  referrerName?: string;
  newStudentId?: string;
  newStudentName?: string;
  newStudentGrade?: string;
  newStudentEmail?: string;
  buyerUid?: string;
  buyerName?: string;
  amountINR?: number;
  planPriceINR?: number;
  planDurationMonths?: number;
  planId?: string;
  planName?: string;
  [key: string]: any;
}): Promise<{ success: boolean; message: string; isSelfReferral?: boolean; creditedAmountINR?: number; referrerUid?: string }> {
  const code = (params.referralCode || params.referrerCode || "").trim().toUpperCase();
  const buyerId = String(params.newStudentId || params.buyerUid || "").trim();
  const buyerName = params.newStudentName || params.buyerName || "Student";
  if (!code) {
    return { success: false, message: "No referral code provided." };
  }

  let resolvedReferrerUid = params.referrerUid && !params.referrerUid.startsWith("ref_") ? params.referrerUid : "";
  let resolvedReferrerName = params.referrerName || "Scholar";

  if (!resolvedReferrerUid && auth.currentUser && /^[a-zA-Z0-9_-]{4,64}$/.test(code)) {
    try {
      const codeSnap = await getDoc(doc(db, "referral_codes", code));
      if (codeSnap.exists()) {
        const d = codeSnap.data() as any;
        if (d?.ownerUid) resolvedReferrerUid = String(d.ownerUid);
        if (d?.ownerName) resolvedReferrerName = String(d.ownerName);
      }
    } catch (_) {}
  }

  if (!resolvedReferrerUid || resolvedReferrerUid.startsWith("ref_")) {
    return { success: false, message: "Referrer account could not be verified for commission credit." };
  }

  const buyerState = buyerId ? loadReferralState(buyerName, buyerId) : null;
  if ((buyerId && buyerId === resolvedReferrerUid) || (buyerState && buyerState.referralCode === code)) {
    return { success: false, message: "Self-referral is not permitted.", isSelfReferral: true };
  }

  let referrerState = loadReferralState(resolvedReferrerName, resolvedReferrerUid);
  if (auth.currentUser && !resolvedReferrerUid.startsWith("local_")) {
    try {
      const refSnap = await getDoc(doc(db, "student_referral_accounts", resolvedReferrerUid));
      if (refSnap.exists()) {
        const cloud = refSnap.data() as any;
        const bal = Number(cloud.currentBalanceINR ?? cloud.walletBalance ?? referrerState.walletBalance ?? 0);
        referrerState = {
          ...referrerState,
          ...cloud,
          userId: resolvedReferrerUid,
          walletBalance: bal,
          currentBalanceINR: bal,
          totalEarningsINR: Number(cloud.totalEarningsINR ?? referrerState.totalEarningsINR ?? 0),
          directReferralsCount: Number(cloud.directReferralsCount ?? referrerState.directReferralsCount ?? 0),
          tierCounts: cloud.tierCounts || referrerState.tierCounts,
          activities: Array.isArray(cloud.activities) ? cloud.activities : referrerState.activities,
          referredUsers: Array.isArray(cloud.referredUsers) ? cloud.referredUsers : referrerState.referredUsers,
        };
      }
    } catch (_) {}
  }

  if (referrerState.isFrozen || referrerState.status === "frozen" || referrerState.status === "suspended") {
    return { success: false, message: "Referrer account is frozen/suspended; commission paused." };
  }

  if (buyerId && (referrerState.referredUsers || []).some((u) => u.id === buyerId)) {
    return { success: false, message: "Referral reward already credited for this student." };
  }

  const config = getReferralCommissionConfig();
  const referrerMonths = Number(referrerState.planTierMonths || 0);
  const activeTier = getDynamicTierConfig(referrerMonths);
  const planPrice = Number(params.planPriceINR || params.amountINR || 149);
  const breakdown = calculateTieredReferralReward({ planPriceINR: planPrice, config, tier: activeTier });
  const reward = Number(breakdown.level1Reward || 0);

  const allTiers = getPlanReferralTiers(config);
  const vipTier = allTiers.find((t) => t.isMaxVip) || allTiers[allTiers.length - 1];
  const vipL1 = vipTier ? Math.max(1, Math.round((planPrice * vipTier.level1Percent) / 100)) : reward;

  referrerState.totalEarningsINR = (referrerState.totalEarningsINR || 0) + reward;
  referrerState.currentBalanceINR = (referrerState.currentBalanceINR || 0) + reward;
  referrerState.walletBalance = referrerState.currentBalanceINR;
  referrerState.directReferralsCount = (referrerState.directReferralsCount || 0) + 1;
  referrerState.tierCounts = { ...(referrerState.tierCounts || {}), 1: ((referrerState.tierCounts?.[1] || 0) + 1) };
  referrerState.activities = [
    {
      id: `act_${Date.now()}`,
      relatedStudentId: buyerId || undefined,
      name: buyerName,
      date: new Date().toLocaleDateString("en-IN"),
      level: 1,
      planName: params.planName || "Pro Plan",
      appliedPercent: breakdown.level1Percent,
      amount: reward,
      status: "credited",
    },
    ...(referrerState.activities || []),
  ];
  referrerState.referredUsers = [
    {
      id: buyerId || `buyer_${Date.now()}`,
      name: buyerName,
      date: new Date().toISOString(),
      level: 1,
      planPurchased: params.planName || "Pro Plan",
      commissionEarnedINR: reward,
    },
    ...(referrerState.referredUsers || []),
  ];
  if (vipTier && activeTier?.id !== vipTier.id && vipL1 > reward) {
    referrerState.lastMissedEarning = {
      earnedINR: reward,
      vipCouldEarnINR: vipL1,
      missedDiffINR: vipL1 - reward,
      newStudentName: buyerName,
      planName: params.planName || "Pro Plan",
      isAcknowledged: false,
    };
  }

  saveReferralState(referrerState, resolvedReferrerUid);
  if (auth.currentUser && !resolvedReferrerUid.startsWith("local_")) {
    await setDoc(
      doc(db, "student_referral_accounts", resolvedReferrerUid),
      {
        userId: resolvedReferrerUid,
        studentId: resolvedReferrerUid,
        userName: referrerState.userName || resolvedReferrerName,
        studentName: referrerState.userName || resolvedReferrerName,
        referralCode: referrerState.referralCode,
        walletBalance: referrerState.walletBalance,
        currentBalanceINR: referrerState.currentBalanceINR,
        totalEarningsINR: referrerState.totalEarningsINR,
        directReferralsCount: referrerState.directReferralsCount,
        tierCounts: referrerState.tierCounts,
        activities: referrerState.activities,
        referredUsers: referrerState.referredUsers,
        ...(referrerState.lastMissedEarning ? { lastMissedEarning: referrerState.lastMissedEarning } : {}),
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    ).catch((err) => console.warn("[ReferralAdmin] Could not persist referrer credit to cloud:", err));
  }

  // Persist buyer's upline link (referredByUid / referredByCode) if not already set
  if (buyerId && !buyerId.startsWith("local_")) {
    if (buyerState && !buyerState.referredByUid) {
      buyerState.referredByUid = resolvedReferrerUid;
      buyerState.referredByCode = code;
      saveReferralState(buyerState, buyerId);
    }
    if (auth.currentUser) {
      try {
        const buyerRef = doc(db, "student_referral_accounts", buyerId);
        const buyerSnap = await getDoc(buyerRef);
        const existingUpline = buyerSnap.exists() ? (buyerSnap.data() as any)?.referredByUid : undefined;
        if (!existingUpline) {
          await setDoc(
            buyerRef,
            {
              userId: buyerId,
              studentId: buyerId,
              userName: buyerName,
              studentName: buyerName,
              referredByUid: resolvedReferrerUid,
              referredByCode: code,
              updatedAt: serverTimestamp(),
            },
            { merge: true }
          );
        }
      } catch (err) {
        console.warn("[ReferralAdmin] Could not persist buyer upline link:", err);
      }
    }
  }

  // Walk upline chain (Levels 2–5) to credit team royalty with cycle & duplicate guards
  const visitedUids = new Set<string>([resolvedReferrerUid, ...(buyerId ? [buyerId] : [])]);
  let currentUplineUid = referrerState.referredByUid;
  let level = 2;

  while (
    level <= 5 &&
    currentUplineUid &&
    !currentUplineUid.startsWith("local_") &&
    !currentUplineUid.startsWith("ref_") &&
    !visitedUids.has(currentUplineUid)
  ) {
    visitedUids.add(currentUplineUid);
    let uplineState = loadReferralState("Scholar", currentUplineUid);

    if (auth.currentUser) {
      try {
        const upSnap = await getDoc(doc(db, "student_referral_accounts", currentUplineUid));
        if (upSnap.exists()) {
          const cloud = upSnap.data() as any;
          const bal = Number(cloud.currentBalanceINR ?? cloud.walletBalance ?? uplineState.walletBalance ?? 0);
          uplineState = {
            ...uplineState,
            ...cloud,
            userId: currentUplineUid,
            walletBalance: bal,
            currentBalanceINR: bal,
            totalEarningsINR: Number(cloud.totalEarningsINR ?? uplineState.totalEarningsINR ?? 0),
            level5NetworkCount: Number(cloud.level5NetworkCount ?? uplineState.level5NetworkCount ?? 0),
            tierCounts: cloud.tierCounts || uplineState.tierCounts,
            activities: Array.isArray(cloud.activities) ? cloud.activities : uplineState.activities,
            referredUsers: Array.isArray(cloud.referredUsers) ? cloud.referredUsers : uplineState.referredUsers,
          };
        }
      } catch (_) {}
    }

    const isBlocked =
      uplineState.isFrozen || uplineState.status === "frozen" || uplineState.status === "suspended";
    const alreadyCredited =
      Boolean(buyerId) && (uplineState.referredUsers || []).some((u) => u.id === buyerId);

    if (!isBlocked && !alreadyCredited) {
      const uplineTier = getDynamicTierConfig(Number(uplineState.planTierMonths || 0));
      const uplineReward = Number(calculateTieredReferralReward(planPrice, level, uplineTier)) || 0;
      const uplinePct =
        level === 2
          ? uplineTier.level2Percent
          : level === 3
          ? uplineTier.level3Percent
          : level === 4
          ? uplineTier.level4Percent
          : uplineTier.level5Percent;

      if (uplineReward > 0) {
        uplineState.totalEarningsINR = (uplineState.totalEarningsINR || 0) + uplineReward;
        uplineState.currentBalanceINR = (uplineState.currentBalanceINR || 0) + uplineReward;
        uplineState.walletBalance = uplineState.currentBalanceINR;
        uplineState.level5NetworkCount = (uplineState.level5NetworkCount || 0) + 1;
        uplineState.tierCounts = {
          ...(uplineState.tierCounts || {}),
          [level]: (uplineState.tierCounts?.[level] || 0) + 1,
        };
        uplineState.activities = [
          {
            id: `act_${Date.now()}_l${level}`,
            relatedStudentId: buyerId || undefined,
            name: buyerName,
            date: new Date().toLocaleDateString("en-IN"),
            level,
            planName: params.planName || "Pro Plan",
            appliedPercent: uplinePct,
            amount: uplineReward,
            status: "credited",
          },
          ...(uplineState.activities || []),
        ];
        uplineState.referredUsers = [
          {
            id: buyerId || `buyer_${Date.now()}`,
            name: buyerName,
            date: new Date().toISOString(),
            level,
            planPurchased: params.planName || "Pro Plan",
            commissionEarnedINR: uplineReward,
          },
          ...(uplineState.referredUsers || []),
        ];

        saveReferralState(uplineState, currentUplineUid);
        if (auth.currentUser) {
          await setDoc(
            doc(db, "student_referral_accounts", currentUplineUid),
            {
              userId: currentUplineUid,
              studentId: currentUplineUid,
              userName: uplineState.userName || "Scholar",
              studentName: uplineState.userName || "Scholar",
              referralCode: uplineState.referralCode,
              walletBalance: uplineState.walletBalance,
              currentBalanceINR: uplineState.currentBalanceINR,
              totalEarningsINR: uplineState.totalEarningsINR,
              level5NetworkCount: uplineState.level5NetworkCount,
              tierCounts: uplineState.tierCounts,
              activities: uplineState.activities,
              referredUsers: uplineState.referredUsers,
              updatedAt: serverTimestamp(),
            },
            { merge: true }
          ).catch((err) =>
            console.warn(`[ReferralAdmin] Could not persist L${level} royalty to cloud:`, err)
          );
        }
      }
    }

    currentUplineUid = uplineState.referredByUid;
    level += 1;
  }

  return {
    success: true,
    creditedAmountINR: reward,
    referrerUid: resolvedReferrerUid,
    message: `🎉 Credited ${breakdown.level1Percent}% (₹${reward}) referral reward to ${resolvedReferrerName}!`,
  };
}
