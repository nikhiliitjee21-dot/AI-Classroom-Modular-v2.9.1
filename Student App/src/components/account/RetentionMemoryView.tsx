/**
 * RetentionMemoryView.tsx
 * Thin Core Orchestrator for Ebbinghaus Memory Decay Radar & Spaced Repetition.
 * Mobile uses a 2-tab segmented shell (Queue | Curve); desktop renders both.
 */
import React, { useState } from "react";
import {
  RetentionMemoryViewProps,
  useRetentionMemory,
  RetentionHeroHeader,
  EbbinghausCurveVisualizer,
  RepetitionSchedulerQueue,
  ChalkboardFlashcardModal,
} from "./retention";
import { useMasteredCards } from "./retention/useMasteredCards";

export type { RetentionMemoryViewProps };

export const RetentionMemoryView: React.FC<RetentionMemoryViewProps> = ({
  subject,
  grade,
  studentName,
  quizAttempts = [],
  isEnglish = false,
  onDiscussWithCherry,
  onEnterClassroom,
}) => {
  const [mobileTab, setMobileTab] = useState<"queue" | "curve">("queue");

  const {
    retentionFilterUrgency,
    setRetentionFilterUrgency,
    retentionActiveSubject,
    setRetentionActiveSubject,
    retentionViewMode,
    setRetentionViewMode,
    selectedRetentionFlashcard,
    setSelectedRetentionFlashcard,
    activeFlashcardFlipped,
    setActiveFlashcardFlipped,
    retentionEngineData,
  } = useRetentionMemory(quizAttempts, subject, grade);

  const { masteredCards, handleToggleMastered } = useMasteredCards();

  const queueSection = (
    <RepetitionSchedulerQueue
      isEnglish={isEnglish}
      retentionEngineData={retentionEngineData}
      retentionViewMode={retentionViewMode}
      setRetentionViewMode={setRetentionViewMode}
      retentionActiveSubject={retentionActiveSubject}
      setRetentionActiveSubject={setRetentionActiveSubject}
      retentionFilterUrgency={retentionFilterUrgency}
      setRetentionFilterUrgency={setRetentionFilterUrgency}
      onOpenFlashcard={(item) => {
        setActiveFlashcardFlipped(false);
        setSelectedRetentionFlashcard(item);
      }}
      onDiscussWithCherry={onDiscussWithCherry}
      onEnterClassroom={onEnterClassroom}
    />
  );

  return (
    <div className="space-y-2.5 sm:space-y-4 animate-fade-in text-left w-full max-w-full overflow-hidden">
      <RetentionHeroHeader
        studentName={studentName}
        isEnglish={isEnglish}
        retentionEngineData={retentionEngineData}
      />

      {/* Mobile Zero-Scroll 2-Tab Shell */}
      <div className="lg:hidden space-y-2.5">
        <div className="grid grid-cols-2 gap-1 bg-white border border-slate-200/80 p-1 rounded-xl shadow-2xs">
          <button
            type="button"
            onClick={() => setMobileTab("queue")}
            className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              mobileTab === "queue"
                ? "bg-[#796AEF] text-white shadow-2xs"
                : "text-slate-600 hover:bg-slate-50"
            }`}
          >
            Queue ({retentionEngineData?.items?.length || 0})
          </button>
          <button
            type="button"
            onClick={() => setMobileTab("curve")}
            className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              mobileTab === "curve"
                ? "bg-[#796AEF] text-white shadow-2xs"
                : "text-slate-600 hover:bg-slate-50"
            }`}
          >
            Decay Curve
          </button>
        </div>

        {mobileTab === "queue" ? (
          queueSection
        ) : (
          <EbbinghausCurveVisualizer
            isEnglish={isEnglish}
            retentionEngineData={retentionEngineData}
          />
        )}
      </div>

      {/* Desktop Full Layout */}
      <div className="hidden lg:block space-y-4">
        <EbbinghausCurveVisualizer
          isEnglish={isEnglish}
          retentionEngineData={retentionEngineData}
        />
        {queueSection}
      </div>

      {selectedRetentionFlashcard && (
        <ChalkboardFlashcardModal
          selectedRetentionFlashcard={selectedRetentionFlashcard}
          onClose={() => setSelectedRetentionFlashcard(null)}
          isEnglish={isEnglish}
          activeFlashcardFlipped={activeFlashcardFlipped}
          setActiveFlashcardFlipped={setActiveFlashcardFlipped}
          isMastered={Boolean(masteredCards[selectedRetentionFlashcard.id])}
          onToggleMastered={handleToggleMastered}
          onDiscussWithCherry={onDiscussWithCherry}
          onEnterClassroom={onEnterClassroom}
        />
      )}
    </div>
  );
};
