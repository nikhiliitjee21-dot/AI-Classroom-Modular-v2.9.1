import { useState, useEffect, useCallback } from "react";
import { auth } from "../../../lib/firebase";
import {
  loadMasteredCards,
  toggleMasteredCard,
  MASTERED_CARDS_UPDATED_EVENT,
} from "./masteredCardsStorage";

export function useMasteredCards() {
  const currentUid = auth.currentUser?.uid;
  const [masteredCards, setMasteredCards] = useState<Record<string, boolean>>(() =>
    loadMasteredCards(currentUid)
  );

  useEffect(() => {
    setMasteredCards(loadMasteredCards(currentUid));
    const syncMastered = () => setMasteredCards(loadMasteredCards(auth.currentUser?.uid));
    window.addEventListener(MASTERED_CARDS_UPDATED_EVENT, syncMastered);
    return () => window.removeEventListener(MASTERED_CARDS_UPDATED_EVENT, syncMastered);
  }, [currentUid]);

  const handleToggleMastered = useCallback((cardId: string) => {
    const updated = toggleMasteredCard(cardId, auth.currentUser?.uid);
    setMasteredCards(updated);
  }, []);

  return { masteredCards, handleToggleMastered };
}
