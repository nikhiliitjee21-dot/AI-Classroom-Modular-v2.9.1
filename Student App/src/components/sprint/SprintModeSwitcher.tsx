/**
 * SprintModeSwitcher.tsx
 * Compact segmented mode switcher between Live Sprint and 7-Day Booster.
 */
import React from "react";
import { Zap, Calendar } from "lucide-react";

interface SprintModeSwitcherProps {
  isEng: boolean;
  activeViewMode: "sprint_arena" | "seven_day_booster";
  setActiveViewMode: (mode: "sprint_arena" | "seven_day_booster") => void;
  totalBoosterMarks: number;
  completedBoosterDaysCount: number;
  completedMarksEarned: number;
}

export const SprintModeSwitcher: React.FC<SprintModeSwitcherProps> = ({
  isEng,
  activeViewMode,
  setActiveViewMode,
  totalBoosterMarks,
  completedBoosterDaysCount,
  completedMarksEarned,
}) => {
  return (
    <div className="bg-white border border-slate-200/80 rounded-2xl p-2 shadow-2xs flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2 text-left">
      <div className="grid grid-cols-2 sm:flex items-center gap-1.5 w-full sm:w-auto">
        <button
          type="button"
          onClick={() => setActiveViewMode("sprint_arena")}
          className={`min-h-[40px] px-3 py-2 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 border select-none ${
            activeViewMode === "sprint_arena"
              ? "bg-[#796AEF] text-white border-[#796AEF] shadow-2xs"
              : "bg-slate-50 text-slate-700 border-slate-200/80 hover:bg-slate-100"
          }`}
        >
          <Zap className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">{isEng ? "Live Sprint" : "लाइव स्प्रिंट"}</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveViewMode("seven_day_booster")}
          className={`min-h-[40px] px-3 py-2 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 border select-none ${
            activeViewMode === "seven_day_booster"
              ? "bg-[#796AEF] text-white border-[#796AEF] shadow-2xs"
              : "bg-slate-50 text-slate-700 border-slate-200/80 hover:bg-slate-100"
          }`}
        >
          <Calendar className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">
            {isEng ? `7-Day (+${totalBoosterMarks}M)` : `7-दिन (+${totalBoosterMarks}M)`}
          </span>
        </button>
      </div>

      <div className="text-[11px] font-mono text-slate-500 px-2.5 py-1 bg-slate-50 rounded-lg border border-slate-200/70 text-center sm:text-right shrink-0">
        {activeViewMode === "sprint_arena" ? (
          <span>{isEng ? "Target: 30–60s" : "लक्ष्य: 30–60s"}</span>
        ) : (
          <span className="text-emerald-700 font-bold">
            {isEng
              ? `${completedBoosterDaysCount}/7 Done · +${completedMarksEarned}M`
              : `${completedBoosterDaysCount}/7 पूर्ण · +${completedMarksEarned}M`}
          </span>
        )}
      </div>
    </div>
  );
};
