/**
 * RetentionHeroHeader.tsx
 * Compact, single-row 4-metric hero card for Retention & Memory Decay.
 */
import React from "react";
import { Brain } from "lucide-react";
import { RetentionEngineData } from "./retentionTypes";

interface RetentionHeroHeaderProps {
  studentName?: string;
  isEnglish: boolean;
  retentionEngineData: RetentionEngineData;
}

export const RetentionHeroHeader: React.FC<RetentionHeroHeaderProps> = ({
  retentionEngineData,
}) => {
  const avgRetention = retentionEngineData?.avgRetention || 0;
  const criticalCount = retentionEngineData?.criticalCount || 0;
  const warningCount = retentionEngineData?.warningCount || 0;
  const stableCount = retentionEngineData?.stableCount || 0;
  const isReal = retentionEngineData?.isRealTelemetry;
  const trackedQuestions = retentionEngineData?.trackedQuestionsCount || 0;

  return (
    <div className="bg-white border border-slate-200/80 rounded-2xl p-3.5 sm:p-4 text-slate-900 shadow-2xs space-y-2.5 text-left">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <Brain className="w-4 h-4 text-[#796AEF] shrink-0" />
          <h3 className="text-sm font-black text-slate-900 tracking-tight truncate">
            Retention Radar
          </h3>
        </div>

        {isReal ? (
          <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200/80 shrink-0">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            {trackedQuestions} Qs
          </span>
        ) : (
          <span className="text-[10px] font-mono font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md shrink-0">
            Baseline
          </span>
        )}
      </div>

      <div className="grid grid-cols-4 gap-1.5 sm:gap-2">
        <div className="bg-indigo-50/60 rounded-xl py-2 px-1 text-center">
          <span className="text-sm sm:text-base font-black text-[#796AEF] font-mono block">
            {avgRetention}%
          </span>
          <span className="text-[9.5px] text-indigo-700 font-bold uppercase block truncate">
            Avg
          </span>
        </div>

        <div className="bg-rose-50/60 rounded-xl py-2 px-1 text-center">
          <span className="text-sm sm:text-base font-black text-rose-600 font-mono block">
            {criticalCount}
          </span>
          <span className="text-[9.5px] text-rose-600 font-bold uppercase block truncate">
            Due
          </span>
        </div>

        <div className="bg-amber-50/60 rounded-xl py-2 px-1 text-center">
          <span className="text-sm sm:text-base font-black text-amber-700 font-mono block">
            {warningCount}
          </span>
          <span className="text-[9.5px] text-amber-700 font-bold uppercase block truncate">
            Soon
          </span>
        </div>

        <div className="bg-emerald-50/60 rounded-xl py-2 px-1 text-center">
          <span className="text-sm sm:text-base font-black text-emerald-700 font-mono block">
            {stableCount}
          </span>
          <span className="text-[9.5px] text-emerald-700 font-bold uppercase block truncate">
            Safe
          </span>
        </div>
      </div>
    </div>
  );
};
