/**
 * timestampUtils.ts
 * Normalizes Firestore Timestamp objects, ISO strings, Dates, and epoch numbers into epoch milliseconds.
 */
export function parseAttemptTimestampMs(raw: unknown): number | null {
  if (raw === null || raw === undefined || raw === "") return null;
  if (typeof raw === "number") {
    return Number.isFinite(raw) ? raw : null;
  }
  if (raw instanceof Date) {
    const ms = raw.getTime();
    return Number.isFinite(ms) ? ms : null;
  }
  if (typeof raw === "object") {
    const obj = raw as Record<string, any>;
    if (typeof obj.toMillis === "function") {
      const ms = obj.toMillis();
      return Number.isFinite(ms) ? ms : null;
    }
    if (typeof obj.seconds === "number") {
      const ns = typeof obj.nanoseconds === "number" ? obj.nanoseconds : 0;
      return obj.seconds * 1000 + Math.floor(ns / 1_000_000);
    }
    if (typeof obj._seconds === "number") {
      const ns = typeof obj._nanoseconds === "number" ? obj._nanoseconds : 0;
      return obj._seconds * 1000 + Math.floor(ns / 1_000_000);
    }
  }
  if (typeof raw === "string") {
    const ms = Date.parse(raw);
    return Number.isFinite(ms) ? ms : null;
  }
  return null;
}

export function getAttemptTimestampMs(attempt: any): number {
  const candidates = [attempt?.createdAt, attempt?.timestamp, attempt?.date];
  for (const c of candidates) {
    const ms = parseAttemptTimestampMs(c);
    if (ms !== null) return ms;
  }
  return 0;
}
