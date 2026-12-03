import React, { useEffect } from "react";
import { ANALYTICS_SUITE_TABS } from "./accountTypes";
import { AnalyticsHubLandingView, useAnalyticsActiveModule } from "./analyticsNav";
import { MacroPerformanceView } from "./MacroPerformanceView";
import { MicroDiagnosticsView } from "./MicroDiagnosticsView";
import { RetentionMemoryView } from "./RetentionMemoryView";
import { CognitiveAgilityView } from "./CognitiveAgilityView";
import { CurriculumBlindspotTracker } from "../CurriculumBlindspotTracker";
import { PrerequisiteGapFinder } from "../PrerequisiteGapFinder";
import { ExamSpeedSprintSimulator } from "../ExamSpeedSprintSimulator";

export interface PerformanceWorkspaceViewProps {
  performanceWorkspaceTab: string;
  setPerformanceWorkspaceTab: (tab: any) => void;
  isEnglish: boolean;
  dashboardStats: any;
  subject: string;
  grade: any;
  board: string;
  studentName: string;
  t: any;
  pastSessions: any[];
  snapshots: any[];
  quizAttempts: any[];
  masteredCards?: Record<string, boolean>;
  mediumOfLearning?: string;
  onEnterClassroom?: () => void;
  onDiscussWithCherry?: (topic: any) => void;
  onOpenReportCard: () => void;
  onOpenKiaraVoice: () => void;
  onBackToHub?: () => void;
}

export const PerformanceWorkspaceView: React.FC<PerformanceWorkspaceViewProps> = ({
  performanceWorkspaceTab,
  setPerformanceWorkspaceTab,
  isEnglish,
  dashboardStats,
  subject,
  grade,
  board,
  studentName,
  t,
  pastSessions,
  snapshots,
  quizAttempts,
  masteredCards = {},
  mediumOfLearning,
  onEnterClassroom,
  onDiscussWithCherry,
  onOpenReportCard,
  onOpenKiaraVoice,
  onBackToHub,
}) => {
  // Sync with global analytics navigation store for unified header behavior
  const [activeModule, setActiveModule] = useAnalyticsActiveModule();

  // Keep performanceWorkspaceTab in sync if activeModule changes via Top Bar stepper
  useEffect(() => {
    if (activeModule && activeModule !== performanceWorkspaceTab) {
      setPerformanceWorkspaceTab(activeModule);
    }
  }, [activeModule, performanceWorkspaceTab, setPerformanceWorkspaceTab]);

  const handleSelectModule = (tabId: string) => {
    setPerformanceWorkspaceTab(tabId);
    setActiveModule(tabId);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // LEVEL 1: If no module is selected, show ONLY the 7 cards menu deck (matching user screenshot)
  if (activeModule === null) {
    return (
      <AnalyticsHubLandingView
        onSelectModule={handleSelectModule}
        onBackToHub={onBackToHub}
        isEnglish={isEnglish}
      />
    );
  }

  // LEVEL 2: Dedicated Fresh Sub-Page for the selected module
  // Zero duplicate header/navbar: Unified top bar provides navigation and [< X/7 >] stepper
  return (
    <div className="space-y-4 animate-fade-in text-left">

      {performanceWorkspaceTab === "macro" ? (
                  /* EXECUTIVE MACRO PERFORMANCE & LEARNING CONTINUUM DASHBOARD (Modularized) */
                  <MacroPerformanceView
                    dashboardStats={dashboardStats}
                    subject={subject}
                    grade={grade}
                    board={board}
                    studentName={studentName}
                    isEnglish={isEnglish}
                    t={t}
                    pastSessions={pastSessions}
                    snapshots={snapshots}
                    quizAttempts={quizAttempts}
                    masteredCards={masteredCards}
                    onEnterClassroom={onEnterClassroom}
                    onOpenReportCard={onOpenReportCard}
                    onOpenKiaraVoice={onOpenKiaraVoice}
                  />
                ) : performanceWorkspaceTab === "micro" ? (
                  /* PHASE 1: MICRO OVERVIEW & ERROR CLASSIFICATION MATRIX VIEW (Modularized) */
                  <MicroDiagnosticsView
                    quizAttempts={quizAttempts}
                    subject={subject}
                    grade={grade}
                    dashboardStats={dashboardStats}
                    studentName={studentName}
                    onDiscussWithCherry={onDiscussWithCherry}
                    onEnterClassroom={onEnterClassroom}
                  />
                ) : performanceWorkspaceTab === "retention" ? (
                  /* PHASE 2: COGNITIVE RETENTION & EBBINGHAUS SPACED REPETITION VIEW (Modularized) */
                  <RetentionMemoryView
                    subject={subject}
                    grade={grade}
                    studentName={studentName}
                    quizAttempts={quizAttempts}
                    isEnglish={isEnglish}
                    onDiscussWithCherry={onDiscussWithCherry}
                    onEnterClassroom={onEnterClassroom}
                  />
                ) : performanceWorkspaceTab === "agility" ? (
                  /* PHASE 3: COGNITIVE AGILITY, SPEED-ACCURACY QUADRANT & PREDICTIVE EXAM READINESS VIEW (Modularized) */
                  <CognitiveAgilityView
                    subject={subject}
                    grade={grade}
                    studentName={studentName}
                    quizAttempts={quizAttempts}
                    isEnglish={isEnglish}
                    t={t}
                    onDiscussWithCherry={onDiscussWithCherry}
                    onEnterClassroom={onEnterClassroom}
                  />
                ) :                 performanceWorkspaceTab === "curriculum" ? (
                  <CurriculumBlindspotTracker
                    studentName={studentName || "Student"}
                    studentGrade={typeof grade === "number" ? grade : (parseInt(String(grade).replace(/\D/g, ""), 10) || 10)}
                    studentBoard={board}
                    pastSessions={pastSessions}
                    quizAttempts={quizAttempts}
                    snapshots={snapshots}
                    mediumOfLearning={mediumOfLearning}
                    isEnglish={isEnglish}
                    onDiscussWithCherry={onDiscussWithCherry}
                    onEnterClassroom={onEnterClassroom}
                  />
                ) : performanceWorkspaceTab === "prerequisites" ? (
                  /* PHASE 5: PREREQUISITE DEPENDENCY GAP FINDER & KNOWLEDGE GRAPH */
                  <PrerequisiteGapFinder
                    studentName={studentName || "Student"}
                    studentGrade={typeof grade === "number" ? grade : (parseInt(String(grade).replace(/\D/g, ""), 10) || 10)}
                    pastSessions={pastSessions}
                    quizAttempts={quizAttempts}
                    snapshots={snapshots}
                    mediumOfLearning={mediumOfLearning}
                    isEnglish={isEnglish}
                    onDiscussWithCherry={onDiscussWithCherry}
                    onEnterClassroom={onEnterClassroom}
                  />
                ) : (
                  /* PHASE 6: EXAM SPEED SPRINT & TIME-PACING SIMULATOR */
                  <ExamSpeedSprintSimulator
                    studentName={studentName || "Student"}
                    studentGrade={typeof grade === "number" ? grade : (parseInt(String(grade).replace(/\D/g, ""), 10) || 10)}
                    pastSessions={pastSessions}
                    quizAttempts={quizAttempts}
                    snapshots={snapshots}
                    mediumOfLearning={mediumOfLearning}
                    isEnglish={isEnglish}
                    onDiscussWithCherry={onDiscussWithCherry}
                    onEnterClassroom={onEnterClassroom}
                  />
                )}
              </div>
  );
};
