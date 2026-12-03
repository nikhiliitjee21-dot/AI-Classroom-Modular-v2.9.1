import React, { useState } from "react";
import { CheckCircle2, Target } from "lucide-react";

interface StrengthsAndGrowthTilesProps {
  dashboardStats: any;
}

export const StrengthsAndGrowthTiles: React.FC<StrengthsAndGrowthTilesProps> = ({
  dashboardStats,
}) => {
  const [activeTab, setActiveTab] = useState<"strengths" | "focus">("strengths");
  const strengths = dashboardStats?.strengths || [];
  const growths = dashboardStats?.growths || [];

  const items = activeTab === "strengths" ? strengths : growths;
  const isStrength = activeTab === "strengths";

  return (
    <div className="md:col-span-2 bg-white ring-1 ring-slate-200/70 rounded-2xl p-3.5 sm:p-4 space-y-2.5 text-left">
      {/* Segmented Mobile-First Toggle */}
      <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-xl">
        <button
          type="button"
          onClick={() => setActiveTab("strengths")}
          className={`min-h-[36px] px-2.5 py-1 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
            isStrength
              ? "bg-white text-emerald-700 shadow-2xs"
              : "text-slate-600 hover:text-slate-900"
          }`}
        >
          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
          <span>Strengths ({strengths.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("focus")}
          className={`min-h-[36px] px-2.5 py-1 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
            !isStrength
              ? "bg-white text-amber-700 shadow-2xs"
              : "text-slate-600 hover:text-slate-900"
          }`}
        >
          <Target className="w-3.5 h-3.5 shrink-0" />
          <span>Focus ({growths.length})</span>
        </button>
      </div>

      {/* Compact Concept Chips */}
      {items.length === 0 ? (
        <div className="py-4 text-center text-xs text-slate-400 font-medium">
          {isStrength ? "No strengths logged yet" : "No focus areas detected"}
        </div>
      ) : (
        <div className="flex sm:grid sm:grid-cols-2 gap-1.5 overflow-x-auto snap-x pb-1 sm:pb-0 scrollbar-none">
          {items.slice(0, 4).map((item: any, idx: number) => (
            <div
              key={idx}
              className={`min-w-[195px] sm:min-w-0 shrink-0 snap-start px-2.5 py-2 rounded-xl flex items-center justify-between gap-2 ${
                isStrength ? "bg-emerald-50/50" : "bg-amber-50/50"
              }`}
            >
              <div className="flex items-center gap-2 min-w-0">
                <span
                  className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                    isStrength ? "bg-emerald-500" : "bg-amber-500"
                  }`}
                />
                <span className="text-xs font-bold text-slate-800 truncate">
                  {item.concept}
                </span>
              </div>
              <span
                className={`text-[10px] font-semibold shrink-0 ${
                  isStrength ? "text-emerald-700" : "text-amber-700"
                }`}
              >
                {item.category}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
