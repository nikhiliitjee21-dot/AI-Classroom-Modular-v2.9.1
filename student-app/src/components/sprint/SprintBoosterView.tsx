/**
 * SprintBoosterView.tsx
 * Compact 7-Day Board Score Booster with non-clipping horizontal day pills on mobile.
 */
import React from "react";
import { Check } from "lucide-react";
import { SevenDayBoosterDay } from "./sprintTypes";
import { SEVEN_DAY_BOOSTER_PLAN } from "./sprintData";
import { SprintBoosterDayDetail } from "./SprintBoosterDayDetail";

interface SprintBoosterViewProps {
  isEng: boolean;
  activeBoosterDayNumber: number;
  setActiveBoosterDayNumber: (dayNum: number) => void;
  activeBoosterDay: SevenDayBoosterDay;
  completedBoosterDays: number[];
  toggleBoosterDayComplete: (dayNum: number) => void;
  totalBoosterMarks: number;
  completedMarksEarned: number;
  onDiscussWithCherry?: (params: {
    topic: string;
    subject: string;
    conceptTested?: string;
    hint?: string;
    question?: string;
  }) => void;
  onEnterClassroom?: () => void;
}

const shortSubject = (subj: string) => {
  const s = subj.toLowerCase();
  if (s.includes("math")) return "Maths";
  if (s.includes("chem")) return "Chem";
  if (s.includes("bio")) return "Bio";
  if (s.includes("phys")) return "Physics";
  return subj;
};

export const SprintBoosterView: React.FC<SprintBoosterViewProps> = ({
  isEng,
  activeBoosterDayNumber,
  setActiveBoosterDayNumber,
  activeBoosterDay,
  completedBoosterDays,
  toggleBoosterDayComplete,
  totalBoosterMarks,
  completedMarksEarned,
  onDiscussWithCherry,
  onEnterClassroom,
}) => {
  const percentComplete = totalBoosterMarks > 0
    ? Math.round((completedMarksEarned / totalBoosterMarks) * 100)
    : 0;

  return (
    <div className="space-y-3 text-left">
      <div className="bg-white border border-slate-200/80 rounded-2xl p-3.5 sm:p-4 shadow-2xs space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-black text-slate-900 tracking-tight">
            {isEng ? "7-Day Booster" : "7-दिवसीय बूस्टर"}
          </h3>

          <div className="flex items-center gap-2.5 shrink-0">
            <span className="text-xs font-mono font-bold text-[#796AEF]">
              +{completedMarksEarned}/{totalBoosterMarks}M
            </span>
            <div className="w-16 sm:w-24 bg-slate-100 h-1.5 rounded-full overflow-hidden">
              <div
                className="bg-[#796AEF] h-full transition-all duration-500 rounded-full"
                style={{ width: `${percentComplete}%` }}
              />
            </div>
          </div>
        </div>

        <div className="flex lg:grid lg:grid-cols-7 gap-2 overflow-x-auto pb-1 lg:pb-0 scrollbar-none">
          {SEVEN_DAY_BOOSTER_PLAN.map((day) => {
            const isSelected = activeBoosterDayNumber === day.dayNumber;
            const isDone = completedBoosterDays.includes(day.dayNumber);

            return (
              <button
                key={day.dayNumber}
                type="button"
                onClick={() => setActiveBoosterDayNumber(day.dayNumber)}
                className={`min-w-[92px] lg:min-w-0 p-2.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between gap-1 shrink-0 select-none ${
                  isSelected
                    ? "bg-indigo-50/80 border-[#796AEF] text-slate-900 ring-1 ring-[#796AEF]/30"
                    : isDone
                    ? "bg-emerald-50/60 border-emerald-200 text-slate-900"
                    : "bg-slate-50/70 hover:bg-slate-100 border-slate-200/80 text-slate-700"
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="text-[11px] font-mono font-bold">
                    D{day.dayNumber}
                  </span>
                  {isDone && (
                    <span className="w-4 h-4 rounded-full bg-emerald-500 text-white flex items-center justify-center shrink-0">
                      <Check className="w-2.5 h-2.5" />
                    </span>
                  )}
                </div>
                <div className="text-[11px] font-bold text-slate-900 truncate">
                  {shortSubject(day.subject)}
                </div>
                <div className="text-[10px] font-mono text-amber-700 font-bold">
                  +{day.targetMarks}M
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <SprintBoosterDayDetail
        isEng={isEng}
        activeBoosterDay={activeBoosterDay}
        completedBoosterDays={completedBoosterDays}
        toggleBoosterDayComplete={toggleBoosterDayComplete}
        onDiscussWithCherry={onDiscussWithCherry}
        onEnterClassroom={onEnterClassroom}
      />
    </div>
  );
};
