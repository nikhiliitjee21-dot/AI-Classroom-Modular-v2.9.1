/**
 * MicroDiagnosticsHero.tsx
 * Compact, single-row 4-metric hero card for Micro-Diagnostics.
 */
import React from "react";
import { Crosshair } from "lucide-react";
import { MicroDiagnosticsData } from "./microTypes";

interface MicroDiagnosticsHeroProps {
  subject: string;
  grade: string | number;
  microDiagnosticsData: MicroDiagnosticsData;
}

export const MicroDiagnosticsHero: React.FC<MicroDiagnosticsHeroProps> = ({
  subject,
  grade,
  microDiagnosticsData,
}) => {
  const totalTopics = microDiagnosticsData?.allSubtopics?.length || 0;
  const criticalCount = microDiagnosticsData?.criticalGapsCount || 0;
  const inProgressCount = microDiagnosticsData?.practicingCount || 0;
  const latency = microDiagnosticsData?.overallAvgLatency || 0;
  const formattedGrade = String(grade || "Class 10").toLowerCase().startsWith("class")
    ? String(grade || "Class 10")
    : `Class ${grade}`;

  return (
    <div className="bg-white border border-slate-200/80 rounded-2xl p-3.5 sm:p-4 text-slate-900 shadow-2xs space-y-2.5 text-left">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <Crosshair className="w-4 h-4 text-[#796AEF] shrink-0" />
          <h3 className="text-sm font-black text-slate-900 tracking-tight truncate">
            Micro-Diagnostics
          </h3>
        </div>
        <span className="text-[11px] font-mono font-bold text-slate-500 shrink-0">
          {subject || "All"} · {formattedGrade}
        </span>
      </div>

      <div className="grid grid-cols-4 gap-1.5 sm:gap-2">
        <div className="bg-slate-50/80 rounded-xl py-2 px-1 text-center">
          <span className="text-sm sm:text-base font-black text-slate-900 font-mono block">
            {totalTopics}
          </span>
          <span className="text-[9.5px] text-slate-500 font-bold uppercase block truncate">
            Topics
          </span>
        </div>

        <div className="bg-rose-50/60 rounded-xl py-2 px-1 text-center">
          <span className="text-sm sm:text-base font-black text-rose-600 font-mono block">
            {criticalCount}
          </span>
          <span className="text-[9.5px] text-rose-600 font-bold uppercase block truncate">
            Critical
          </span>
        </div>

        <div className="bg-amber-50/60 rounded-xl py-2 px-1 text-center">
          <span className="text-sm sm:text-base font-black text-amber-700 font-mono block">
            {inProgressCount}
          </span>
          <span className="text-[9.5px] text-amber-700 font-bold uppercase block truncate">
            Active
          </span>
        </div>

        <div className="bg-indigo-50/60 rounded-xl py-2 px-1 text-center">
          <span className="text-sm sm:text-base font-black text-[#796AEF] font-mono block">
            {latency > 0 ? `${latency}s` : "--"}
          </span>
          <span className="text-[9.5px] text-indigo-700 font-bold uppercase block truncate">
            Pace
          </span>
        </div>
      </div>
    </div>
  );
};
