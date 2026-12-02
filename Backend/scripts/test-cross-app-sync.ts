/**
 * scripts/test-cross-app-sync.ts
 * Verifies all 7 phases of Cross-App Sync (Firestore Rules, Subscription Revoke/Expiry,
 * Referral Cloud Sync, Admin Whitelist Sync, Cross-Origin Preview Bridge, Local Dev
 * Auth Clarity, and Backend WebSocket Routing).
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

// Minimal storage shim for Node test execution when importing frontend modules
const memoryStore = new Map<string, string>();
if (typeof (globalThis as any).localStorage === "undefined") {
  (globalThis as any).localStorage = {
    getItem: (k: string) => memoryStore.get(k) ?? null,
    setItem: (k: string, v: string) => {
      memoryStore.set(k, String(v));
    },
    removeItem: (k: string) => {
      memoryStore.delete(k);
    },
    clear: () => memoryStore.clear(),
  };
}
if (typeof (globalThis as any).sessionStorage === "undefined") {
  const sessionMem = new Map<string, string>();
  (globalThis as any).sessionStorage = {
    getItem: (k: string) => sessionMem.get(k) ?? null,
    setItem: (k: string, v: string) => {
      sessionMem.set(k, String(v));
    },
    removeItem: (k: string) => {
      sessionMem.delete(k);
    },
    clear: () => sessionMem.clear(),
  };
}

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
  console.log("=== CROSS-APP SYNC REGRESSION SUITE (PHASES 1-7) ===");

  // --- Phase 1: Firestore Rules & Blueprint ---
  const rulesText = fs.readFileSync(path.join(ROOT_DIR, "firestore.rules"), "utf8");
  const openBraces = (rulesText.match(/\{/g) || []).length;
  const closeBraces = (rulesText.match(/\}/g) || []).length;
  assert(openBraces === closeBraces && openBraces > 0, `firestore.rules braces balanced (${openBraces})`);
  assert(
    rulesText.includes("function isWhitelistedInConfig()") &&
      rulesText.includes("match /bootcamp_questions_bank/{docId}") &&
      rulesText.includes("match /student_referral_accounts/{userId}"),
    "firestore.rules defines dynamic whitelist helper + bootcamp_questions_bank + student_referral_accounts"
  );

  const blueprint = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, "firebase-blueprint.json"), "utf8"));
  const collections = blueprint?.firestore || {};
  assert(
    Boolean(collections["/bootcamp_questions_bank/{docId}"]) &&
      Boolean(collections["/student_referral_accounts/{userId}"]),
    "firebase-blueprint.json documents bootcamp_questions_bank & student_referral_accounts"
  );

  // --- Phase 2: Subscription Revoke & Expiry Sync ---
  const { deriveSyncedSubscriptionState } = await import(
    "../../student-app/src/hooks/useStudentSubscriptionSync"
  );
  const now = 1_700_000_000_000;
  const activeSub = deriveSyncedSubscriptionState(
    { status: "active", expiresAt: now + 86_400_000, planId: "pro_monthly", planName: "Pro Monthly" },
    now
  );
  assert(activeSub.isPro && activeSub.isSubscribed, "Active future subscription grants Pro state");

  const expiredSub = deriveSyncedSubscriptionState(
    { status: "active", expiresAt: now - 1000, planId: "pro_monthly", planName: "Pro Monthly" },
    now
  );
  assert(!expiredSub.isPro && !expiredSub.isSubscribed, "Expired subscription clears Pro state");

  const revokedSub = deriveSyncedSubscriptionState(
    { status: "revoked", expiresAt: now + 86_400_000, planId: "pro_monthly", planName: "Pro Monthly" },
    now
  );
  assert(!revokedSub.isPro && !revokedSub.isSubscribed, "Revoked subscription clears Pro state immediately");

  // --- Phase 3: Cross-Origin Referral Sync ---
  const { mapCloudDocToSummary } = await import(
    "../../admin-dashboard/src/utils/referral/cloudReferralService"
  );
  const { mergeCloudReferralUpdate } = await import(
    "../../student-app/src/hooks/useStudentReferralSync"
  );
  const { loadReferralState } = await import(
    "../../student-app/src/utils/referral/referralAccountService"
  );

  const sampleFlag = {
    id: "flag_1",
    type: "duplicate_device",
    reason: "Shared device fingerprint",
    severity: "medium" as const,
    createdAt: 1700000000000,
  };
  const adminSummary = mapCloudDocToSummary("uid_ref_1", {
    studentName: "Rohan",
    studentEmail: "rohan@example.com",
    referralCode: "ROHAN10",
    currentBalanceINR: 500,
    totalEarningsINR: 750,
    isFrozen: true,
    fraudFlags: [sampleFlag],
    planTierMonths: 12,
  });
  assert(
    adminSummary.studentName === "Rohan" &&
      adminSummary.status === "frozen" &&
      adminSummary.isFrozen === true &&
      adminSummary.currentBalanceINR === 500 &&
      Boolean(adminSummary.fraudFlags?.some((f) => f.id === "flag_1")) &&
      adminSummary.planTierMonths === 12,
    "Admin mapCloudDocToSummary normalizes remote referral document accurately"
  );

  const localRefState = { ...loadReferralState("Rohan", "user_ref_1"), referralCode: "ROHAN10" };
  const mergedRef = mergeCloudReferralUpdate(localRefState, {
    status: "frozen",
    isFrozen: true,
    fraudFlags: [sampleFlag],
    currentBalanceINR: 320,
    planTierMonths: 6,
  });
  assert(
    mergedRef.isFrozen === true &&
      mergedRef.status === "frozen" &&
      mergedRef.currentBalanceINR === 320 &&
      mergedRef.walletBalance === 320 &&
      mergedRef.planTierMonths === 6 &&
      mergedRef.referralCode === "ROHAN10",
    "Student mergeCloudReferralUpdate applies cloud freeze & wallet updates while preserving local metadata"
  );

  // --- Phase 4: Admin Whitelist Cloud Sync ---
  const adminCfgAdmin = await import("../../admin-dashboard/src/utils/adminConfig");
  const adminCfgStudent = await import("../../student-app/src/utils/adminConfig");
  assert(
    typeof adminCfgAdmin.saveAdminEmailsToCloud === "function" &&
      typeof adminCfgAdmin.syncAdminEmailsFromCloud === "function" &&
      typeof adminCfgStudent.saveAdminEmailsToCloud === "function" &&
      typeof adminCfgStudent.syncAdminEmailsFromCloud === "function",
    "Both admin-dashboard and student-app export saveAdminEmailsToCloud & syncAdminEmailsFromCloud"
  );
  assert(
    adminCfgAdmin.isAdminEmail("admin@cherryai.com") && adminCfgStudent.isAdminEmail("admin@cherryai.com"),
    "Default admin whitelist matches across both frontends"
  );

  // --- Phase 5: Admin -> Student Preview & Return Bridge ---
  const { parseAdminPreviewParams, applyAdminPreviewOverrides } = await import(
    "../../student-app/src/utils/adminPreviewBridge"
  );
  const parsedPreview = parseAdminPreviewParams(
    "?fromAdmin=1&previewName=Ananya&grade=Class+12&subject=Physics&board=CBSE&medium=English"
  );
  assert(
    parsedPreview.isFromAdmin &&
      parsedPreview.overrides.name === "Ananya" &&
      parsedPreview.overrides.grade === "Class 12" &&
      parsedPreview.overrides.subject === "Physics" &&
      parsedPreview.overrides.mediumOfLearning === "English",
    "parseAdminPreviewParams parses Admin launch & student profile overrides"
  );
  assert(
    typeof applyAdminPreviewOverrides === "function",
    "applyAdminPreviewOverrides helper exported cleanly"
  );

  // --- Phase 6: Local Dev Auth Clarity & Permission Error Helpers ---
  const { isLocalDevAdminSession, isFirestorePermissionError, formatFirestoreErrorToast } = await import(
    "../../admin-dashboard/src/utils/cloudAuthStatus"
  );
  assert(
    isLocalDevAdminSession({ uid: "local_dev_admin_master" }),
    "isLocalDevAdminSession identifies 1-Click Dev Admin cleanly"
  );
  assert(
    isFirestorePermissionError({ code: "permission-denied" }) &&
      formatFirestoreErrorToast({ code: "permission-denied" }, "sync").includes("Google Admin"),
    "Permission error helper produces actionable Google Admin sign-in toast"
  );

  // --- Phase 7: Backend WS Routes Hygiene ---
  const wsRoutesSrc = fs.readFileSync(
    path.join(ROOT_DIR, "backend", "src", "backend", "routes", "wsRoutes.ts"),
    "utf8"
  );
  assert(
    wsRoutesSrc.includes('"/api/live"') &&
      wsRoutesSrc.includes('"/api/guide-live"') &&
      wsRoutesSrc.includes('"/api/concierge"') &&
      wsRoutesSrc.includes('"/api/kiara-live"'),
    "wsRoutes.ts mounts and documents all WebSocket upgrade endpoints via routeMap"
  );

  console.log(`\n========================================`);
  console.log(`CROSS-APP SYNC TESTS: ${passed + failed} | PASSED: ${passed} | FAILED: ${failed}`);
  console.log(`========================================\n`);
  process.exit(failed > 0 ? 1 : 0);
}

main().catch((err) => {
  console.error("Cross-app sync test crashed:", err);
  process.exit(1);
});
