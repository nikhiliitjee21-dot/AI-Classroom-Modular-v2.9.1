/**
 * SprintHeroScoreboard.tsx
 * Compact, mobile-first hero scoreboard for Exam Speed Sprint.
 */
import React from "react";
import { Zap } from "lucide-react";
import { SprintStats } from "./sprintTypes";

interface SprintHeroScoreboardProps {
  isEng: boolean;
  totalBoosterMarks: number;
  sprintStats: SprintStats;
}

export const SprintHeroScoreboard: React.FC<SprintHeroScoreboardProps> = ({
  isEng,
  totalBoosterMarks,
  sprintStats,
}) => {
  const savedLabel =
    sprintStats.timeSavedSeconds > 0
      ? `+${sprintStats.timeSavedSeconds}s`
      : sprintStats.timeSavedSeconds < 0
      ? `${sprintStats.timeSavedSeconds}s`
      : "0s";

  return (
    <div className="bg-white border border-slate-200/80 rounded-2xl p-4 sm:p-5 text-slate-900 shadow-2xs space-y-3 text-left">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <Zap className="w-4 h-4 text-[#796AEF] shrink-0" />
          <h2 className="text-sm sm:text-base font-black text-slate-900 tracking-tight truncate">
            {isEng ? "Speed & Pacing" : "स्पीड व पेसिंग"}
          </h2>
        </div>

        {sprintStats.isRealTelemetry ? (
          <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200/80 shrink-0">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            {sprintStats.totalAnswered} Qs
          </span>
        ) : (
          <span className="text-[10px] font-mono font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md shrink-0">
            {isEng ? "Pacing" : "पेसिंग"}
          </span>
        )}
      </div>

      <div className="grid grid-cols-4 gap-2">
        <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/70 text-center">
          <div className="text-sm sm:text-base font-black font-mono text-[#796AEF]">
            {sprintStats.avgSeconds > 0 ? `${sprintStats.avgSeconds}s` : "--"}
          </div>
          <span className="text-[10px] font-bold text-slate-500 uppercase">
            {isEng ? "Avg" : "औसत"}
          </span>
        </div>

        <div className="p-2.5 rounded-xl bg-emerald-50/60 border border-emerald-200/70 text-center">
          <div className="text-sm sm:text-base font-black font-mono text-emerald-700">
            {sprintStats.totalAnswered > 0 ? `${sprintStats.accuracy}%` : "--"}
          </div>
          <span className="text-[10px] font-bold text-emerald-700 uppercase">
            {isEng ? "Acc" : "सटीक"}
          </span>
        </div>

        <div className="p-2.5 rounded-xl bg-amber-50/60 border border-amber-200/70 text-center">
          <div className="text-sm sm:text-base font-black font-mono text-amber-800">
            {savedLabel}
          </div>
          <span className="text-[10px] font-bold text-amber-700 uppercase">
            {isEng ? "Saved" : "बचत"}
          </span>
        </div>

        <div className="p-2.5 rounded-xl bg-indigo-50/70 border border-indigo-200/70 text-center">
          <div className="text-sm sm:text-base font-black font-mono text-[#796AEF]">
            +{totalBoosterMarks}M
          </div>
          <span className="text-[10px] font-bold text-indigo-700 uppercase">
            {isEng ? "Gain" : "लक्ष्य"}
          </span>
        </div>
      </div>
    </div>
  );
};
