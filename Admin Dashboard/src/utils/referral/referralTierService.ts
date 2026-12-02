import { safeGetItem, safeSetItem } from "../safeStorage";
import {
  PlanReferralTier,
  ReferralCommissionConfig,
  PLAN_REFERRAL_TIERS,
  DEFAULT_REFERRAL_COMMISSION_CONFIG,
  REFERRAL_CONFIG_KEY,
} from "./referralTypes";

function normalizePlanTier(t: any): PlanReferralTier {
  const id = String(t?.id || t?.tierId || t?.planId || `tier_${t?.durationMonths || t?.minMonths || 1}`);
  const label = String(t?.label || t?.name || t?.planName || "Plan Tier");
  const l1 = Number(t?.level1Percent) || 0;
  const l2 = Number(t?.level2Percent) || 0;
  const l3 = Number(t?.level3Percent) || 0;
  const l4 = Number(t?.level4Percent) || 0;
  const l5 = Number(t?.level5Percent) || 0;
  return {
    ...t,
    id,
    tierId: id,
    name: String(t?.name || label),
    label,
    minMonths: Number(t?.minMonths ?? t?.durationMonths ?? 0),
    durationMonths: Number(t?.durationMonths ?? t?.minMonths ?? 0),
    level1Percent: l1,
    level2Percent: l2,
    level3Percent: l3,
    level4Percent: l4,
    level5Percent: l5,
    totalPercent: Number(t?.totalPercent ?? l1 + l2 + l3 + l4 + l5),
    badge: String(t?.badge || (t?.isMaxVip ? "VIP" : `${t?.durationMonths || t?.minMonths || 0}M`)),
  };
}

export function getReferralCommissionConfig(): ReferralCommissionConfig {
  try {
    const raw = safeGetItem(REFERRAL_CONFIG_KEY, "");
    if (raw) {
      const parsed = JSON.parse(raw);
      const rawTiers =
        Array.isArray(parsed?.tiers) && parsed.tiers.length > 0
          ? parsed.tiers
          : Array.isArray(parsed?.planTiers) && parsed.planTiers.length > 0
          ? parsed.planTiers
          : DEFAULT_REFERRAL_COMMISSION_CONFIG.tiers;
      const tiers = rawTiers.map(normalizePlanTier);
      return {
        ...DEFAULT_REFERRAL_COMMISSION_CONFIG,
        ...parsed,
        tiers,
        minWithdrawalLimit: parsed.minWithdrawalLimit || parsed.minimumWithdrawalINR || 50,
        level1Reward: parsed.level1Reward ?? 30,
        level5Reward: parsed.level5Reward ?? 5,
      };
    }
  } catch {}
  return DEFAULT_REFERRAL_COMMISSION_CONFIG;
}

export function saveReferralCommissionConfig(config: ReferralCommissionConfig): void {
  const rawTiers =
    Array.isArray(config?.tiers) && config.tiers.length > 0
      ? config.tiers
      : Array.isArray((config as any)?.planTiers) && (config as any).planTiers.length > 0
      ? (config as any).planTiers
      : DEFAULT_REFERRAL_COMMISSION_CONFIG.tiers;
  const normalized: ReferralCommissionConfig = {
    ...config,
    tiers: rawTiers.map(normalizePlanTier),
  };
  safeSetItem(REFERRAL_CONFIG_KEY, JSON.stringify(normalized));
}

export function getPlanReferralTiers(config?: any): PlanReferralTier[] {
  const candidate =
    Array.isArray(config?.tiers) && config.tiers.length > 0
      ? config.tiers
      : Array.isArray(config?.planTiers) && config.planTiers.length > 0
      ? config.planTiers
      : null;
  if (candidate) {
    return candidate.map(normalizePlanTier);
  }
  const currentConfig = getReferralCommissionConfig();
  return (currentConfig.tiers || PLAN_REFERRAL_TIERS).map(normalizePlanTier);
}

/**
 * Dual-purpose helper:
 * - Number `durationMonths`: returns matching `PlanReferralTier`
 * - Object `(commissionConfig, referrerTier)`: returns 5-level breakdown descriptors for `ReferralPlanTab`
 */
export function getDynamicTierConfig(arg1?: any, arg2?: PlanReferralTier): any {
  if (typeof arg1 === "number" || (!arg1 && !arg2)) {
    const durationMonths = typeof arg1 === "number" ? arg1 : 0;
    const tiers = getPlanReferralTiers();
    if (durationMonths >= 12) return tiers.find((t) => t.isMaxVip || (t.durationMonths || t.minMonths) >= 12) || tiers[tiers.length - 1];
    if (durationMonths >= 6) return tiers.find((t) => (t.durationMonths || t.minMonths) >= 6) || tiers[2] || tiers[1] || tiers[0];
    if (durationMonths >= 3) return tiers.find((t) => (t.durationMonths || t.minMonths) >= 3) || tiers[1] || tiers[0];
    return tiers[0];
  }
  const tier = arg2 || getPlanReferralTiers(arg1)[0] || PLAN_REFERRAL_TIERS[0];
  const l1Pct = Number(tier.level1Percent) || 0;
  const l5Pct = Number(tier.level5Percent) || 0;
  return [
    {
      level: 1,
      label: "Direct Referrals (Level 1)",
      description: "Instant commission when your direct invite activates Pro",
      percentage: l1Pct,
      incomePerMember: Math.max(1, Math.round(149 * (l1Pct / 100))),
      rateLabel: `${l1Pct}% / sale`,
      badgeColor: "from-emerald-500 to-teal-600",
    },
    {
      level: 2,
      label: "Network Relay (Level 2)",
      description: "Your direct invites sharing Cherry AI forward",
      percentage: 0,
      incomePerMember: 0,
      rateLabel: "Network Bridge (0%)",
      badgeColor: "from-slate-400 to-slate-500",
    },
    {
      level: 3,
      label: "Network Relay (Level 3)",
      description: "Expanding peer & classmate circle",
      percentage: 0,
      incomePerMember: 0,
      rateLabel: "Network Bridge (0%)",
      badgeColor: "from-slate-400 to-slate-500",
    },
    {
      level: 4,
      label: "Network Relay (Level 4)",
      description: "Pre-royalty growth layer",
      percentage: 0,
      incomePerMember: 0,
      rateLabel: "Network Bridge (0%)",
      badgeColor: "from-slate-400 to-slate-500",
    },
    {
      level: 5,
      label: "Deep Network Royalty (Level 5)",
      description: "Passive royalty earned on 5th-level conversions",
      percentage: l5Pct,
      incomePerMember: Math.max(1, Math.round(149 * (l5Pct / 100))),
      rateLabel: `${l5Pct}% / sale`,
      badgeColor: "from-purple-500 to-indigo-600",
    },
  ];
}

export function getReferrerActivePlanTier(durationOrId?: string | number, config?: any): PlanReferralTier {
  if (typeof durationOrId === "number") {
    return getDynamicTierConfig(durationOrId);
  }
  const tiers = getPlanReferralTiers(config);
  try {
    const rawSub = safeGetItem("cherry_active_subscription", "");
    if (rawSub) {
      const sub = JSON.parse(rawSub);
      const months = sub.durationMonths || (sub.planId?.includes("12m") ? 12 : sub.planId?.includes("6m") ? 6 : 0);
      if (months >= 12) return tiers.find(t => t.isMaxVip || (t.durationMonths || t.minMonths) >= 12) || tiers[tiers.length - 1];
      if (months >= 6) return tiers.find(t => (t.durationMonths || t.minMonths) >= 6) || tiers[2] || tiers[0];
      if (months >= 3) return tiers.find(t => (t.durationMonths || t.minMonths) >= 3) || tiers[1] || tiers[0];
    }
  } catch {}
  return tiers[0] || PLAN_REFERRAL_TIERS[0];
}

export function assignStudentSubscriptionTier(studentId: string, studentName: string, months: number): { success: boolean; tier: PlanReferralTier; message: string } {
  const tier = getDynamicTierConfig(months);
  return {
    success: true,
    tier,
    message: `Assigned ${studentName} to ${tier.name || tier.label || "Tier"} (${months} Months)`,
  };
}

export function calculateTieredReferralReward(
  arg1: any,
  arg2?: any,
  arg3?: any
): any {
  if (typeof arg1 === "object" && arg1 !== null) {
    const planPrice = arg1.planPriceINR || 149;
    const config = arg1.config || getReferralCommissionConfig();
    const tier: PlanReferralTier =
      arg1.tier ||
      getReferrerActivePlanTier(arg1.referrerIdOrName, config);

    const l1Pct = tier?.level1Percent || 20;
    const l2Pct = tier?.level2Percent || 10;
    const l3Pct = tier?.level3Percent || 5;
    const l4Pct = tier?.level4Percent || 3;
    const l5Pct = tier?.level5Percent || 2;

    const l1Reward = Math.max(1, Math.round(planPrice * (l1Pct / 100)));
    const l2Reward = Math.max(1, Math.round(planPrice * (l2Pct / 100)));
    const l3Reward = Math.max(1, Math.round(planPrice * (l3Pct / 100)));
    const l4Reward = Math.max(1, Math.round(planPrice * (l4Pct / 100)));
    const l5Reward = Math.max(1, Math.round(planPrice * (l5Pct / 100)));

    return {
      level1Reward: l1Reward,
      level1Percent: l1Pct,
      level2Reward: l2Reward,
      level2Percent: l2Pct,
      level3Reward: l3Reward,
      level3Percent: l3Pct,
      level4Reward: l4Reward,
      level4Percent: l4Pct,
      level5Reward: l5Reward,
      level5Percent: l5Pct,
      totalReward: l1Reward + l2Reward + l3Reward + l4Reward + l5Reward,
    };
  }

  const amountINR = Number(arg1) || 0;
  const level = Number(arg2) || 1;
  const tier: PlanReferralTier = arg3 || PLAN_REFERRAL_TIERS[0];
  let pct = tier.level1Percent;
  if (level === 2) pct = tier.level2Percent;
  else if (level === 3) pct = tier.level3Percent;
  else if (level === 4) pct = tier.level4Percent;
  else if (level === 5) pct = tier.level5Percent;

  return Math.round((amountINR * pct) / 100);
}

export function validatePlanReferralTiers(tiers: PlanReferralTier[]): {
  isValid: boolean;
  sanitizedTiers: PlanReferralTier[];
  errors: string[];
} {
  if (!Array.isArray(tiers) || tiers.length === 0) {
    return {
      isValid: false,
      sanitizedTiers: PLAN_REFERRAL_TIERS,
      errors: ["At least one plan referral tier must be configured."],
    };
  }
  const sanitized = tiers.map((t, idx) => ({
    ...t,
    level1Percent: Math.max(0, Math.min(100, Number(t.level1Percent) || 0)),
    level2Percent: Math.max(0, Math.min(100, Number(t.level2Percent) || 0)),
    level3Percent: Math.max(0, Math.min(100, Number(t.level3Percent) || 0)),
    level4Percent: Math.max(0, Math.min(100, Number(t.level4Percent) || 0)),
    level5Percent: Math.max(0, Math.min(100, Number(t.level5Percent) || 0)),
    totalPercent:
      (Number(t.level1Percent) || 0) +
      (Number(t.level2Percent) || 0) +
      (Number(t.level3Percent) || 0) +
      (Number(t.level4Percent) || 0) +
      (Number(t.level5Percent) || 0),
    isMaxVip: t.isMaxVip ?? idx === tiers.length - 1,
  }));
  return {
    isValid: true,
    sanitizedTiers: sanitized,
    errors: [],
  };
}

export function createDefaultTierForPlan(planOrId: any, planNameOrIdx?: any): PlanReferralTier {
  const planId = typeof planOrId === "object" ? planOrId.id : String(planOrId);
  const planName = typeof planOrId === "object" ? planOrId.name : typeof planNameOrIdx === "string" ? planNameOrIdx : "Plan";
  const durationMonths = typeof planOrId === "object" ? planOrId.durationMonths || 1 : 1;
  const isVip = durationMonths >= 12;
  return {
    id: `tier_${planId}`,
    name: `${planName} Tier`,
    label: `${planName} Tier`,
    minMonths: durationMonths,
    durationMonths,
    level1Percent: isVip ? 30 : durationMonths >= 6 ? 25 : 20,
    level2Percent: isVip ? 15 : 10,
    level3Percent: isVip ? 8 : 5,
    level4Percent: isVip ? 5 : 3,
    level5Percent: isVip ? 3 : 2,
    totalPercent: isVip ? 61 : durationMonths >= 6 ? 45 : 40,
    badge: planName,
    isMaxVip: isVip,
  };
}
