/**
 * QuizLeaderboard.tsx
 * Classroom Competitive Rank Leaderboard view
 */
import React from "react";
import { Trophy, RefreshCw, Target, Zap, Flame, ArrowLeft } from "lucide-react";
import { auth } from "../../lib/firebase";
import { QuizLeaderboardProps } from "./quizTypes";
import { useQuizLeaderboardData } from "./useQuizLeaderboardData";
import { QuizLeaderboardPeerRankings } from "./QuizLeaderboardPeerRankings";
import { QuizLeaderboardHistoryList } from "./QuizLeaderboardHistoryList";

export const QuizLeaderboard: React.FC<QuizLeaderboardProps> = ({
  subject,
  grade,
  onStartQuiz,
  onToast,
  refreshTrigger = 0,
  onBackToHub
}) => {
  const {
    loading,
    filterSubject,
    setFilterSubject,
    fetchLeaderboard,
    filteredAttempts,
    metrics,
    peerLeaderboard
  } = useQuizLeaderboardData({ subject, grade, refreshTrigger });

  return (
    <div className="space-y-3.5 text-left animate-fade-in text-[#1E293B] py-1">
      {/* Minimal Header */}
      <div className="flex items-center justify-between px-0.5">
        <div className="flex items-center gap-2">
          {onBackToHub && (
            <button
              type="button"
              onClick={onBackToHub}
              className="p-1.5 rounded-xl bg-white hover:bg-[#F6F7FB] active:scale-95 text-[#1E293B] transition-all cursor-pointer shrink-0 border border-[#E2E8F0]"
              title="Back to Arena"
              aria-label="Back to Arena"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
          )}
          <Trophy className="w-4 h-4 text-[#796AEF]" />
          <h4 className="text-sm font-black text-[#1E293B] tracking-tight">
            Leaderboard
          </h4>
          <span
            className={`w-2 h-2 rounded-full ${
              auth.currentUser ? "bg-emerald-500" : "bg-amber-400"
            }`}
            title={auth.currentUser ? "Cloud Synced" : "Guest"}
          />
        </div>

        <button
          onClick={() => {
            fetchLeaderboard();
            onToast("Leaderboard refreshed", "info");
          }}
          disabled={loading}
          className="bg-white hover:bg-[#F6F7FB] active:scale-95 text-[#1E293B] p-2 rounded-xl transition-all cursor-pointer shrink-0 border border-[#E2E8F0]"
          title="Refresh Leaderboard"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin text-[#796AEF]" : "text-[#4A4E5A]"}`} />
        </button>
      </div>

      {/* Student Rank Overview Card */}
      <div className="bg-[#FFFFFF] border border-[#EFF1F5] p-3.5 rounded-2xl shadow-2xs space-y-3">
        <div className="flex items-center justify-between border-b border-[#EFF1F5] pb-2.5">
          <div className="flex items-center gap-2">
            <div className="bg-[#796AEF]/10 text-[#796AEF] p-1.5 rounded-xl font-black text-sm">
              {metrics.rankBadge}
            </div>
            <h5 className="text-xs sm:text-sm font-black text-[#1E293B] tracking-tight">
              {metrics.rankTier}
            </h5>
          </div>
          <span className="text-[11px] font-black text-emerald-700 font-mono bg-emerald-50 px-2.5 py-0.5 rounded-full">
            {metrics.rankPercentile}
          </span>
        </div>

        {/* 4 Metrics Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          <div className="bg-[#F6F7FB] p-2 rounded-xl space-y-0.5">
            <div className="flex items-center justify-between text-[#4A4E5A]">
              <span className="text-[9.5px] font-mono font-bold uppercase">Accuracy</span>
              <Target className="w-3 h-3 text-[#796AEF] shrink-0" />
            </div>
            <p className="text-sm font-black text-[#1E293B] font-mono">{metrics.avgAccuracy}%</p>
          </div>

          <div className="bg-[#F6F7FB] p-2 rounded-xl space-y-0.5">
            <div className="flex items-center justify-between text-[#4A4E5A]">
              <span className="text-[9.5px] font-mono font-bold uppercase">Quizzes</span>
              <Trophy className="w-3 h-3 text-amber-500 shrink-0" />
            </div>
            <p className="text-sm font-black text-[#1E293B] font-mono">{metrics.totalQuizzes}</p>
          </div>

          <div className="bg-[#F6F7FB] p-2 rounded-xl space-y-0.5">
            <div className="flex items-center justify-between text-[#4A4E5A]">
              <span className="text-[9.5px] font-mono font-bold uppercase">Best</span>
              <Zap className="w-3 h-3 text-emerald-500 shrink-0" />
            </div>
            <p className="text-sm font-black text-[#1E293B] font-mono">{metrics.bestAccuracy}%</p>
          </div>

          <div className="bg-[#F6F7FB] p-2 rounded-xl space-y-0.5">
            <div className="flex items-center justify-between text-[#4A4E5A]">
              <span className="text-[9.5px] font-mono font-bold uppercase">Streak</span>
              <Flame className="w-3 h-3 text-rose-500 shrink-0" />
            </div>
            <p className="text-sm font-black text-[#1E293B] font-mono">{metrics.streak}🔥</p>
          </div>
        </div>
      </div>

      {/* CLASSROOM PEER BENCHMARK LEADERBOARD TABLE */}
      <QuizLeaderboardPeerRankings
        peerLeaderboard={peerLeaderboard}
        grade={grade}
        subject={subject}
      />

      {/* PAST ATTEMPTS HISTORY LOG FROM FIRESTORE */}
      <QuizLeaderboardHistoryList
        filteredAttempts={filteredAttempts}
        subject={subject}
        filterSubject={filterSubject}
        setFilterSubject={setFilterSubject}
        loading={loading}
        onStartQuiz={onStartQuiz}
      />

      {/* Action to start a new quiz */}
      <button
        type="button"
        onClick={onStartQuiz}
        className="w-full min-h-[48px] py-3 bg-[#796AEF] hover:bg-[#6858E0] text-white text-xs sm:text-sm font-bold rounded-2xl flex items-center justify-center gap-2 transition-all cursor-pointer active:scale-[0.98] shadow-xs"
      >
        <Zap className="w-4 h-4 fill-white text-white" />
        <span>Start New Quiz to Improve Rank</span>
      </button>
    </div>
  );
};
