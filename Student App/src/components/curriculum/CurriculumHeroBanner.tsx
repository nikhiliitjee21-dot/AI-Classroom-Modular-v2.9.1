/**
 * CurriculumHeroBanner.tsx
 * Compact, single-row 4-metric hero card for Syllabus Radar.
 */
import React from "react";
import { Compass } from "lucide-react";
import { BoardType, ComputedCurriculum } from "./curriculumTypes";

interface CurriculumHeroBannerProps {
  selectedBoard: BoardType;
  selectedGrade: number;
  computedCurriculum: ComputedCurriculum;
  isEng: boolean;
}

export const CurriculumHeroBanner: React.FC<CurriculumHeroBannerProps> = ({
  selectedBoard,
  selectedGrade,
  computedCurriculum,
  isEng,
}) => {
  const gradeLabel = selectedGrade === 0 ? (isEng ? "All" : "सभी") : `Cl ${selectedGrade}`;

  return (
    <div className="bg-white border border-slate-200/80 rounded-2xl p-3.5 sm:p-4 text-slate-900 shadow-2xs space-y-2.5 text-left">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <Compass className="w-4 h-4 text-[#796AEF] shrink-0" />
          <h3 className="text-sm font-black text-slate-900 tracking-tight truncate">
            {isEng ? "Syllabus Radar" : "पाठ्यक्रम रडार"}
          </h3>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <span className="text-[10.5px] font-mono font-bold text-slate-500">
            {selectedBoard} · {gradeLabel}
          </span>
          {computedCurriculum.isRealTelemetry ? (
            <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200/80">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              {computedCurriculum.totalQuizQuestionsAnalyzed || 0} Qs
            </span>
          ) : (
            <span className="text-[10px] font-mono font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
              {isEng ? "Blueprint" : "ब्लूप्रिंट"}
            </span>
          )}
        </div>
      </div>

      <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
        <div
          className="h-full rounded-full bg-[#796AEF] transition-all duration-500"
          style={{ width: `${Math.min(computedCurriculum.overallSyllabusPercent, 100)}%` }}
        />
      </div>

      <div className="grid grid-cols-4 gap-1.5 sm:gap-2">
        <div className="bg-indigo-50/60 rounded-xl py-2 px-1 text-center">
          <span className="text-sm sm:text-base font-black text-[#796AEF] font-mono block">
            {computedCurriculum.overallSyllabusPercent}%
          </span>
          <span className="text-[9.5px] text-indigo-700 font-bold uppercase block truncate">
            {isEng ? "Done" : "पूर्ण"}
          </span>
        </div>

        <div className="bg-emerald-50/60 rounded-xl py-2 px-1 text-center">
          <span className="text-sm sm:text-base font-black text-emerald-700 font-mono block">
            {computedCurriculum.lockedCurriculumMarks}/{computedCurriculum.totalCurriculumMarks}
          </span>
          <span className="text-[9.5px] text-emerald-700 font-bold uppercase block truncate">
            {isEng ? "Marks" : "अंक"}
          </span>
        </div>

        <div className="bg-rose-50/60 rounded-xl py-2 px-1 text-center">
          <span className="text-sm sm:text-base font-black text-rose-600 font-mono block">
            {computedCurriculum.blindspotCount}
          </span>
          <span className="text-[9.5px] text-rose-600 font-bold uppercase block truncate">
            {isEng ? "Gaps" : "गैप्स"}
          </span>
        </div>

        <div className="bg-amber-50/60 rounded-xl py-2 px-1 text-center">
          <span className="text-sm sm:text-base font-black text-amber-700 font-mono block">
            {computedCurriculum.masteredCount}
          </span>
          <span className="text-[9.5px] text-amber-700 font-bold uppercase block truncate">
            {isEng ? "Ready" : "तैयार"}
          </span>
        </div>
      </div>
    </div>
  );
};
