/**
 * Referral System Interfaces, Tiers and Configuration Types
 */

export interface PlanReferralTier {
  id: string;
  name: string;
  label?: string;
  minMonths: number;
  durationMonths?: number;
  isMaxVip?: boolean;
  level1Percent: number;
  level2Percent: number;
  level3Percent: number;
  level4Percent: number;
  level5Percent: number;
  totalPercent?: number;
  badge: string;
  planName?: string;
  [key: string]: any;
}

export interface ReferralCommissionConfig {
  minimumWithdrawalINR: number;
  minWithdrawalLimit?: number;
  autoApproveBelowINR: number;
  allowSelfReferral: boolean;
  level1Reward?: number;
  level5Reward?: number;
  tiers: PlanReferralTier[];
  [key: string]: any;
}

export interface WithdrawalRecord {
  id: string;
  userId: string;
  userName: string;
  userEmail?: string;
  upiId: string;
  amount?: number;
  amountINR: number;
  status: "pending" | "approved" | "rejected" | "processing" | "successful";
  requestedAt: string;
  processedAt?: string;
  adminNotes?: string;
  utrNumber?: string;
  [key: string]: any;
}

export interface FraudFlag {
  id: string;
  type?: string;
  reason: string;
  severity: "low" | "medium" | "high";
  createdAt: number;
  [key: string]: any;
}

export interface StudentReferralSummary {
  studentId: string;
  studentName: string;
  studentEmail?: string;
  referralCode: string;
  totalEarningsINR: number;
  currentBalanceINR: number;
  totalWithdrawnINR: number;
  referralsCount: number;
  status: "active" | "suspended" | "frozen" | "paused";
  fraudFlags?: FraudFlag[];
  joinedAt?: number;
  isFrozen?: boolean;
  totalTeamMembers?: number;
  walletBalance?: number;
  withdrawnAmount?: number;
  totalEarned?: number;
  [key: string]: any;
}

export interface ReferralAccountState {
  userId: string;
  userName?: string;
  referralCode: string;
  referredByUid?: string;
  referredByCode?: string;
  walletBalance: number;
  totalEarningsINR: number;
  currentBalanceINR: number;
  totalWithdrawnINR: number;
  directReferralsCount: number;
  level5NetworkCount: number;
  tierCounts: Record<number, number>;
  activities?: Array<{
    id: string;
    level: number;
    status: string;
    amount: number;
    [key: string]: any;
  }>;
  lastMissedEarning?: {
    isAcknowledged?: boolean;
    missedDiffINR?: number;
    [key: string]: any;
  };
  withdrawals: WithdrawalRecord[];
  referredUsers?: Array<{
    id: string;
    name: string;
    date: string;
    level: number;
    planPurchased: string;
    commissionEarnedINR: number;
  }>;
  [key: string]: any;
}

export interface ReferralLookupResult {
  valid: boolean;
  referrerName?: string;
  referrerUid?: string;
  discountPercent?: number;
  message?: string;
  referralCode?: string;
  referrerTierLabel?: string;
  level1Percent?: number;
  level1Reward?: number | string;
  [key: string]: any;
}

export const PLAN_REFERRAL_TIERS: PlanReferralTier[] = [
  {
    id: "free",
    name: "Standard Learner",
    label: "Standard Learner",
    minMonths: 0,
    durationMonths: 0,
    isMaxVip: false,
    level1Percent: 10,
    level2Percent: 5,
    level3Percent: 3,
    level4Percent: 2,
    level5Percent: 1,
    totalPercent: 21,
    badge: "Free",
    planName: "Standard Learner",
  },
  {
    id: "pro_3m",
    name: "3 Months Scholar",
    label: "3 Months Scholar",
    minMonths: 3,
    durationMonths: 3,
    isMaxVip: false,
    level1Percent: 15,
    level2Percent: 8,
    level3Percent: 4,
    level4Percent: 2,
    level5Percent: 1,
    totalPercent: 30,
    badge: "Pro 3M",
    planName: "3 Months Scholar",
  },
  {
    id: "pro_6m",
    name: "Pro Scholar",
    label: "Pro Scholar",
    minMonths: 6,
    durationMonths: 6,
    isMaxVip: false,
    level1Percent: 20,
    level2Percent: 10,
    level3Percent: 5,
    level4Percent: 3,
    level5Percent: 2,
    totalPercent: 40,
    badge: "Pro 6M",
    planName: "Pro Scholar",
  },
  {
    id: "vip_12m",
    name: "VIP Topper",
    label: "VIP Topper",
    minMonths: 12,
    durationMonths: 12,
    isMaxVip: true,
    level1Percent: 30,
    level2Percent: 15,
    level3Percent: 8,
    level4Percent: 5,
    level5Percent: 3,
    totalPercent: 61,
    badge: "VIP 12M",
    planName: "VIP Topper",
  },
];

export const DEFAULT_PLAN_REFERRAL_TIERS = PLAN_REFERRAL_TIERS;

export const REFERRAL_5_LEVEL_CONFIG = {
  levels: [
    { level: 1, label: "Direct Referral", defaultPercent: 20 },
    { level: 2, label: "Level 2 Network", defaultPercent: 10 },
    { level: 3, label: "Level 3 Network", defaultPercent: 5 },
    { level: 4, label: "Level 4 Network", defaultPercent: 3 },
    { level: 5, label: "Level 5 Network", defaultPercent: 2 },
  ],
};

export const DEFAULT_REFERRAL_COMMISSION_CONFIG: ReferralCommissionConfig = {
  minimumWithdrawalINR: 50,
  minWithdrawalLimit: 50,
  autoApproveBelowINR: 0,
  allowSelfReferral: false,
  level1Reward: 30,
  level5Reward: 5,
  tiers: PLAN_REFERRAL_TIERS,
};

export const REFERRAL_STATE_KEY = "cherry_referral_state";
export const REFERRAL_CONFIG_KEY = "cherry_referral_config";
export const WITHDRAWALS_KEY = "cherry_all_withdrawals";
export const SUMMARIES_KEY = "cherry_student_referral_summaries";

/**
 * Returns true for any settled/paid payout status ("approved" or "successful").
 */
export function isPaidPayoutStatus(status?: string): boolean {
  return status === "approved" || status === "successful";
}

/**
 * Returns true for pending/in-flight payout statuses.
 */
export function isPendingPayoutStatus(status?: string): boolean {
  return status === "pending" || status === "processing";
}

/**
 * Normalizes cloud/local withdrawal records so legacy (`studentName`, `amount`, `referenceId`, `date`)
 * and cloud (`userName`, `amountINR`, `id`, `requestedAt`) property names are always present.
 */
export function normalizeWithdrawalRecord(raw: any, docId?: string): WithdrawalRecord {
  const id = String(raw?.id || docId || raw?.referenceId || `wdr_${Date.now()}`);
  const userId = String(raw?.userId || raw?.studentId || "user_unknown");
  const userName = String(raw?.userName || raw?.studentName || "Scholar");
  const amountINR = Number(raw?.amountINR ?? raw?.amount ?? 0) || 0;
  const requestedAt = String(raw?.requestedAt || new Date().toISOString());
  const dateStr = raw?.date || new Date(requestedAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });

  return {
    ...raw,
    id,
    referenceId: raw?.referenceId || id,
    userId,
    studentId: raw?.studentId || userId,
    userName,
    studentName: raw?.studentName || userName,
    userEmail: raw?.userEmail || raw?.studentEmail,
    studentEmail: raw?.studentEmail || raw?.userEmail,
    upiId: String(raw?.upiId || ""),
    amountINR,
    amount: amountINR,
    status: raw?.status || "pending",
    requestedAt,
    date: dateStr,
    processedAt: raw?.processedAt,
    adminNotes: raw?.adminNotes,
    rejectionReason: raw?.rejectionReason || (raw?.status === "rejected" ? raw?.adminNotes : undefined),
    utrNumber: raw?.utrNumber,
  };
}
