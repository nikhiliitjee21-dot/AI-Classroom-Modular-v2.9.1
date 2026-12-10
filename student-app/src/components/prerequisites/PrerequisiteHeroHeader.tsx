/**
 * PrerequisiteHeroHeader.tsx
 * Compact, mobile-first hero card for Foundation Health and gap counts.
 */
import React from "react";
import { GitFork } from "lucide-react";

interface PrerequisiteHeroHeaderProps {
  isEng: boolean;
  totalBrokenLinks: number;
  totalShakyBridges: number;
  totalSolidRoots: number;
  isRealTelemetry?: boolean;
  totalQuestionsTested?: number;
}

export const PrerequisiteHeroHeader: React.FC<PrerequisiteHeroHeaderProps> = ({
  isEng,
  totalBrokenLinks,
  totalShakyBridges,
  totalSolidRoots,
  isRealTelemetry,
  totalQuestionsTested,
}) => {
  const totalNodes = totalBrokenLinks + totalShakyBridges + totalSolidRoots;
  const healthPercent = totalNodes > 0 ? Math.round((totalSolidRoots / totalNodes) * 100) : 100;

  return (
    <div className="bg-white border border-slate-200/80 rounded-2xl p-4 sm:p-5 text-slate-900 shadow-2xs space-y-3 text-left">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <GitFork className="w-4 h-4 text-[#796AEF] shrink-0" />
          <h3 className="text-sm sm:text-base font-black text-slate-900 tracking-tight truncate">
            {isEng ? "Foundation Health" : "फाउंडेशन स्वास्थ्य"}
          </h3>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {isRealTelemetry ? (
            <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200/80">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              {totalQuestionsTested || 0} Qs
            </span>
          ) : (
            <span className="text-[10px] font-mono font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
              {isEng ? "Blueprint" : "ब्लूप्रिंट"}
            </span>
          )}
          <span className="text-lg font-black text-[#796AEF] font-mono">
            {healthPercent}%
          </span>
        </div>
      </div>

      <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-500 ${
            healthPercent >= 75 ? "bg-emerald-500" : healthPercent >= 50 ? "bg-amber-500" : "bg-rose-500"
          }`}
          style={{ width: `${healthPercent}%` }}
        />
      </div>

      <div className="grid grid-cols-3 gap-2">
        <div className="bg-rose-50/50 border border-rose-200/60 rounded-xl px-2.5 py-2 text-center">
          <div className="text-lg font-black text-rose-700 font-mono leading-tight">
            {totalBrokenLinks}
          </div>
          <span className="text-[10px] font-bold text-rose-600 uppercase tracking-wider">
            {isEng ? "Broken" : "टूटे"}
          </span>
        </div>

        <div className="bg-amber-50/50 border border-amber-200/60 rounded-xl px-2.5 py-2 text-center">
          <div className="text-lg font-black text-amber-800 font-mono leading-tight">
            {totalShakyBridges}
          </div>
          <span className="text-[10px] font-bold text-amber-700 uppercase tracking-wider">
            {isEng ? "Shaky" : "कमजोर"}
          </span>
        </div>

        <div className="bg-emerald-50/50 border border-emerald-200/60 rounded-xl px-2.5 py-2 text-center">
          <div className="text-lg font-black text-emerald-800 font-mono leading-tight">
            {totalSolidRoots}
          </div>
          <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider">
            {isEng ? "Solid" : "मजबूत"}
          </span>
        </div>
      </div>
    </div>
  );
};
