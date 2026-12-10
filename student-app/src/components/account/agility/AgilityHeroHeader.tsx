/**
 * AgilityHeroHeader.tsx
 * Compact, single-row 4-metric hero card for Cognitive Agility.
 */
import React from "react";
import { Gauge } from "lucide-react";
import { StaminaAnalyticsData } from "./agilityTypes";

interface AgilityHeroHeaderProps {
  studentName?: string;
  isEnglish: boolean;
  staminaAnalyticsData: StaminaAnalyticsData;
}

export const AgilityHeroHeader: React.FC<AgilityHeroHeaderProps> = ({
  staminaAnalyticsData,
}) => {
  const agilityScore = staminaAnalyticsData?.agilityScore || 0;
  const flowCount = staminaAnalyticsData?.flowCount || 0;
  const overthinkCount = staminaAnalyticsData?.overthinkCount || 0;
  const projectedScore = staminaAnalyticsData?.projectedRawScore || 0;
  const isReal = staminaAnalyticsData?.isRealTelemetry;
  const questionsCount = staminaAnalyticsData?.totalQuestionsAnalyzed || 0;

  return (
    <div className="bg-white border border-slate-200/80 rounded-2xl p-3.5 sm:p-4 text-slate-900 shadow-2xs space-y-2.5 text-left">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <Gauge className="w-4 h-4 text-[#796AEF] shrink-0" />
          <h3 className="text-sm font-black text-slate-900 tracking-tight truncate">
            Cognitive Agility
          </h3>
        </div>

        {isReal ? (
          <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200/80 shrink-0">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            {questionsCount} Qs
          </span>
        ) : (
          <span className="text-[10px] font-mono font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md shrink-0">
            &lt;45s Pace
          </span>
        )}
      </div>

      <div className="grid grid-cols-4 gap-1.5 sm:gap-2">
        <div className="bg-indigo-50/60 rounded-xl py-2 px-1 text-center">
          <span className="text-sm sm:text-base font-black text-[#796AEF] font-mono block">
            {agilityScore}
          </span>
          <span className="text-[9.5px] text-indigo-700 font-bold uppercase block truncate">
            Agility
          </span>
        </div>

        <div className="bg-emerald-50/60 rounded-xl py-2 px-1 text-center">
          <span className="text-sm sm:text-base font-black text-emerald-700 font-mono block">
            {flowCount}
          </span>
          <span className="text-[9.5px] text-emerald-700 font-bold uppercase block truncate">
            Flow
          </span>
        </div>

        <div className="bg-sky-50/60 rounded-xl py-2 px-1 text-center">
          <span className="text-sm sm:text-base font-black text-sky-700 font-mono block">
            {overthinkCount}
          </span>
          <span className="text-[9.5px] text-sky-700 font-bold uppercase block truncate">
            Lag
          </span>
        </div>

        <div className="bg-slate-50/80 rounded-xl py-2 px-1 text-center">
          <span className="text-sm sm:text-base font-black text-slate-900 font-mono block">
            {projectedScore}%
          </span>
          <span className="text-[9.5px] text-slate-500 font-bold uppercase block truncate">
            Score
          </span>
        </div>
      </div>
    </div>
  );
};
