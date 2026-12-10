/**
 * CognitiveAgilityView.tsx
 * Thin Core Orchestrator for Socratic Speed-Accuracy Agility, Fatigue Curve & Exam Readiness.
 * Mobile uses a 3-tab segmented shell (Matrix | Fatigue | Queue); desktop renders all sections.
 */
import React, { useState } from "react";
import {
  CognitiveAgilityViewProps,
  useCognitiveAgility,
  AgilityHeroHeader,
  CognitiveQuadrantMatrix,
  FatigueAndPacingSection,
  AgilityTopicQueue,
  RapidFireSpeedDrillModal,
} from "./agility";

export type { CognitiveAgilityViewProps };

export const CognitiveAgilityView: React.FC<CognitiveAgilityViewProps> = ({
  subject,
  studentName,
  quizAttempts = [],
  isEnglish = false,
  onDiscussWithCherry,
  onEnterClassroom,
}) => {
  const [mobileTab, setMobileTab] = useState<"matrix" | "fatigue" | "queue">("matrix");

  const {
    staminaAnalyticsData,
    staminaQuadrantFilter,
    setStaminaQuadrantFilter,
    staminaActiveSubject,
    setStaminaActiveSubject,
    selectedAgilityDrillTopic,
    setSelectedAgilityDrillTopic,
    staminaViewMode,
    setStaminaViewMode,
    sprintStepIndex,
    setSprintStepIndex,
    setSprintScore,
  } = useCognitiveAgility(quizAttempts, subject);

  const handleStartDrill = (item: any) => {
    setSelectedAgilityDrillTopic(item);
    setSprintStepIndex(0);
    setSprintScore(0);
  };

  const matrixSection = (
    <CognitiveQuadrantMatrix
      isEnglish={isEnglish}
      staminaAnalyticsData={staminaAnalyticsData}
      staminaQuadrantFilter={staminaQuadrantFilter}
      setStaminaQuadrantFilter={setStaminaQuadrantFilter}
    />
  );

  const fatigueSection = (
    <FatigueAndPacingSection
      isEnglish={isEnglish}
      subject={subject}
      staminaAnalyticsData={staminaAnalyticsData}
      onDiscussWithCherry={onDiscussWithCherry}
      onEnterClassroom={onEnterClassroom}
    />
  );

  const queueSection = (
    <AgilityTopicQueue
      isEnglish={isEnglish}
      staminaAnalyticsData={staminaAnalyticsData}
      staminaViewMode={staminaViewMode}
      setStaminaViewMode={setStaminaViewMode}
      staminaActiveSubject={staminaActiveSubject}
      setStaminaActiveSubject={setStaminaActiveSubject}
      staminaQuadrantFilter={staminaQuadrantFilter}
      setStaminaQuadrantFilter={setStaminaQuadrantFilter}
      onStartDrill={handleStartDrill}
      onDiscussWithCherry={onDiscussWithCherry}
      onEnterClassroom={onEnterClassroom}
    />
  );

  return (
    <div className="space-y-2.5 sm:space-y-4 animate-fade-in text-left w-full max-w-full overflow-hidden">
      <AgilityHeroHeader
        studentName={studentName}
        isEnglish={isEnglish}
        staminaAnalyticsData={staminaAnalyticsData}
      />

      {/* Mobile Zero-Scroll 3-Tab Shell */}
      <div className="lg:hidden space-y-2.5">
        <div className="grid grid-cols-3 gap-1 bg-white border border-slate-200/80 p-1 rounded-xl shadow-2xs">
          <button
            type="button"
            onClick={() => setMobileTab("matrix")}
            className={`min-h-[36px] px-2 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer truncate ${
              mobileTab === "matrix"
                ? "bg-[#796AEF] text-white shadow-2xs"
                : "text-slate-600 hover:bg-slate-50"
            }`}
          >
            Matrix
          </button>
          <button
            type="button"
            onClick={() => setMobileTab("fatigue")}
            className={`min-h-[36px] px-2 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer truncate ${
              mobileTab === "fatigue"
                ? "bg-[#796AEF] text-white shadow-2xs"
                : "text-slate-600 hover:bg-slate-50"
            }`}
          >
            Fatigue
          </button>
          <button
            type="button"
            onClick={() => setMobileTab("queue")}
            className={`min-h-[36px] px-2 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer truncate ${
              mobileTab === "queue"
                ? "bg-[#796AEF] text-white shadow-2xs"
                : "text-slate-600 hover:bg-slate-50"
            }`}
          >
            Queue ({staminaAnalyticsData?.allTopics?.length || 0})
          </button>
        </div>

        {mobileTab === "matrix"
          ? matrixSection
          : mobileTab === "fatigue"
          ? fatigueSection
          : queueSection}
      </div>

      {/* Desktop Full Layout */}
      <div className="hidden lg:block space-y-4">
        {matrixSection}
        {fatigueSection}
        {queueSection}
      </div>

      {selectedAgilityDrillTopic && (
        <RapidFireSpeedDrillModal
          selectedAgilityDrillTopic={selectedAgilityDrillTopic}
          onClose={() => setSelectedAgilityDrillTopic(null)}
          isEnglish={isEnglish}
          sprintStepIndex={sprintStepIndex}
          setSprintStepIndex={setSprintStepIndex}
          setSprintScore={setSprintScore}
          onDiscussWithCherry={onDiscussWithCherry}
          onEnterClassroom={onEnterClassroom}
        />
      )}
    </div>
  );
};
