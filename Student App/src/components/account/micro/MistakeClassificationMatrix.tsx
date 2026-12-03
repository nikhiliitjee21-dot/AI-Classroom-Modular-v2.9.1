/**
 * MistakeClassificationMatrix.tsx
 * Ultra-clean 4-Way Mistake Classification Matrix (Conceptual, Calculation, Formula, Speed).
 * Mobile-first touch cards with instant filtering, zero text bloat, and vibrant progress indicators.
 */
import React from "react";
import { Crosshair, X } from "lucide-react";
import { MistakeArchetype, MicroDiagnosticsData } from "./microTypes";

interface MistakeClassificationMatrixProps {
  microDiagnosticsData: MicroDiagnosticsData;
  microMistakeFilter: "all" | MistakeArchetype;
  setMicroMistakeFilter: (filter: "all" | MistakeArchetype) => void;
}

const ARCHETYPES: {
  id: MistakeArchetype;
  label: string;
  icon: string;
  remedy: string;
  activeBorder: string;
  barColor: string;
  badgeBg: string;
  badgeText: string;
}[] = [
  {
    id: "conceptual",
    label: "Conceptual Gap",
    icon: "🎯",
    remedy: "Visual Derivations",
    activeBorder: "border-rose-500 ring-2 ring-rose-400/40 bg-rose-50/50",
    barColor: "bg-rose-500",
    badgeBg: "bg-rose-50 border-rose-200",
    badgeText: "text-rose-700",
  },
  {
    id: "calculation",
    label: "Calculation Slip",
    icon: "🧮",
    remedy: "Step-by-Step Check",
    activeBorder: "border-amber-500 ring-2 ring-amber-400/40 bg-amber-50/50",
    barColor: "bg-amber-500",
    badgeBg: "bg-amber-50 border-amber-200",
    badgeText: "text-amber-700",
  },
  {
    id: "formula",
    label: "Formula Recall",
    icon: "⚡",
    remedy: "KaTeX Flashcards",
    activeBorder: "border-[#796AEF] ring-2 ring-[#796AEF]/40 bg-[#796AEF]/10",
    barColor: "bg-[#796AEF]",
    badgeBg: "bg-[#796AEF]/10 border-[#796AEF]/20",
    badgeText: "text-[#796AEF]",
  },
  {
    id: "speed",
    label: "Speed Trap",
    icon: "⏱️",
    remedy: "45s Pacing Sprints",
    activeBorder: "border-sky-500 ring-2 ring-sky-400/40 bg-sky-50/50",
    barColor: "bg-sky-500",
    badgeBg: "bg-sky-50 border-sky-200",
    badgeText: "text-sky-700",
  },
];

export const MistakeClassificationMatrix: React.FC<MistakeClassificationMatrixProps> = ({
  microDiagnosticsData,
  microMistakeFilter,
  setMicroMistakeFilter,
}) => {
  const toggleMistakeFilter = (archetype: MistakeArchetype) => {
    setMicroMistakeFilter(microMistakeFilter === archetype ? "all" : archetype);
  };

  return (
    <div className="bg-white border border-slate-200/80 rounded-2xl p-3.5 sm:p-5 shadow-xs space-y-3 text-left">
      {/* Header Bar */}
      <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <Crosshair className="w-4 h-4 text-[#796AEF] shrink-0" />
          <h4 className="text-sm font-black text-slate-900 tracking-tight">
            Mistake Matrix
          </h4>
        </div>

        {microMistakeFilter !== "all" && (
          <button
            type="button"
            onClick={() => setMicroMistakeFilter("all")}
            className="text-[11px] font-bold text-[#796AEF] bg-[#796AEF]/10 hover:bg-[#796AEF]/20 px-2.5 py-1 rounded-xl border border-[#796AEF]/25 transition-all flex items-center gap-1 cursor-pointer min-h-[30px]"
          >
            <X className="w-3 h-3" />
            <span>Reset</span>
          </button>
        )}
      </div>

      {/* Horizontal Snap Strip on Mobile, Grid on Desktop */}
      <div className="flex sm:grid sm:grid-cols-2 lg:grid-cols-4 gap-2 overflow-x-auto snap-x pb-1 sm:pb-0 scrollbar-none">
        {ARCHETYPES.map((arch) => {
          const data = microDiagnosticsData?.mistakeDistribution?.[arch.id];
          const isActive = microMistakeFilter === arch.id;

          return (
            <button
              key={arch.id}
              type="button"
              onClick={() => toggleMistakeFilter(arch.id)}
              className={`min-w-[160px] sm:min-w-0 shrink-0 snap-start p-3 rounded-xl border transition-all text-left flex flex-col justify-between gap-2 cursor-pointer active:scale-[0.98] ${
                isActive
                  ? arch.activeBorder
                  : "bg-slate-50/50 hover:bg-slate-50 border-slate-200/80"
              }`}
            >
              <div className="flex items-center justify-between gap-1.5 w-full">
                <div className="flex items-center gap-1.5 min-w-0">
                  <span className="text-sm shrink-0">{arch.icon}</span>
                  <span className="text-xs font-bold text-slate-900 truncate">
                    {arch.label}
                  </span>
                </div>
                <span
                  className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded-md border shrink-0 ${arch.badgeBg} ${arch.badgeText}`}
                >
                  {data?.percent || 0}%
                </span>
              </div>

              <div className="w-full bg-slate-200/70 h-1.5 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${arch.barColor}`}
                  style={{ width: `${Math.min(100, Math.max(5, data?.percent || 0))}%` }}
                />
              </div>

              <span className="text-[10px] text-slate-500 font-semibold truncate block w-full">
                {arch.remedy}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
