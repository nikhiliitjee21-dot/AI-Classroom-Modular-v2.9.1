/**
 * EbbinghausCurveVisualizer.tsx
 * Ultra-clean Interactive SVG comparison between rapid forgetting decay vs reinforced spaced repetition.
 */
import React from "react";
import { TrendingUp, Sparkles } from "lucide-react";
import { RetentionEngineData } from "./retentionTypes";

interface EbbinghausCurveVisualizerProps {
  isEnglish: boolean;
  retentionEngineData: RetentionEngineData;
}

export const EbbinghausCurveVisualizer: React.FC<EbbinghausCurveVisualizerProps> = ({
  retentionEngineData,
}) => {
  const avgRetention = retentionEngineData?.avgRetention || 0;
  const criticalCount = retentionEngineData?.criticalCount || 0;

  return (
    <div className="bg-white border border-slate-200/80 rounded-2xl p-3.5 sm:p-4 shadow-2xs space-y-2.5 text-left">
      {/* Compact Header */}
      <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-100">
        <div className="flex items-center gap-2 min-w-0">
          <TrendingUp className="w-4 h-4 text-[#796AEF] shrink-0" />
          <h4 className="text-sm font-black text-slate-900 tracking-tight truncate">
            Forgetting Curve
          </h4>
        </div>

        <span className="text-[10px] font-mono font-bold text-[#796AEF] bg-[#796AEF]/10 border border-[#796AEF]/20 px-2 py-0.5 rounded-full shrink-0">
          5-Stage Reset
        </span>
      </div>

      {/* Interactive SVG Visualizer */}
      <div className="bg-slate-50/80 border border-slate-200/70 rounded-xl p-3 text-slate-900 relative overflow-hidden">
        {/* Legend Chips */}
        <div className="flex items-center gap-3 mb-2 text-[10.5px] font-mono">
          <span className="text-rose-600 font-bold flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-rose-500 shrink-0" />
            <span>Decay</span>
          </span>
          <span className="text-emerald-700 font-bold flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
            <span>Spaced Reset</span>
          </span>
        </div>

        {/* Responsive SVG Chart */}
        <div className="w-full h-32 sm:h-40 relative">
          <svg
            className="w-full h-full overflow-visible select-none"
            viewBox="0 0 500 150"
            preserveAspectRatio="none"
          >
            <defs>
              <linearGradient id="ebbinghausGreenGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#10B981" stopOpacity="0.2" />
                <stop offset="100%" stopColor="#10B981" stopOpacity="0.0" />
              </linearGradient>
              <linearGradient id="ebbinghausRoseGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#F43F5E" stopOpacity="0.12" />
                <stop offset="100%" stopColor="#F43F5E" stopOpacity="0.0" />
              </linearGradient>
            </defs>

            {/* Horizontal Grid Lines */}
            {[20, 52, 85, 118].map((y, idx) => {
              const label = [100, 75, 50, 25][idx];
              return (
                <g key={y}>
                  <line
                    x1="38"
                    y1={y}
                    x2="480"
                    y2={y}
                    stroke="#E2E8F0"
                    strokeDasharray="2 2"
                    strokeWidth="1"
                  />
                  <text
                    x="30"
                    y={y + 3}
                    textAnchor="end"
                    fill="#94A3B8"
                    fontSize="9.5"
                    fontFamily="monospace"
                    fontWeight="bold"
                  >
                    {label}%
                  </text>
                </g>
              );
            })}

            {/* X Axis Labels */}
            {[
              { x: 40, label: "Day 0" },
              { x: 115, label: "Day 1" },
              { x: 195, label: "Day 3" },
              { x: 275, label: "Day 7" },
              { x: 365, label: "Day 14" },
              { x: 460, label: "Day 30" },
            ].map((d) => (
              <text
                key={d.label}
                x={d.x}
                y="142"
                textAnchor="middle"
                fill="#94A3B8"
                fontSize="9"
                fontFamily="monospace"
                fontWeight="bold"
              >
                {d.label}
              </text>
            ))}

            {/* Curve 1: Rapid Decay without review (Rose Dashed) */}
            <path
              d="M 40 20 Q 120 90 270 115 T 480 126"
              fill="none"
              stroke="#F43F5E"
              strokeWidth="2.5"
              strokeDasharray="3 3"
            />
            {/* Shaded Area under Decay Curve */}
            <path
              d="M 40 20 Q 120 90 270 115 T 480 126 L 480 130 L 40 130 Z"
              fill="url(#ebbinghausRoseGrad)"
            />

            {/* Curve 2: Reinforced Spaced Repetition (Emerald Solid with Peaks) */}
            <path
              d="M 40 20 Q 80 48 115 62 L 115 20 Q 155 42 195 52 L 195 20 Q 235 34 275 40 L 275 20 Q 320 28 365 32 L 365 20 Q 420 24 475 26"
              fill="none"
              stroke="#10B981"
              strokeWidth="2.5"
              strokeLinecap="round"
            />

            {/* Key Review Peak Circles & Labels */}
            {[
              { x: 115, y: 20, label: "1st Review" },
              { x: 195, y: 20, label: "2nd" },
              { x: 275, y: 20, label: "3rd" },
              { x: 365, y: 20, label: "4th (Mastered)" },
            ].map((pt) => (
              <g key={pt.x}>
                <circle cx={pt.x} cy={pt.y} r="6" fill="#10B981" fillOpacity="0.25" />
                <circle cx={pt.x} cy={pt.y} r="3.5" fill="#10B981" stroke="#FFFFFF" strokeWidth="1.5" />
                <text
                  x={pt.x}
                  y={pt.y - 7}
                  textAnchor="middle"
                  fill="#796AEF"
                  fontSize="8.5"
                  fontWeight="bold"
                  fontFamily="monospace"
                >
                  {pt.label}
                </text>
              </g>
            ))}
          </svg>
        </div>

        {/* Compact Summary Row */}
        <div className="mt-2 text-[11px] font-mono flex items-center justify-between gap-2 border-t border-slate-200/70 pt-2">
          <div className="flex items-center gap-1.5 text-slate-600">
            <Sparkles className="w-3.5 h-3.5 text-[#796AEF]" />
            <span>Avg:</span>
            <strong className="text-slate-900 font-bold">{avgRetention}%</strong>
          </div>

          <span className="text-[10.5px] font-bold text-rose-600 bg-rose-50 px-2 py-0.5 rounded-md border border-rose-200/70">
            {criticalCount} Due Today
          </span>
        </div>
      </div>
    </div>
  );
};
