/**
 * MicroDiagnosticsView.tsx
 * Thin Core Orchestrator for Granular Micro-Diagnostics and Mistake Analysis.
 * Mobile uses a 2-tab segmented shell (Errors | Topics); desktop renders both sections.
 */
import React, { useState } from "react";
import {
  MicroDiagnosticsViewProps,
  useMicroDiagnostics,
  MicroDiagnosticsHero,
  MistakeClassificationMatrix,
  SubtopicFilterBar,
  SubtopicCardList,
  SubtopicDrilldownModal,
} from "./micro";

export type { MicroDiagnosticsViewProps };

export const MicroDiagnosticsView: React.FC<MicroDiagnosticsViewProps> = ({
  quizAttempts = [],
  subject,
  grade,
  dashboardStats,
  onDiscussWithCherry,
  onEnterClassroom,
}) => {
  const [mobileTab, setMobileTab] = useState<"errors" | "topics">("errors");

  const {
    microDiagnosticsData,
    microSubjectFilter,
    setMicroSubjectFilter,
    microMasteryFilter,
    setMicroMasteryFilter,
    microMistakeFilter,
    setMicroMistakeFilter,
    microSearchQuery,
    setMicroSearchQuery,
    microViewMode,
    setMicroViewMode,
    selectedDrillSubtopic,
    setSelectedDrillSubtopic,
  } = useMicroDiagnostics(quizAttempts, subject, dashboardStats);

  const handleResetFilters = () => {
    setMicroSubjectFilter("all");
    setMicroMasteryFilter("all");
    setMicroMistakeFilter("all");
    setMicroSearchQuery("");
  };

  const subtopicsSection = (
    <div className="bg-white border border-slate-200/80 rounded-2xl p-3.5 sm:p-5 shadow-2xs space-y-3 text-left">
      <SubtopicFilterBar
        microDiagnosticsData={microDiagnosticsData}
        microViewMode={microViewMode}
        setMicroViewMode={setMicroViewMode}
        microSearchQuery={microSearchQuery}
        setMicroSearchQuery={setMicroSearchQuery}
        microSubjectFilter={microSubjectFilter}
        setMicroSubjectFilter={setMicroSubjectFilter}
        microMasteryFilter={microMasteryFilter}
        setMicroMasteryFilter={setMicroMasteryFilter}
      />

      <SubtopicCardList
        subtopics={microDiagnosticsData.subtopics}
        microViewMode={microViewMode}
        setSelectedDrillSubtopic={setSelectedDrillSubtopic}
        onDiscussWithCherry={onDiscussWithCherry}
        onEnterClassroom={onEnterClassroom}
        onResetFilters={handleResetFilters}
      />
    </div>
  );

  return (
    <div className="space-y-2.5 sm:space-y-4 animate-fade-in text-left w-full max-w-full overflow-hidden">
      <MicroDiagnosticsHero
        subject={subject}
        grade={grade}
        microDiagnosticsData={microDiagnosticsData}
      />

      {/* Mobile Zero-Scroll 2-Tab Shell */}
      <div className="lg:hidden space-y-2.5">
        <div className="grid grid-cols-2 gap-1 bg-white border border-slate-200/80 p-1 rounded-xl shadow-2xs">
          <button
            type="button"
            onClick={() => setMobileTab("errors")}
            className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              mobileTab === "errors"
                ? "bg-[#796AEF] text-white shadow-2xs"
                : "text-slate-600 hover:bg-slate-50"
            }`}
          >
            Mistakes
          </button>
          <button
            type="button"
            onClick={() => setMobileTab("topics")}
            className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              mobileTab === "topics"
                ? "bg-[#796AEF] text-white shadow-2xs"
                : "text-slate-600 hover:bg-slate-50"
            }`}
          >
            Topics ({microDiagnosticsData?.subtopics?.length || 0})
          </button>
        </div>

        {mobileTab === "errors" ? (
          <MistakeClassificationMatrix
            microDiagnosticsData={microDiagnosticsData}
            microMistakeFilter={microMistakeFilter}
            setMicroMistakeFilter={setMicroMistakeFilter}
          />
        ) : (
          subtopicsSection
        )}
      </div>

      {/* Desktop Full Layout */}
      <div className="hidden lg:block space-y-4">
        <MistakeClassificationMatrix
          microDiagnosticsData={microDiagnosticsData}
          microMistakeFilter={microMistakeFilter}
          setMicroMistakeFilter={setMicroMistakeFilter}
        />
        {subtopicsSection}
      </div>

      {selectedDrillSubtopic && (
        <SubtopicDrilldownModal
          selectedDrillSubtopic={selectedDrillSubtopic}
          onClose={() => setSelectedDrillSubtopic(null)}
          onDiscussWithCherry={onDiscussWithCherry}
          onEnterClassroom={onEnterClassroom}
        />
      )}
    </div>
  );
};
