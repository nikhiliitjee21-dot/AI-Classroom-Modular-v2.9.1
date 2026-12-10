/**
 * adminPreviewBridge.ts
 * Manages cross-origin launch, preview preset parsing, and return navigation
 * between Admin Dashboard and Student App.
 */
import { StudentProfileData } from "../hooks/auth/types";

export const ADMIN_SWITCH_SESSION_KEY = "cherry_switched_from_admin";
export const ADMIN_PREVIEW_OVERRIDES_KEY = "cherry_admin_preview_overrides";

const PREVIEW_PARAM_KEYS = [
  "fromAdmin",
  "previewName",
  "grade",
  "subject",
  "board",
  "medium",
] as const;

export interface ParsedAdminPreview {
  isFromAdmin: boolean;
  overrides: Partial<StudentProfileData>;
}

/**
 * Returns the sanitized base URL for the standalone Admin Dashboard.
 */
export function getAdminDashboardUrl(): string {
  const adminUrl = (import.meta as any)?.env?.VITE_ADMIN_URL || "http://localhost:5174";
  return String(adminUrl).replace(/\/+$/, "");
}

/**
 * Returns true if the current tab was launched from Admin Dashboard (via URL or active session flag).
 */
export function isFromAdminLaunch(search?: string): boolean {
  try {
    const query = search ?? (typeof window !== "undefined" ? window.location.search : "");
    if (query) {
      const params = new URLSearchParams(query);
      const fromAdmin = params.get("fromAdmin");
      if (fromAdmin === "1" || fromAdmin === "true") return true;
    }
    if (typeof window !== "undefined") {
      return sessionStorage.getItem(ADMIN_SWITCH_SESSION_KEY) === "true";
    }
  } catch (_) {}
  return false;
}

/**
 * Parses preview query parameters (`fromAdmin`, `previewName`, `grade`, `subject`, `board`, `medium`).
 */
export function parseAdminPreviewParams(search: string): ParsedAdminPreview {
  const overrides: Partial<StudentProfileData> = {};
  if (!search) {
    return { isFromAdmin: isFromAdminLaunch(""), overrides };
  }
  const params = new URLSearchParams(search);
  const fromAdminParam = params.get("fromAdmin");
  const isFromAdmin = fromAdminParam === "1" || fromAdminParam === "true";

  const previewName = params.get("previewName")?.trim();
  const grade = params.get("grade")?.trim();
  const subject = params.get("subject")?.trim();
  const board = params.get("board")?.trim();
  const medium = params.get("medium")?.trim();

  if (previewName) overrides.name = previewName;
  if (grade) overrides.grade = grade;
  if (subject) overrides.subject = subject;
  if (board) overrides.board = board;
  if (medium) overrides.mediumOfLearning = medium;

  return {
    isFromAdmin: isFromAdmin || Object.keys(overrides).length > 0,
    overrides,
  };
}

/**
 * Persists Admin Preview markers and overrides for the current browser tab session.
 */
export function storeAdminPreviewSession(parsed: ParsedAdminPreview): void {
  try {
    if (parsed.isFromAdmin) {
      sessionStorage.setItem(ADMIN_SWITCH_SESSION_KEY, "true");
    }
    if (Object.keys(parsed.overrides).length > 0) {
      sessionStorage.setItem(ADMIN_PREVIEW_OVERRIDES_KEY, JSON.stringify(parsed.overrides));
    }
  } catch (_) {}
}

/**
 * Reads active preview profile overrides if the current session is in Admin Preview mode.
 */
export function getStoredAdminPreviewOverrides(): Partial<StudentProfileData> | null {
  try {
    if (sessionStorage.getItem(ADMIN_SWITCH_SESSION_KEY) !== "true") return null;
    const raw = sessionStorage.getItem(ADMIN_PREVIEW_OVERRIDES_KEY);
    return raw ? (JSON.parse(raw) as Partial<StudentProfileData>) : null;
  } catch (_) {
    return null;
  }
}

/**
 * Merges active Admin Preview overrides (if any) over a base student profile without mutating stored cloud data.
 */
export function applyAdminPreviewOverrides<T extends StudentProfileData>(base: T): T {
  const overrides = getStoredAdminPreviewOverrides();
  if (!overrides) return base;
  return { ...base, ...overrides };
}

/**
 * Clears Admin Preview session flags before returning to Admin Dashboard.
 */
export function clearAdminPreviewSession(): void {
  try {
    sessionStorage.removeItem(ADMIN_SWITCH_SESSION_KEY);
    sessionStorage.removeItem(ADMIN_PREVIEW_OVERRIDES_KEY);
  } catch (_) {}
}

/**
 * Strips one-time admin preview query params from window URL while preserving unrelated params (e.g. ?ref=).
 */
export function stripAdminPreviewQueryParams(): void {
  try {
    if (typeof window === "undefined" || !window.location.search) return;
    const params = new URLSearchParams(window.location.search);
    let changed = false;
    for (const key of PREVIEW_PARAM_KEYS) {
      if (params.has(key)) {
        params.delete(key);
        changed = true;
      }
    }
    if (!changed) return;
    const remaining = params.toString();
    const nextUrl = `${window.location.pathname}${remaining ? `?${remaining}` : ""}${window.location.hash}`;
    window.history.replaceState({}, document.title, nextUrl);
  } catch (_) {}
}
