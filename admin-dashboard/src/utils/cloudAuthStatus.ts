/**
 * cloudAuthStatus.ts
 * Helpers to distinguish 1-Click Local Dev Admin sessions from live Firebase-authenticated
 * Admin sessions and surface actionable Firestore permission errors.
 */
import { auth } from "../lib/firebase";

/**
 * Returns true when running under Local Dev Admin bypass (no real Firebase Auth token).
 */
export function isLocalDevAdminSession(user?: any): boolean {
  if (!auth.currentUser) return true;
  if (!user) return true;
  const uid = String(user.uid || "");
  return uid === "local_dev_admin_master" || uid.startsWith("local_");
}

/**
 * Detects Firebase Firestore permission-denied / unauthenticated errors.
 */
export function isFirestorePermissionError(err: unknown): boolean {
  const code = String((err as any)?.code || "").toLowerCase();
  const msg = String((err as any)?.message || "").toLowerCase();
  return (
    code === "permission-denied" ||
    code === "unauthenticated" ||
    code.includes("permission-denied") ||
    msg.includes("missing or insufficient permissions")
  );
}

/**
 * Formats an actionable error message for admin cloud actions.
 */
export function formatFirestoreErrorToast(err: unknown, actionLabel = "operation"): string {
  if (isFirestorePermissionError(err)) {
    return `Cloud ${actionLabel} blocked (Firestore permission-denied). Sign in with a whitelisted Google Admin account for Cloud Sync.`;
  }
  const message = (err as any)?.message;
  return message ? `Cloud ${actionLabel} failed: ${message}` : `Cloud ${actionLabel} failed.`;
}
