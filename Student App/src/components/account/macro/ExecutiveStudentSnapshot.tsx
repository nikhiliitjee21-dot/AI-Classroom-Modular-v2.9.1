import React from "react";
import { ArrowRight, Mic } from "lucide-react";

export interface ExecutiveStudentSnapshotProps {
  dashboardStats: any;
  isEnglish: boolean;
  onEnterClassroom?: () => void;
  onOpenKiaraVoice?: () => void;
}

export const ExecutiveStudentSnapshot: React.FC<ExecutiveStudentSnapshotProps> = ({
  dashboardStats,
  isEnglish,
  onEnterClassroom,
  onOpenKiaraVoice,
}) => {
  const examReadinessScore = Math.min(
    100,
    Math.max(
      10,
      Math.round(
        dashboardStats.conceptClarity * 0.25 +
          dashboardStats.theoreticalCore * 0.2 +
          dashboardStats.calculationPrecision * 0.25 +
          dashboardStats.formulaRecall * 0.15 +
          dashboardStats.socraticStamina * 0.15
      )
    )
  );

  const pillars = [
    { name: isEnglish ? "Concept Clarity" : "कॉन्सेप्ट स्पष्टता", score: dashboardStats.conceptClarity, icon: "🎯" },
    { name: isEnglish ? "Theoretical Core" : "सैद्धांतिक आधार", score: dashboardStats.theoreticalCore, icon: "📖" },
    { name: isEnglish ? "Calculations" : "कैलकुलेशन", score: dashboardStats.calculationPrecision, icon: "🧮" },
    { name: isEnglish ? "Formula Recall" : "फॉर्मूला", score: dashboardStats.formulaRecall, icon: "⚡" },
    { name: isEnglish ? "Stamina" : "स्टैमिना", score: dashboardStats.socraticStamina, icon: "🔥" },
  ];

  const topStrength = [...pillars].sort((a, b) => b.score - a.score)[0];
  const priorityFocus = [...pillars].sort((a, b) => a.score - b.score)[0];
  const isOnTrack = examReadinessScore >= 80;

  return (
    <div className="bg-white border border-slate-200/80 rounded-3xl p-4 sm:p-5 shadow-2xs text-left space-y-4">
      {/* Hero Readiness Score */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            {isEnglish ? "Board Readiness" : "बोर्ड तैयारी"}
          </span>
          <span
            className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
              isOnTrack
                ? "bg-emerald-50 text-emerald-700"
                : "bg-indigo-50 text-[#796AEF]"
            }`}
          >
            {isOnTrack
              ? isEnglish ? "On Track" : "बेहतरीन"
              : isEnglish ? "Building" : "प्रगति पर"}
          </span>
        </div>

        <div className="flex items-baseline gap-1">
          <span className="text-4xl font-black tracking-tight text-slate-900 font-mono">
            {examReadinessScore}
          </span>
          <span className="text-base font-bold text-slate-400">%</span>
        </div>

        <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
          <div
            className="h-full bg-[#796AEF] rounded-full transition-all duration-500"
            style={{ width: `${examReadinessScore}%` }}
          />
        </div>
      </div>

      {/* 2-Column Strength vs Focus Strip */}
      <div className="grid grid-cols-2 gap-2.5 pt-1">
        <div className="bg-emerald-50/50 rounded-2xl p-3 space-y-1">
          <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-emerald-700">
            <span>{isEnglish ? "Strength" : "मजबूत"}</span>
            <span>{topStrength.icon}</span>
          </div>
          <div className="text-xl font-black font-mono text-emerald-600">
            {topStrength.score}%
          </div>
          <div className="text-xs font-bold text-slate-800 truncate">
            {topStrength.name}
          </div>
        </div>

        <div className="bg-amber-50/50 rounded-2xl p-3 space-y-1">
          <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-amber-700">
            <span>{isEnglish ? "Focus" : "सुधार"}</span>
            <span>{priorityFocus.icon}</span>
          </div>
          <div className="text-xl font-black font-mono text-amber-600">
            {priorityFocus.score}%
          </div>
          <div className="text-xs font-bold text-slate-800 truncate">
            {priorityFocus.name}
          </div>
        </div>
      </div>

      {/* Clean Action Row */}
      {(onEnterClassroom || onOpenKiaraVoice) && (
        <div className="flex items-center gap-2 pt-0.5">
          {onEnterClassroom && (
            <button
              type="button"
              onClick={onEnterClassroom}
              className="flex-1 min-h-[42px] px-4 py-2 rounded-xl bg-[#796AEF] hover:bg-[#6857DE] active:scale-[0.98] text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer"
            >
              <span>{isEnglish ? "Practice" : "अभ्यास करें"}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
          {onOpenKiaraVoice && (
            <button
              type="button"
              onClick={onOpenKiaraVoice}
              className="min-h-[42px] px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200/70 active:scale-[0.98] text-slate-700 text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer shrink-0"
            >
              <Mic className="w-3.5 h-3.5 text-[#796AEF]" />
              <span>{isEnglish ? "Kiara" : "कियारा"}</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
};
