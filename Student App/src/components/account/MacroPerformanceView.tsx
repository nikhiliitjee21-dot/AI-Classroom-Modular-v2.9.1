/**
 * MacroPerformanceView.tsx
 * Thin Core Orchestrator for Macro Performance Analytics (< 100 LOC).
 * Composes decoupled executive snapshot, cognitive radar, badges, trends, and weekly study planner.
 */
import React, { useState } from "react";
import {
  MacroPerformanceViewProps,
  ExecutiveStudentSnapshot,
  MacroRadarChartTile,
  ConsistencyBadgesTile,
  PerformanceTrendTimelineTile,
  StrengthsAndGrowthTiles,
  BoardReadinessEstimatorTile
} from "./macro";

export type { MacroPerformanceViewProps };

export const MacroPerformanceView: React.FC<MacroPerformanceViewProps> = ({
  dashboardStats,
  subject,
  grade,
  board = "CBSE",
  studentName,
  isEnglish = false,
  t = (k: string) => k,
  pastSessions = [],
  snapshots = [],
  quizAttempts = [],
  masteredCards = {},
  onEnterClassroom,
  onOpenReportCard,
  onOpenKiaraVoice,
}) => {
  const [activeDimensionIndex, setActiveDimensionIndex] = useState<number>(0);

  return (
    <div className="space-y-2.5 sm:space-y-3.5 text-left">
      {dashboardStats?.isCrossSubjectFallback && (
        <div className="px-2.5 py-1 rounded-full bg-amber-50 text-amber-800 text-[10.5px] font-bold inline-flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
          <span>{isEnglish ? `All Subjects · No ${subject} Data` : `सभी विषय · ${subject} डेटा नहीं`}</span>
        </div>
      )}

      {/* Executive Student Snapshot Card - 1-Glance Overview */}
      <ExecutiveStudentSnapshot
        dashboardStats={dashboardStats}
        isEnglish={isEnglish}
        onEnterClassroom={onEnterClassroom}
        onOpenKiaraVoice={onOpenKiaraVoice}
      />

      {/* Cognitive Radar & Stamina Milestones */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-2.5 sm:gap-4">
        {/* TILE 1: Radar Chart (Cognitive Mastery Dimensions) - Spans 2 columns */}
        <MacroRadarChartTile
          dashboardStats={dashboardStats}
          activeDimensionIndex={activeDimensionIndex}
          setActiveDimensionIndex={setActiveDimensionIndex}
          isEnglish={isEnglish}
        />

        {/* TILE 2: Consistency, Milestone & Badges Progress */}
        <ConsistencyBadgesTile
          dashboardStats={dashboardStats}
          pastSessions={pastSessions}
          snapshots={snapshots}
          quizAttempts={quizAttempts}
          masteredCards={masteredCards}
        />
      </div>

      {/* TILE 3: Performance Trend & Accuracy Timeline (Full-Width) */}
      <PerformanceTrendTimelineTile dashboardStats={dashboardStats} />

      {/* TILE 4: Conceptual Strengths & TILE 5: Priority Growth Areas */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 sm:gap-4">
        <StrengthsAndGrowthTiles dashboardStats={dashboardStats} />
      </div>

      {/* Board Exam Readiness Index & Projected Score Estimator */}
      <BoardReadinessEstimatorTile
        dashboardStats={dashboardStats}
        grade={grade}
        board={board}
        onOpenReportCard={onOpenReportCard}
        onOpenKiaraVoice={onOpenKiaraVoice}
      />
    </div>
  );
};
