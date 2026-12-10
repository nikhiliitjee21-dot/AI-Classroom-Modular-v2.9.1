/**
 * QuizResultView.tsx
 * Master Quiz Results & Review View (Podium, Macro Score, Cognitive Diagnostics, Review CTA)
 */
import React from "react";
import { motion } from "motion/react";
import { Award, Zap, Flame, Brain, CalendarPlus, RotateCcw, ArrowRight, CheckCircle2, Sparkles } from "lucide-react";
import { BattleRoomData } from "../../services/battleRoomService";
import {
  QuizQuestion,
  QuizAnswerHistoryItem,
  QuizBlindspot,
  RankedBattleParticipant,
  CognitiveCategoryData
} from "./quizTypes";
import { QuizPodiumBanner } from "./QuizPodiumBanner";
import { QuizCognitiveBreakdown } from "./QuizCognitiveBreakdown";
import { QuizSolutionsReview } from "./QuizSolutionsReview";
import { QuizTimeAccuracyQuadrant } from "./QuizTimeAccuracyQuadrant";

export interface QuizTaskContext {
  topic?: string;
  taskTitle?: string;
  trapTag?: string;
  subject?: string;
}

interface QuizResultViewProps {
  activeBattleRoom: BattleRoomData | null;
  selectedSubject: string;
  rankedBattleParticipants: RankedBattleParticipant[];
  questions: QuizQuestion[];
  answersHistory: QuizAnswerHistoryItem[];
  battleScore: number;
  speedBonusTotal: number;
  streak: number;
  groupBlindspots: QuizBlindspot[];
  handleReviewWithCherryMaam: () => void;
  handleReturnToSetup: () => void;
  microCategoryData: CognitiveCategoryData[];
  conceptualStrengths: Array<{ concept: string; category: string }>;
  conceptualGrowthAreas: Array<{ concept: string; category: string; explanation?: string }>;
  isSavingToDb: boolean;
  dbStatus: "idle" | "saved" | "failed";
  onSyncWeakToStudyPlan?: () => void;
  onStartTrapBreakerReTest?: () => void;
  onAskCherryQuestion?: (q: QuizQuestion, idx: number) => void;
  isWeakSyncedToPlan?: boolean;
  onReturnToStudyPlan?: () => void;
  activeTaskContext?: QuizTaskContext | null;
}

export const QuizResultView: React.FC<QuizResultViewProps> = ({
  activeBattleRoom,
  selectedSubject,
  rankedBattleParticipants,
  questions,
  answersHistory,
  battleScore,
  speedBonusTotal,
  streak,
  groupBlindspots,
  handleReviewWithCherryMaam,
  handleReturnToSetup,
  microCategoryData,
  conceptualStrengths,
  conceptualGrowthAreas,
  isSavingToDb,
  dbStatus,
  onSyncWeakToStudyPlan,
  onStartTrapBreakerReTest,
  onAskCherryQuestion,
  isWeakSyncedToPlan = false,
  onReturnToStudyPlan,
  activeTaskContext,
}) => {
  const correctCount = answersHistory.filter(h => h.isCorrect).length;
  const accuracy = questions.length > 0 ? Math.round((correctCount / questions.length) * 100) : 0;

  return (
    <motion.div
      initial={{ scale: 0.95, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      className="space-y-4 py-2"
    >
      {/* 1. WINNER PODIUM CARDS (1st, 2nd, 3rd Podium) */}
      <QuizPodiumBanner
        activeBattleRoom={activeBattleRoom}
        selectedSubject={selectedSubject}
        rankedBattleParticipants={rankedBattleParticipants}
      />

      {/* 2. MACRO SCORE SUMMARY CARD */}
      <div className="bg-white border border-slate-200/80 p-3.5 sm:p-4 rounded-2xl shadow-2xs text-left space-y-3">
        <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
          <h5 className="text-sm sm:text-base font-extrabold text-slate-900">
            Result
          </h5>
          <div className="flex items-baseline gap-2">
            <span className="text-xl sm:text-2xl font-black font-mono text-[#796AEF]">
              {correctCount}/{questions.length}
            </span>
            <span className="text-xs font-mono font-bold text-slate-500">
              ({accuracy}%)
            </span>
          </div>
        </div>

        {/* Quick KPI badges */}
        <div className="grid grid-cols-3 gap-1.5 sm:gap-2 text-center">
          <div className="bg-slate-50 p-2 rounded-xl border border-slate-200/70">
            <span className="text-[10px] font-mono font-bold text-slate-500 uppercase block truncate">Points</span>
            <span className="text-xs sm:text-sm font-black font-mono text-slate-900 truncate block mt-0.5">
              {battleScore > 0 ? battleScore : correctCount * 100}
            </span>
          </div>
          <div className="bg-slate-50 p-2 rounded-xl border border-slate-200/70">
            <span className="text-[10px] font-mono font-bold text-slate-500 uppercase block truncate">Speed</span>
            <span className="text-xs sm:text-sm font-black font-mono text-amber-600 flex items-center justify-center gap-0.5 mt-0.5">
              <Zap className="w-3.5 h-3.5 text-amber-500 fill-amber-500 shrink-0" />
              <span>+{speedBonusTotal}</span>
            </span>
          </div>
          <div className="bg-slate-50 p-2 rounded-xl border border-slate-200/70">
            <span className="text-[10px] font-mono font-bold text-slate-500 uppercase block truncate">Streak</span>
            <span className="text-xs sm:text-sm font-black font-mono text-rose-600 flex items-center justify-center gap-0.5 mt-0.5">
              <Flame className="w-3.5 h-3.5 text-rose-500 fill-rose-500 shrink-0" />
              <span>{streak}x</span>
            </span>
          </div>
        </div>
      </div>

      {/* 2.5 TIME-ACCURACY 4-QUADRANT DIAGNOSTIC & EXAM READINESS */}
      <QuizTimeAccuracyQuadrant
        answersHistory={answersHistory}
        totalQuestions={questions.length}
        subject={selectedSubject}
      />

      {/* 2.6 STUDY PLAN TASK AUTO-COMPLETED */}
      {accuracy >= 60 && (
        <div className="bg-emerald-50 border border-emerald-200/80 px-3.5 py-2.5 rounded-2xl flex items-center justify-between gap-2 text-left">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="text-base shrink-0">{activeTaskContext?.trapTag ? "🎯" : "🎉"}</span>
            <div className="min-w-0">
              <h6 className="text-xs font-extrabold text-emerald-950 truncate">
                {activeTaskContext?.trapTag
                  ? `Trap Cleared: ${activeTaskContext.trapTag}`
                  : activeTaskContext?.taskTitle || "Study Plan Synced"}
              </h6>
              <span className="text-[10.5px] font-mono font-bold text-emerald-700 inline-flex items-center gap-1">
                <Sparkles className="w-3 h-3" />
                +35 XP · {accuracy}%
              </span>
            </div>
          </div>

          {onReturnToStudyPlan && (
            <button
              type="button"
              onClick={onReturnToStudyPlan}
              className="min-h-[38px] px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition-all cursor-pointer active:scale-95 shrink-0"
            >
              Study Plan
            </button>
          )}
        </div>
      )}

      {/* 2.7 CLOSED-LOOP REMEDIAL ACTIONS */}
      {answersHistory.some((h) => !h.isCorrect) && (
        <div className="bg-indigo-50/70 border border-indigo-200/70 p-3 rounded-2xl space-y-2 text-left">
          <h6 className="text-xs font-extrabold text-slate-900">
            {answersHistory.filter((h) => !h.isCorrect).length} Missed · Quick Actions
          </h6>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {onStartTrapBreakerReTest && (
              <button
                type="button"
                onClick={onStartTrapBreakerReTest}
                className="min-h-[44px] px-3 py-2 rounded-xl bg-[#796AEF] hover:bg-[#6858E0] text-white text-xs font-bold flex items-center justify-between gap-2 transition-all cursor-pointer active:scale-95"
              >
                <span className="flex items-center gap-1.5">
                  <RotateCcw className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                  <span>Trap-Breaker Re-Test</span>
                </span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </button>
            )}

            {onSyncWeakToStudyPlan && (
              isWeakSyncedToPlan ? (
                <div className="min-h-[44px] px-3 py-2 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs font-bold flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Added to Study Plan</span>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={onSyncWeakToStudyPlan}
                  className="min-h-[44px] px-3 py-2 rounded-xl bg-white hover:bg-slate-50 border border-indigo-200 text-slate-800 text-xs font-bold flex items-center justify-between gap-2 transition-all cursor-pointer active:scale-95"
                >
                  <span className="flex items-center gap-1.5">
                    <CalendarPlus className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>Add to Study Plan</span>
                  </span>
                  <ArrowRight className="w-4 h-4 shrink-0 text-slate-400" />
                </button>
              )
            )}
          </div>
        </div>
      )}

      {/* 3. BLINDSPOT REVIEW WITH CHERRY MA'AM */}
      {groupBlindspots.length > 0 && (
        <div className="bg-amber-50/70 border border-amber-200/80 px-3.5 py-2.5 rounded-2xl flex items-center justify-between gap-2 text-left">
          <div className="flex items-center gap-1.5 text-amber-900 min-w-0">
            <Award className="w-4 h-4 text-amber-600 shrink-0" />
            <span className="text-xs font-bold truncate">
              {groupBlindspots.length} Blindspot{groupBlindspots.length > 1 ? "s" : ""}
            </span>
          </div>
          <button
            onClick={handleReviewWithCherryMaam}
            className="min-h-[38px] px-3 py-1.5 bg-amber-500 hover:bg-amber-600 text-amber-950 text-xs font-bold rounded-xl transition-all cursor-pointer active:scale-95 shrink-0"
          >
            Review on Blackboard
          </button>
        </div>
      )}

      {/* 4. COGNITIVE CATEGORY PERFORMANCE & GROWTH AREAS */}
      <QuizCognitiveBreakdown
        microCategoryData={microCategoryData}
        conceptualStrengths={conceptualStrengths}
        conceptualGrowthAreas={conceptualGrowthAreas}
        isSavingToDb={isSavingToDb}
        dbStatus={dbStatus}
      />

      {/* 5. DETAILED SOLUTIONS REVIEW ACCORDION */}
      <QuizSolutionsReview
        questions={questions}
        answersHistory={answersHistory}
        onAskCherryQuestion={onAskCherryQuestion}
      />

      {/* 6. BOTTOM ACTION BUTTON */}
      <div className="pt-1.5">
        <button
          onClick={handleReturnToSetup}
          className="w-full min-h-[50px] py-3.5 px-4 bg-white hover:bg-slate-50 border border-[#796AEF]/30 text-xs sm:text-sm font-extrabold text-[#796AEF] rounded-2xl flex items-center justify-center gap-2 transition-all cursor-pointer active:scale-[0.98] shadow-xs uppercase tracking-wider touch-manipulation"
        >
          <Brain className="w-4 h-4 text-[#796AEF]" />
          <span>New Quiz</span>
        </button>
      </div>
    </motion.div>
  );
};
