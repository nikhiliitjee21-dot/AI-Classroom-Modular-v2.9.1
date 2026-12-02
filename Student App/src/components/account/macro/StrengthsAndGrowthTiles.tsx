import React from "react";
import { CheckCircle2, Target } from "lucide-react";

interface StrengthsAndGrowthTilesProps {
  dashboardStats: any;
}

export const StrengthsAndGrowthTiles: React.FC<StrengthsAndGrowthTilesProps> = ({
  dashboardStats,
}) => {
  const strengths = dashboardStats?.strengths || [];
  const growths = dashboardStats?.growths || [];

  return (
    <>
      {/* TILE 4: Strengths */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-4 sm:p-5 shadow-2xs space-y-3 text-left">
        <div className="flex items-center justify-between pb-2.5 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <h4 className="text-sm font-black text-slate-900 tracking-tight">
              Strengths
            </h4>
          </div>
          <span className="text-[11px] font-mono font-bold bg-emerald-50 text-emerald-700 px-2.5 py-0.5 rounded-full">
            {strengths.length}
          </span>
        </div>

        {strengths.length === 0 ? (
          <div className="py-6 text-center text-xs text-slate-400 font-medium">
            No strengths logged yet
          </div>
        ) : (
          <div className="space-y-2">
            {strengths.slice(0, 4).map((str: any, idx: number) => (
              <div
                key={idx}
                className="bg-emerald-50/40 p-2.5 rounded-xl flex items-center justify-between gap-2"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                  <p className="text-xs font-bold text-slate-800 truncate">
                    {str.concept}
                  </p>
                </div>
                <span className="text-[10px] font-semibold text-emerald-700 shrink-0">
                  {str.category}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* TILE 5: Focus Areas */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-4 sm:p-5 shadow-2xs space-y-3 text-left">
        <div className="flex items-center justify-between pb-2.5 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <Target className="w-4 h-4 text-amber-600 shrink-0" />
            <h4 className="text-sm font-black text-slate-900 tracking-tight">
              Focus Areas
            </h4>
          </div>
          <span className="text-[11px] font-mono font-bold bg-amber-50 text-amber-800 px-2.5 py-0.5 rounded-full">
            {growths.length}
          </span>
        </div>

        {growths.length === 0 ? (
          <div className="py-6 text-center text-xs text-slate-400 font-medium">
            No focus areas detected
          </div>
        ) : (
          <div className="space-y-2">
            {growths.slice(0, 3).map((g: any, idx: number) => (
              <div
                key={idx}
                className="bg-amber-50/40 p-2.5 rounded-xl space-y-1"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="w-2 h-2 rounded-full bg-amber-500 shrink-0" />
                    <p className="text-xs font-bold text-slate-800 truncate">
                      {g.concept}
                    </p>
                  </div>
                  <span className="text-[10px] font-semibold text-amber-700 shrink-0">
                    {g.category}
                  </span>
                </div>
                {g.explanation && (
                  <p className="text-[11px] text-slate-600 font-medium leading-snug line-clamp-1 pl-4">
                    {g.explanation}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
};
