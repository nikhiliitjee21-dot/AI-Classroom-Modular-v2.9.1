/**
 * SprintTrackSelector.tsx
 * Compact horizontal track selector on mobile, grid on desktop.
 */
import React from "react";
import { Timer, Clock } from "lucide-react";
import { ExamPacingProfile } from "./sprintTypes";
import { EXAM_PACING_DATA } from "./sprintData";

interface SprintTrackSelectorProps {
  isEng: boolean;
  selectedModuleId: string;
  handleSelectModule: (id: string) => void;
  activeProfile: ExamPacingProfile;
}

export const SprintTrackSelector: React.FC<SprintTrackSelectorProps> = ({
  isEng,
  selectedModuleId,
  handleSelectModule,
  activeProfile,
}) => {
  return (
    <div className="bg-white border border-slate-200/80 rounded-2xl p-3.5 sm:p-4 shadow-2xs space-y-2.5 text-left">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-mono font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
          <Timer className="w-3.5 h-3.5 text-[#796AEF] shrink-0" />
          <span>{isEng ? "Tracks" : "ट्रैक्स"}</span>
        </span>
        <span className="text-[10.5px] font-mono text-[#796AEF] font-bold bg-indigo-50 px-2 py-0.5 rounded-md border border-indigo-200/70">
          {activeProfile.targetSecondsPerQuestion}s / Q
        </span>
      </div>

      <div className="flex sm:grid sm:grid-cols-2 lg:grid-cols-4 gap-2 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
        {EXAM_PACING_DATA.map((mod) => {
          const isSelected = selectedModuleId === mod.id;
          return (
            <button
              key={mod.id}
              type="button"
              onClick={() => handleSelectModule(mod.id)}
              className={`min-w-[175px] sm:min-w-0 p-3 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between gap-2 shrink-0 select-none ${
                isSelected
                  ? "bg-indigo-50/80 text-slate-900 border-[#796AEF] ring-1 ring-[#796AEF]/30"
                  : "bg-slate-50/60 hover:bg-slate-100 text-slate-800 border-slate-200/80"
              }`}
            >
              <div className="flex items-center justify-between gap-1.5">
                <span
                  className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-md ${
                    isSelected
                      ? "bg-[#796AEF] text-white"
                      : "bg-white text-slate-700 border border-slate-200/70"
                  }`}
                >
                  {mod.subject}
                </span>
                <span className="text-[10px] font-mono font-bold text-amber-700 flex items-center gap-1 shrink-0">
                  <Clock className="w-3 h-3 shrink-0" />
                  <span>{mod.targetSecondsPerQuestion}s</span>
                </span>
              </div>

              <div className="text-xs font-bold text-slate-900 line-clamp-1">
                {!isEng && mod.hindiExamName ? mod.hindiExamName : mod.examName}
              </div>

              <div className="text-[10px] font-mono text-slate-500 font-semibold">
                {mod.questions.length} {isEng ? "Qs" : "प्रश्न"}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
