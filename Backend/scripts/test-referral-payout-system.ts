/**
 * scripts/test-referral-payout-system.ts
 * Comprehensive regression suite covering Phases 1-9 of the Referral & Payout Repair Plan.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const memoryStore = new Map<string, string>();
(globalThis as any).window = globalThis;
(globalThis as any).localStorage = {
  getItem: (k: string) => memoryStore.get(k) ?? null,
  setItem: (k: string, v: string) => {
    memoryStore.set(k, String(v));
  },
  removeItem: (k: string) => {
    memoryStore.delete(k);
  },
  clear: () => memoryStore.clear(),
  length: 0,
  key: () => null,
};

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, "..", "..");

let passed = 0;
let failed = 0;

function assert(condition: boolean, desc: string) {
  if (condition) {
    console.log(`  ✅ PASS: ${desc}`);
    passed++;
  } else {
    console.error(`  ❌ FAIL: ${desc}`);
    failed++;
  }
}

async function main() {
  console.log("=== REFERRAL & PAYOUT REGRESSION SUITE (PHASES 1-9) ===");

  // Phase 1: Security Rules & Blueprint
  const rules = fs.readFileSync(path.join(ROOT_DIR, "firestore.rules"), "utf8");
  const bp = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, "firebase-blueprint.json"), "utf8"));
  assert(
    rules.includes("isValidPendingPayoutCreate") &&
      rules.includes("isValidStudentReferralUpdate") &&
      rules.includes("match /referral_codes/{code}") &&
      Boolean(bp?.firestore?.["/referral_codes/{code}"]),
    "Phase 1: Firestore rules & blueprint protect referral balances, pending payouts, and referral_codes"
  );

  // Phase 2: Config & 5-Level Tier Unification
  const { getPlanReferralTiers, getDynamicTierConfig } = await import(
    "../../student-app/src/utils/referral/referralTierService"
  );
  const { DEFAULT_REFERRAL_COMMISSION_CONFIG } = await import(
    "../../student-app/src/utils/referral/referralTypes"
  );
  const normalizedTiers = getPlanReferralTiers({
    planTiers: [{ tierId: "vip_custom", label: "VIP Custom", level1Percent: 35, level5Percent: 12, durationMonths: 12, isMaxVip: true }],
  });
  const levels = getDynamicTierConfig(DEFAULT_REFERRAL_COMMISSION_CONFIG, normalizedTiers[0]);
  const numericTier = getDynamicTierConfig(12);
  assert(
    normalizedTiers[0].id === "vip_custom" &&
      Array.isArray(levels) &&
      levels.length === 5 &&
      levels[0].percentage === 35 &&
      levels[4].percentage === 12 &&
      Boolean(numericTier?.isMaxVip),
    "Phase 2: Legacy planTiers normalize cleanly and getDynamicTierConfig returns 5-level & numeric lookups"
  );

  // Phase 3: Payout Status Unification & Real UTR Extraction
  const { isPaidPayoutStatus, normalizeWithdrawalRecord } = await import(
    "../../admin-dashboard/src/utils/referral/referralTypes"
  );
  const { extractUtrAndNotes } = await import(
    "../../admin-dashboard/src/utils/referral/referralWithdrawalService"
  );
  const normWd = normalizeWithdrawalRecord({ userId: "u1", userName: "Riya", amountINR: 250, status: "approved" }, "w_99");
  const utrParsed = extractUtrAndNotes("UTR: HDFC987654 - Verified OK");
  assert(
    isPaidPayoutStatus("approved") &&
      isPaidPayoutStatus("successful") &&
      normWd.studentName === "Riya" &&
      normWd.amount === 250 &&
      utrParsed.resolvedUtr === "HDFC987654",
    "Phase 3: Payout approved/successful statuses unified & real bank UTR preserved"
  );

  // Phase 4: Withdrawal Freeze Guard, Pending-Only, Per-User Storage Isolation
  const { loadReferralState, saveReferralState } = await import(
    "../../student-app/src/utils/referral/referralAccountService"
  );
  const { requestWithdrawal } = await import(
    "../../student-app/src/utils/referral/referralWithdrawalService"
  );
  const aliceFrozen = {
    ...loadReferralState("Alice", "user_alice"),
    walletBalance: 300,
    currentBalanceINR: 300,
    isFrozen: true,
    status: "frozen" as const,
    freezeReason: "Security hold",
  };
  saveReferralState(aliceFrozen, "user_alice", true);
  const bobClean = loadReferralState("Bob", "user_bob");
  const frozenAttempt = requestWithdrawal(loadReferralState("Alice", "user_alice"), 100, "alice@oksbi", "user_alice", "Alice");
  const badUpiAttempt = requestWithdrawal({ ...aliceFrozen, isFrozen: false, status: "active" }, 100, "badupi", "user_alice", "Alice");
  const pendingAttempt = requestWithdrawal({ ...aliceFrozen, isFrozen: false, status: "active" }, 100, "alice@oksbi", "user_alice", "Alice");
  assert(
    bobClean.walletBalance === 0 &&
      !frozenAttempt.success &&
      !badUpiAttempt.success &&
      pendingAttempt.success &&
      pendingAttempt.record?.status === "pending" &&
      pendingAttempt.record?.utrNumber === undefined,
    "Phase 4: Frozen withdrawals blocked, storage isolated per UID, and requests always start pending"
  );

  // Phase 5: Cross-Device Lookup & Real 10% Checkout Discount
  const { lookupReferralCode } = await import(
    "../../student-app/src/utils/referral/referralLookupService"
  );
  const priya = loadReferralState("Priya", "user_priya");
  saveReferralState(priya, "user_priya", true);
  const selfLookup = lookupReferralCode(priya.referralCode, "user_priya", "Priya", { priceINR: 500 });
  const peerLookup = lookupReferralCode("CHERRY999", "user_other", "Karan", { priceINR: 500 });
  assert(
    !selfLookup.valid &&
      Boolean(selfLookup.isSelfReferral) &&
      peerLookup.valid &&
      peerLookup.discountAmountINR === 50 &&
      peerLookup.referralCode === "CHERRY999",
    "Phase 5: Self-referral lookup rejected and real 10% discountAmountINR computed"
  );

  // Phase 6: Enrollment Attribution Fix (No Step-1 Self-Credit, Credit Actual Referrer)
  const enrollmentSrc = fs.readFileSync(
    path.join(ROOT_DIR, "student-app", "src", "components", "StudentEnrollmentScreen.tsx"),
    "utf8"
  );
  const adminAccountSvc = await import("../../admin-dashboard/src/utils/referral/referralAccountService");
  adminAccountSvc.saveReferralState(
    { ...adminAccountSvc.loadReferralState("Amit", "user_amit"), referralCode: "CHERRYAMIT", planTierMonths: 6 },
    "user_amit"
  );
  adminAccountSvc.saveReferralState(
    { ...adminAccountSvc.loadReferralState("Neha", "user_neha"), referralCode: "CHERRYNEHA" },
    "user_neha"
  );
  const creditRes = await adminAccountSvc.distributeAndCreditReferralCommission({
    referralCode: "CHERRYAMIT",
    referrerUid: "user_amit",
    referrerName: "Amit",
    newStudentId: "user_neha",
    newStudentName: "Neha",
    planPriceINR: 500,
    planName: "Pro 6M",
  });
  const amitAfter = adminAccountSvc.loadReferralState("Amit", "user_amit");
  const nehaAfter = adminAccountSvc.loadReferralState("Neha", "user_neha");
  const dupCredit = await adminAccountSvc.distributeAndCreditReferralCommission({
    referralCode: "CHERRYAMIT",
    referrerUid: "user_amit",
    newStudentId: "user_neha",
    planPriceINR: 500,
  });
  assert(
    !enrollmentSrc.includes("distributeAndCreditReferralCommission") &&
      creditRes.success &&
      amitAfter.currentBalanceINR > 0 &&
      nehaAfter.currentBalanceINR === 0 &&
      !dupCredit.success,
    "Phase 6: Enrollment skips pre-payment attribution and rewards credit referrer idempotently"
  );

  // Phase 7: Subscription Approval Trigger & Backend Calculation Route
  const { recordStudentUtrPayment, approveStudentSubscription } = await import(
    "../../admin-dashboard/src/utils/subscription/studentSubscriptionService"
  );
  const { creditReferralForApprovedSubscription } = await import(
    "../../admin-dashboard/src/utils/referral/referralAdminService"
  );
  const { calculateServerReferralBreakdown } = await import("../src/backend/routes/referralRoutes");

  adminAccountSvc.saveReferralState(
    { ...adminAccountSvc.loadReferralState("Sanya", "user_sanya"), referralCode: "CHERRYSANYA" },
    "user_sanya"
  );
  recordStudentUtrPayment({
    studentId: "user_rohit",
    studentName: "Rohit",
    planId: "monthly_49",
    amountINR: 45,
    utrNumber: "UTR998877",
    appliedReferralCode: "CHERRYSANYA",
    referrerUid: "user_sanya",
    referrerName: "Sanya",
    referralDiscountINR: 5,
  });
  const approvedSub = approveStudentSubscription({ studentId: "user_rohit", planId: "monthly_49", adminEmail: "admin@cherryai.com" });
  const firstSubCredit = approvedSub ? await creditReferralForApprovedSubscription(approvedSub) : { credited: false };
  if (approvedSub) approvedSub.referralCredited = true;
  const secondSubCredit = approvedSub ? await creditReferralForApprovedSubscription(approvedSub) : { credited: false };
  const serverCalc = calculateServerReferralBreakdown({ planPriceINR: 500, level1Percent: 30, level5Percent: 3, discountPercent: 10 });
  assert(
    approvedSub?.appliedReferralCode === "CHERRYSANYA" &&
      Boolean(firstSubCredit.credited) &&
      !secondSubCredit.credited &&
      serverCalc.payableAmountINR === 450 &&
      serverCalc.level1Reward === 135,
    "Phase 7: Subscription approval triggers idempotent referral credit and backend math matches"
  );

  // Phase 8: Admin Payout Rejection Refund & Double-Action Idempotency
  const adminWdSvc = await import("../../admin-dashboard/src/utils/referral/referralWithdrawalService");
  adminAccountSvc.saveReferralState(
    { ...adminAccountSvc.loadReferralState("Kiran", "user_kiran"), walletBalance: 300, currentBalanceINR: 300 },
    "user_kiran"
  );
  const kiranReq = adminWdSvc.requestWithdrawal("user_kiran", "Kiran", "kiran@oksbi", 100);
  const rej1 = kiranReq.record ? adminWdSvc.rejectWithdrawalRequest(kiranReq.record.id, "Bad VPA") : { success: false };
  const rej2 = kiranReq.record ? adminWdSvc.rejectWithdrawalRequest(kiranReq.record.id, "Repeat") : { success: false };
  const apprAfterRej = kiranReq.record ? adminWdSvc.approveWithdrawalRequest(kiranReq.record.id, "UTR001") : { success: false };
  assert(
    rej1.success &&
      adminAccountSvc.loadReferralState("Kiran", "user_kiran").walletBalance === 300 &&
      !rej2.success &&
      !apprAfterRej.success,
    "Phase 8: Rejection refunds balance once and blocks duplicate reject/approve actions"
  );

  // Phase 9: Filtered Student Payout Listener & Ledger Merge
  const { mergeWithdrawalRecords, fetchCloudPayoutRequestsOnce } = await import(
    "../../student-app/src/utils/referral/cloudPayoutService"
  );
  const { mergeCloudReferralUpdate } = await import(
    "../../student-app/src/hooks/useStudentReferralSync"
  );
  const mergedPayout = mergeWithdrawalRecords(
    [{ id: "w1", userId: "u1", userName: "A", upiId: "a@ok", amountINR: 100, status: "approved", utrNumber: "UTR777", requestedAt: "2026-12-01T10:00:00Z" }],
    [{ id: "w1", userId: "u1", userName: "A", upiId: "a@ok", amountINR: 100, status: "pending", requestedAt: "2026-12-01T10:00:00Z" }]
  );
  const mergedStudent = mergeCloudReferralUpdate(
    { walletBalance: 100, currentBalanceINR: 100, totalWithdrawnINR: 100, activities: [] },
    { walletBalance: 200, currentBalanceINR: 200, totalWithdrawnINR: 0, activities: [{ id: "act_1", amount: 50 }] }
  );
  const offlineGuard = await fetchCloudPayoutRequestsOnce("local_guest");
  assert(
    mergedPayout[0]?.utrNumber === "UTR777" &&
      mergedStudent.walletBalance === 200 &&
      mergedStudent.activities.length === 1 &&
      offlineGuard.length === 0,
    "Phase 9: Filtered student payout sync merges UTR/refunds cleanly without unauthenticated errors"
  );

  console.log(`\n========================================`);
  console.log(`REFERRAL & PAYOUT TESTS: ${passed + failed} | PASSED: ${passed} | FAILED: ${failed}`);
  console.log(`========================================\n`);
  process.exit(failed > 0 ? 1 : 0);
}

main().catch((err) => {
  console.error("Referral & payout test suite crashed:", err);
  process.exit(1);
});
