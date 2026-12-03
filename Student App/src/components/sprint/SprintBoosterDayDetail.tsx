/**
 * SprintBoosterDayDetail.tsx
 * Clean, mobile-first active booster day card with 3-tab mobile view (Focus | Trick | Challenge).
 */
import React, { useState } from "react";
import { Check, Sparkles, Target, Clock, Zap, ShieldAlert } from "lucide-react";
import { SevenDayBoosterDay } from "./sprintTypes";

interface SprintBoosterDayDetailProps {
  isEng: boolean;
  activeBoosterDay: SevenDayBoosterDay;
  completedBoosterDays: number[];
  toggleBoosterDayComplete: (dayNum: number) => void;
  onDiscussWithCherry?: (params: {
    topic: string;
    subject: string;
    conceptTested?: string;
    hint?: string;
    question?: string;
  }) => void;
  onEnterClassroom?: () => void;
}

export const SprintBoosterDayDetail: React.FC<SprintBoosterDayDetailProps> = ({
  isEng,
  activeBoosterDay,
  completedBoosterDays,
  toggleBoosterDayComplete,
  onDiscussWithCherry,
  onEnterClassroom,
}) => {
  const [mobileTab, setMobileTab] = useState<"focus" | "trick" | "challenge">("focus");
  const isDone = completedBoosterDays.includes(activeBoosterDay.dayNumber);

  const focusBlock = (
    <div className="bg-slate-50/70 border border-slate-200/70 rounded-xl p-3 space-y-2">
      <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-800 flex items-center gap-1.5">
        <Target className="w-3.5 h-3.5 text-[#796AEF] shrink-0" />
        <span>{isEng ? "Core Focus" : "मुख्य विषय"}</span>
      </span>
      <ul className="space-y-1.5 text-xs text-slate-700 font-medium">
        {activeBoosterDay.keyTopics.map((topic, idx) => (
          <li key={idx} className="flex items-start gap-2">
            <span className="w-4 h-4 rounded-md bg-indigo-100 text-[#796AEF] font-mono text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">
              {idx + 1}
            </span>
            <span className="font-semibold text-slate-900 leading-snug">
              {!isEng && activeBoosterDay.hindiKeyTopics?.[idx]
                ? activeBoosterDay.hindiKeyTopics[idx]
                : topic}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );

  const trickAndTrapBlock = (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
      <div className="p-3 bg-amber-50/70 border border-amber-200/70 rounded-xl space-y-1">
        <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-amber-900 flex items-center gap-1">
          <Zap className="w-3 h-3 text-amber-700 shrink-0" />
          <span>{isEng ? "10s Shortcut" : "10s ट्रिक"}</span>
        </span>
        <p className="text-xs font-semibold text-amber-950 leading-snug">
          {!isEng && activeBoosterDay.hindiHighYieldTrick
            ? activeBoosterDay.hindiHighYieldTrick
            : activeBoosterDay.highYieldTrick}
        </p>
      </div>

      <div className="p-3 bg-rose-50/70 border border-rose-200/70 rounded-xl space-y-1">
        <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-rose-900 flex items-center gap-1">
          <ShieldAlert className="w-3 h-3 text-rose-700 shrink-0" />
          <span>{isEng ? "Exam Trap" : "परीक्षा ट्रैप"}</span>
        </span>
        <p className="text-xs text-rose-900 font-medium leading-snug">
          {!isEng && activeBoosterDay.hindiDiagnosticTrap
            ? activeBoosterDay.hindiDiagnosticTrap
            : activeBoosterDay.diagnosticTrap}
        </p>
      </div>
    </div>
  );

  const challengeBlock = (
    <div className="p-3 bg-indigo-50/60 border border-indigo-200/70 rounded-xl space-y-1">
      <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-indigo-900 flex items-center gap-1">
        <Clock className="w-3 h-3 text-[#796AEF] shrink-0" />
        <span>{isEng ? "Rapid Challenge" : "रैपिड चैलेंज"}</span>
      </span>
      <p className="text-xs font-semibold text-slate-800 leading-snug">
        {activeBoosterDay.drillQuestion}
      </p>
    </div>
  );

  return (
    <div className="bg-white border border-slate-200/80 rounded-2xl p-3.5 sm:p-5 shadow-2xs space-y-3 text-left">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2.5 pb-2.5 border-b border-slate-100">
        <div className="space-y-1 w-full lg:flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider bg-indigo-50 text-[#796AEF] border border-indigo-200/70 px-2 py-0.5 rounded-md whitespace-nowrap">
              D{activeBoosterDay.dayNumber}/7 · {activeBoosterDay.subject}
            </span>
            <span className="text-[10px] font-mono font-bold bg-amber-50 text-amber-800 border border-amber-200/70 px-2 py-0.5 rounded-md whitespace-nowrap">
              +{activeBoosterDay.targetMarks}M
            </span>
            <span className="text-[10px] font-mono font-bold bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md border border-slate-200/70 whitespace-nowrap">
              {activeBoosterDay.minutesBudget}m
            </span>
          </div>

          <h3 className="text-sm sm:text-base font-black text-slate-900 tracking-tight break-words leading-snug">
            {!isEng && activeBoosterDay.hindiTitle
              ? activeBoosterDay.hindiTitle
              : activeBoosterDay.title}
          </h3>
        </div>

        <div className="grid grid-cols-2 lg:flex items-center gap-2 shrink-0 w-full lg:w-auto">
          <button
            type="button"
            onClick={() => toggleBoosterDayComplete(activeBoosterDay.dayNumber)}
            className={`min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-mono font-bold transition-all flex items-center justify-center gap-1.5 border cursor-pointer select-none whitespace-nowrap ${
              isDone
                ? "bg-emerald-50 text-emerald-800 border-emerald-300"
                : "bg-slate-50 text-slate-700 border-slate-200/80 hover:bg-slate-100"
            }`}
          >
            <Check className="w-3.5 h-3.5 shrink-0" />
            <span>
              {isDone ? (isEng ? "Completed" : "पूर्ण") : isEng ? "Mark Done" : "पूर्ण करें"}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              if (onDiscussWithCherry) {
                onDiscussWithCherry({
                  topic: activeBoosterDay.title,
                  subject: activeBoosterDay.subject,
                  conceptTested: activeBoosterDay.title,
                  hint:
                    !isEng && activeBoosterDay.hindiHighYieldTrick
                      ? activeBoosterDay.hindiHighYieldTrick
                      : activeBoosterDay.highYieldTrick,
                  question: activeBoosterDay.classroomPrompt,
                });
              } else if (onEnterClassroom) {
                onEnterClassroom();
              }
            }}
            className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-[#796AEF] hover:bg-indigo-700 text-white text-xs font-mono font-bold transition-all flex items-center justify-center gap-1.5 shadow-2xs cursor-pointer active:scale-95 whitespace-nowrap"
          >
            <Sparkles className="w-3.5 h-3.5 text-white shrink-0" />
            <span>{isEng ? `Sprint D${activeBoosterDay.dayNumber}` : `डे ${activeBoosterDay.dayNumber} स्प्रिंट`}</span>
          </button>
        </div>
      </div>

      {/* Compact 15m Split Strip */}
      <div className="grid grid-cols-3 gap-2">
        <div className="p-2 bg-slate-50 border border-slate-200/70 rounded-xl text-center">
          <div className="text-[10px] font-mono font-bold text-amber-700">5m</div>
          <div className="text-[10.5px] font-semibold text-slate-700 truncate">
            {isEng ? "Recall" : "स्मरण"}
          </div>
        </div>
        <div className="p-2 bg-slate-50 border border-slate-200/70 rounded-xl text-center">
          <div className="text-[10px] font-mono font-bold text-[#796AEF]">6m</div>
          <div className="text-[10.5px] font-semibold text-slate-700 truncate">
            {isEng ? "3 Rapid Qs" : "3 प्रश्न"}
          </div>
        </div>
        <div className="p-2 bg-slate-50 border border-slate-200/70 rounded-xl text-center">
          <div className="text-[10px] font-mono font-bold text-emerald-700">4m</div>
          <div className="text-[10.5px] font-semibold text-slate-700 truncate">
            {isEng ? "Chalkboard" : "ब्लैकबोर्ड"}
          </div>
        </div>
      </div>

      {/* Mobile Zero-Scroll 3-Tab Shell */}
      <div className="lg:hidden space-y-2.5">
        <div className="grid grid-cols-3 gap-1 bg-slate-100 p-1 rounded-xl">
          <button
            type="button"
            onClick={() => setMobileTab("focus")}
            className={`min-h-[34px] px-2 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer truncate ${
              mobileTab === "focus"
                ? "bg-white text-[#796AEF] shadow-2xs"
                : "text-slate-600"
            }`}
          >
            {isEng ? "Focus" : "विषय"}
          </button>
          <button
            type="button"
            onClick={() => setMobileTab("trick")}
            className={`min-h-[34px] px-2 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer truncate ${
              mobileTab === "trick"
                ? "bg-white text-[#796AEF] shadow-2xs"
                : "text-slate-600"
            }`}
          >
            {isEng ? "Trick & Trap" : "ट्रिक/ट्रैप"}
          </button>
          <button
            type="button"
            onClick={() => setMobileTab("challenge")}
            className={`min-h-[34px] px-2 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer truncate ${
              mobileTab === "challenge"
                ? "bg-white text-[#796AEF] shadow-2xs"
                : "text-slate-600"
            }`}
          >
            {isEng ? "Challenge" : "चैलेंज"}
          </button>
        </div>

        {mobileTab === "focus"
          ? focusBlock
          : mobileTab === "trick"
          ? trickAndTrapBlock
          : challengeBlock}
      </div>

      {/* Desktop Full Layout */}
      <div className="hidden lg:block space-y-3">
        {focusBlock}
        {trickAndTrapBlock}
        {challengeBlock}
      </div>
    </div>
  );
};
