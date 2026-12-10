import { safeGetItem, safeSetItem } from "../../../utils/safeStorage";

export const MASTERED_CARDS_UPDATED_EVENT = "cherry_mastered_cards_updated";

export function getMasteredCardsStorageKey(uid?: string | null): string {
  const safeUid = uid && uid.trim() ? uid.trim() : "local_guest_student";
  return `cherry_mastered_cards_${safeUid}`;
}

export function loadMasteredCards(uid?: string | null): Record<string, boolean> {
  try {
    const raw = safeGetItem(getMasteredCardsStorageKey(uid));
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" && !Array.isArray(parsed)
      ? parsed
      : {};
  } catch {
    return {};
  }
}

export function saveMasteredCards(
  cards: Record<string, boolean>,
  uid?: string | null
): Record<string, boolean> {
  try {
    safeSetItem(getMasteredCardsStorageKey(uid), JSON.stringify(cards));
    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent(MASTERED_CARDS_UPDATED_EVENT, {
          detail: { cards, uid: uid || "local_guest_student" },
        })
      );
    }
  } catch {}
  return cards;
}

export function toggleMasteredCard(
  cardId: string,
  uid?: string | null
): Record<string, boolean> {
  const current = loadMasteredCards(uid);
  const next = { ...current };
  if (next[cardId]) {
    delete next[cardId];
  } else {
    next[cardId] = true;
  }
  return saveMasteredCards(next, uid);
}
