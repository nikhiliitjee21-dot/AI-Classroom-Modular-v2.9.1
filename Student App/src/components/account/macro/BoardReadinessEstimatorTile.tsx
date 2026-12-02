import React from "react";
import { FileText, Mic, Award } from "lucide-react";

export interface BoardReadinessEstimatorTileProps {
  dashboardStats: any;
  grade: string | number;
  board?: string;
  onOpenReportCard?: () => void;
  onOpenKiaraVoice?: () => void;
}

export const BoardReadinessEstimatorTile: React.FC<BoardReadinessEstimatorTileProps> = ({
  dashboardStats,
  grade,
  board = "CBSE",
  onOpenReportCard,
  onOpenKiaraVoice,
}) => {
  const confidenceMultiplier =
    typeof dashboardStats?.confidenceScore === "number"
      ? 0.85 + (dashboardStats.confidenceScore / 100) * 0.15
      : 1.0;

  const rawWeightedScore =
    (dashboardStats?.conceptClarity || 0) * 0.25 +
    (dashboardStats?.theoreticalCore || 0) * 0.2 +
    (dashboardStats?.calculationPrecision || 0) * 0.25 +
    (dashboardStats?.formulaRecall || 0) * 0.15 +
    (dashboardStats?.socraticStamina || 0) * 0.15;

  const examReadinessScore = Math.min(
    100,
    Math.max(10, Math.round(rawWeightedScore * confidenceMultiplier))
  );

  const projectedPercentile = Math.min(
    99.4,
    Math.max(50.0, 75 + (examReadinessScore - 50) * 0.45)
  ).toFixed(1);

  const gradeBand =
    examReadinessScore >= 90
      ? { band: "A1", label: "Distinction", color: "text-[#796AEF] bg-indigo-50" }
      : examReadinessScore >= 80
        ? { band: "A2", label: "90%+ Track", color: "text-emerald-700 bg-emerald-50" }
        : examReadinessScore >= 70
          ? { band: "B1", label: "Merit", color: "text-blue-700 bg-blue-50" }
          : examReadinessScore >= 60
            ? { band: "B2", label: "Steady", color: "text-amber-700 bg-amber-50" }
            : { band: "C1", label: "Revise", color: "text-rose-700 bg-rose-50" };

  const formattedGrade = String(grade || "Class 10").toLowerCase().startsWith("class")
    ? String(grade || "Class 10")
    : `Class ${grade}`;

  const confidenceValue =
    typeof dashboardStats?.confidenceScore === "number"
      ? `${dashboardStats.confidenceScore}%`
      : "85%";

  return (
    <div className="bg-white border border-slate-200/80 rounded-2xl p-4 sm:p-5 shadow-2xs space-y-4 text-left">
      {/* Minimal Header */}
      <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-100">
        <div className="flex items-center gap-2 min-w-0">
          <Award className="w-4 h-4 text-[#796AEF] shrink-0" />
          <h4 className="text-sm font-black text-slate-900 tracking-tight truncate">
            Board Projection
          </h4>
        </div>
        <span className="text-[11px] font-mono font-bold text-slate-500 shrink-0">
          {formattedGrade} · {board}
        </span>
      </div>

      {/* 3-Metric Tonal Strip */}
      <div className="grid grid-cols-3 gap-2">
        <div className="bg-slate-50/80 p-3 rounded-xl space-y-1">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
            Grade
          </span>
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-base font-black text-slate-900 font-mono">
              {gradeBand.band}
            </span>
            <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${gradeBand.color}`}>
              {gradeBand.label}
            </span>
          </div>
        </div>

        <div className="bg-slate-50/80 p-3 rounded-xl space-y-1">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
            Cohort
          </span>
          <div className="text-base font-black text-emerald-700 font-mono">
            Top {projectedPercentile}%
          </div>
        </div>

        <div className="bg-slate-50/80 p-3 rounded-xl space-y-1">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
            Confidence
          </span>
          <div className="text-base font-black text-[#796AEF] font-mono">
            {confidenceValue}
          </div>
        </div>
      </div>

      {/* Action Row */}
      {(onOpenReportCard || onOpenKiaraVoice) && (
        <div className="flex items-center gap-2">
          {onOpenReportCard && (
            <button
              type="button"
              onClick={onOpenReportCard}
              className="flex-1 min-h-[42px] px-4 py-2 bg-[#796AEF] hover:bg-[#6857DE] active:scale-[0.98] text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <FileText className="w-4 h-4" />
              <span>Report Card</span>
            </button>
          )}
          {onOpenKiaraVoice && (
            <button
              type="button"
              onClick={onOpenKiaraVoice}
              className="min-h-[42px] px-4 py-2 bg-slate-100 hover:bg-slate-200/70 active:scale-[0.98] text-slate-700 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
            >
              <Mic className="w-3.5 h-3.5 text-[#796AEF]" />
              <span>Ask Kiara</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
};
