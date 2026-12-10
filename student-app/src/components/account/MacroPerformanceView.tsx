/**
 * MacroPerformanceView.tsx
 * Thin Core Orchestrator for Macro Performance Analytics.
 * Mobile uses a zero-scroll 4-tab segmented shell; desktop renders the full bento grid.
 */
import React, { useState } from "react";
import {
  MacroPerformanceViewProps,
  ExecutiveStudentSnapshot,
  MacroRadarChartTile,
  ConsistencyBadgesTile,
  PerformanceTrendTimelineTile,
  StrengthsAndGrowthTiles,
  BoardReadinessEstimatorTile,
} from "./macro";

export type { MacroPerformanceViewProps };

type MacroMobileTab = "skills" | "trend" | "activity" | "insights";

export const MacroPerformanceView: React.FC<MacroPerformanceViewProps> = ({
  dashboardStats,
  subject,
  grade,
  board = "CBSE",
  isEnglish = false,
  pastSessions = [],
  snapshots = [],
  quizAttempts = [],
  masteredCards = {},
  onEnterClassroom,
  onOpenReportCard,
  onOpenKiaraVoice,
}) => {
  const [activeDimensionIndex, setActiveDimensionIndex] = useState<number>(0);
  const [mobileTab, setMobileTab] = useState<MacroMobileTab>("skills");

  const mobileTabs: { id: MacroMobileTab; label: string }[] = [
    { id: "skills", label: isEnglish ? "Skills" : "कौशल" },
    { id: "trend", label: isEnglish ? "Trend" : "ट्रेंड" },
    { id: "activity", label: isEnglish ? "Activity" : "गतिविधि" },
    { id: "insights", label: isEnglish ? "Standing" : "रैंक" },
  ];

  return (
    <div className="space-y-2.5 sm:space-y-3.5 text-left">
      {dashboardStats?.isCrossSubjectFallback && (
        <div className="px-2.5 py-1 rounded-full bg-amber-50 text-amber-800 text-[10.5px] font-bold inline-flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
          <span>{isEnglish ? `All Subjects · No ${subject} Data` : `सभी विषय · ${subject} डेटा नहीं`}</span>
        </div>
      )}

      {/* Executive Student Snapshot Card - 1-Glance Hero */}
      <ExecutiveStudentSnapshot
        dashboardStats={dashboardStats}
        isEnglish={isEnglish}
        onEnterClassroom={onEnterClassroom}
        onOpenKiaraVoice={onOpenKiaraVoice}
      />

      {/* Mobile Zero-Scroll Segmented Tabs */}
      <div className="lg:hidden space-y-2.5">
        <div className="grid grid-cols-4 gap-1 bg-white border border-slate-200/80 p-1 rounded-xl shadow-2xs">
          {mobileTabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setMobileTab(tab.id)}
              className={`min-h-[36px] px-2 py-1.5 rounded-lg text-[11px] font-bold transition-all cursor-pointer truncate ${
                mobileTab === tab.id
                  ? "bg-[#796AEF] text-white shadow-2xs"
                  : "text-slate-600 hover:bg-slate-50"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {mobileTab === "skills" && (
          <MacroRadarChartTile
            dashboardStats={dashboardStats}
            activeDimensionIndex={activeDimensionIndex}
            setActiveDimensionIndex={setActiveDimensionIndex}
            isEnglish={isEnglish}
          />
        )}

        {mobileTab === "trend" && (
          <PerformanceTrendTimelineTile dashboardStats={dashboardStats} />
        )}

        {mobileTab === "activity" && (
          <ConsistencyBadgesTile
            dashboardStats={dashboardStats}
            pastSessions={pastSessions}
            snapshots={snapshots}
            quizAttempts={quizAttempts}
            masteredCards={masteredCards}
          />
        )}

        {mobileTab === "insights" && (
          <div className="space-y-2.5">
            <StrengthsAndGrowthTiles dashboardStats={dashboardStats} />
            <BoardReadinessEstimatorTile
              dashboardStats={dashboardStats}
              grade={grade}
              board={board}
              onOpenReportCard={onOpenReportCard}
              onOpenKiaraVoice={onOpenKiaraVoice}
            />
          </div>
        )}
      </div>

      {/* Desktop Full Bento Grid */}
      <div className="hidden lg:block space-y-4">
        <div className="grid grid-cols-3 gap-4">
          <MacroRadarChartTile
            dashboardStats={dashboardStats}
            activeDimensionIndex={activeDimensionIndex}
            setActiveDimensionIndex={setActiveDimensionIndex}
            isEnglish={isEnglish}
          />
          <ConsistencyBadgesTile
            dashboardStats={dashboardStats}
            pastSessions={pastSessions}
            snapshots={snapshots}
            quizAttempts={quizAttempts}
            masteredCards={masteredCards}
          />
        </div>

        <PerformanceTrendTimelineTile dashboardStats={dashboardStats} />

        <div className="grid grid-cols-2 gap-4">
          <StrengthsAndGrowthTiles dashboardStats={dashboardStats} />
        </div>

        <BoardReadinessEstimatorTile
          dashboardStats={dashboardStats}
          grade={grade}
          board={board}
          onOpenReportCard={onOpenReportCard}
          onOpenKiaraVoice={onOpenKiaraVoice}
        />
      </div>
    </div>
  );
};
