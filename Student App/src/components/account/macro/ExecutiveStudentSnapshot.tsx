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
    { name: isEnglish ? "Concept" : "कॉन्सेप्ट", score: dashboardStats.conceptClarity, icon: "🎯" },
    { name: isEnglish ? "Theory" : "थ्योरी", score: dashboardStats.theoreticalCore, icon: "📖" },
    { name: isEnglish ? "Math" : "कैलकुलेशन", score: dashboardStats.calculationPrecision, icon: "🧮" },
    { name: isEnglish ? "Formulas" : "फॉर्मूला", score: dashboardStats.formulaRecall, icon: "⚡" },
    { name: isEnglish ? "Stamina" : "स्टैमिना", score: dashboardStats.socraticStamina, icon: "🔥" },
  ];

  const topStrength = [...pillars].sort((a, b) => b.score - a.score)[0];
  const priorityFocus = [...pillars].sort((a, b) => a.score - b.score)[0];
  const gradeBand =
    examReadinessScore >= 90
      ? { band: "A1", color: "bg-indigo-50 text-[#796AEF]" }
      : examReadinessScore >= 80
        ? { band: "A2", color: "bg-emerald-50 text-emerald-700" }
        : examReadinessScore >= 70
          ? { band: "B1", color: "bg-blue-50 text-blue-700" }
          : examReadinessScore >= 60
            ? { band: "B2", color: "bg-amber-50 text-amber-700" }
            : { band: "C1", color: "bg-rose-50 text-rose-700" };

  return (
    <div className="bg-white ring-1 ring-slate-200/70 rounded-2xl p-3.5 sm:p-4 text-left space-y-2.5">
      {/* Compact Score Row */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-baseline gap-1.5">
          <span className="text-3xl font-black tracking-tight text-slate-900 font-mono">
            {examReadinessScore}%
          </span>
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            {isEnglish ? "Readiness" : "तैयारी"}
          </span>
        </div>
        <span className={`text-[11px] font-mono font-black px-2.5 py-0.5 rounded-full ${gradeBand.color}`}>
          {gradeBand.band}
        </span>
      </div>

      <div className="w-full bg-slate-100 h-1 rounded-full overflow-hidden">
        <div
          className="h-full bg-[#796AEF] rounded-full transition-all duration-500"
          style={{ width: `${examReadinessScore}%` }}
        />
      </div>

      {/* Compact Strength vs Focus Chips */}
      <div className="grid grid-cols-2 gap-2">
        <div className="bg-emerald-50/50 rounded-xl px-2.5 py-2 flex items-center justify-between gap-1.5">
          <span className="text-xs font-bold text-slate-800 truncate">
            {topStrength.icon} {topStrength.name}
          </span>
          <span className="text-xs font-black font-mono text-emerald-600 shrink-0">
            {topStrength.score}%
          </span>
        </div>

        <div className="bg-amber-50/50 rounded-xl px-2.5 py-2 flex items-center justify-between gap-1.5">
          <span className="text-xs font-bold text-slate-800 truncate">
            {priorityFocus.icon} {priorityFocus.name}
          </span>
          <span className="text-xs font-black font-mono text-amber-600 shrink-0">
            {priorityFocus.score}%
          </span>
        </div>
      </div>

      {/* Balanced Action Row */}
      {(onEnterClassroom || onOpenKiaraVoice) && (
        <div
          className={`grid gap-2 ${
            onEnterClassroom && onOpenKiaraVoice ? "grid-cols-2" : "grid-cols-1"
          }`}
        >
          {onEnterClassroom && (
            <button
              type="button"
              onClick={onEnterClassroom}
              className="w-full min-h-[40px] px-3 py-2 rounded-xl bg-[#796AEF] hover:bg-[#6857DE] active:scale-[0.98] text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer"
            >
              <span>{isEnglish ? "Practice" : "अभ्यास"}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
          {onOpenKiaraVoice && (
            <button
              type="button"
              onClick={onOpenKiaraVoice}
              className="w-full min-h-[40px] px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200/70 active:scale-[0.98] text-slate-700 text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer"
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
