/**
 * LabCanvasBottomGauges.tsx
 * Adaptive Light Studio / Dark Lab Telemetry Cockpit & Controls Dock for STEM Lab.
 */
import React from "react";
import { Sliders, ZoomIn, ZoomOut, Hand, Activity } from "lucide-react";
import { CanvasThemeMode } from "./canvasThemeAdapter";

export interface LiveGaugeItem {
  label: string;
  value: string;
  color: "cyan" | "amber" | "emerald";
}

interface LabCanvasBottomGaugesProps {
  liveGauges: LiveGaugeItem[];
  zoomLevel: number;
  onZoomIn?: () => void;
  onZoomOut?: () => void;
  onResetZoom?: () => void;
  isPanning?: boolean;
  onTogglePan?: () => void;
  onScrollToSliders: () => void;
  canvasTheme?: CanvasThemeMode;
}

export const LabCanvasBottomGauges: React.FC<LabCanvasBottomGaugesProps> = ({
  liveGauges,
  zoomLevel,
  onZoomIn,
  onZoomOut,
  onResetZoom,
  isPanning = false,
  onTogglePan,
  onScrollToSliders,
  canvasTheme = "light",
}) => {
  const isLight = canvasTheme === "light";

  return (
    <div
      className={`backdrop-blur-md px-3 py-1.5 border-t flex items-center justify-between gap-2 z-20 text-xs select-none ${
        isLight
          ? "bg-white/95 border-slate-200/80"
          : "bg-[#0B0F19]/95 border-slate-800/90"
      }`}
    >
      {/* Left: Cockpit Telemetry Readouts */}
      <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none py-0.5 min-w-0">
        <span className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-wider shrink-0 flex items-center gap-1">
          <Activity className="w-3 h-3 text-[#796AEF]" />
          <span className="hidden xs:inline">LIVE:</span>
        </span>

        {liveGauges.length > 0 ? (
          liveGauges.map((g, idx) => (
            <div
              key={`${g.label}-${idx}`}
              className={`px-2 py-0.5 rounded-lg border text-[11px] font-mono font-bold shrink-0 transition-all ${
                isLight
                  ? g.color === "cyan"
                    ? "bg-blue-50 border-blue-200 text-blue-700"
                    : g.color === "amber"
                    ? "bg-amber-50 border-amber-200 text-amber-800"
                    : "bg-emerald-50 border-emerald-200 text-emerald-700"
                  : g.color === "cyan"
                  ? "bg-cyan-950/70 border-cyan-500/40 text-cyan-300"
                  : g.color === "amber"
                  ? "bg-amber-950/70 border-amber-500/40 text-amber-300"
                  : "bg-emerald-950/70 border-emerald-500/40 text-emerald-300"
              }`}
            >
              <span className={`${isLight ? "text-slate-500" : "text-slate-400"} mr-1`}>
                {g.label}:
              </span>
              <span>{g.value}</span>
            </div>
          ))
        ) : (
          <span className="text-[11px] font-mono text-slate-400 italic">Ready</span>
        )}
      </div>

      {/* Right: Compact Zoom Pill & Sliders Shortcut */}
      <div className="flex items-center gap-1.5 shrink-0">
        <div
          className={`inline-flex items-center border px-1 py-0.5 rounded-xl text-[10px] font-mono shadow-2xs ${
            isLight
              ? "bg-slate-100 border-slate-200/80 text-slate-600"
              : "bg-slate-900 border-slate-800 text-slate-400"
          }`}
        >
          {onZoomOut && (
            <button
              type="button"
              onClick={onZoomOut}
              className={`p-1 rounded transition-colors cursor-pointer ${
                isLight ? "hover:text-slate-900 hover:bg-white" : "hover:text-white hover:bg-slate-800"
              }`}
              title="Zoom Out"
            >
              <ZoomOut className="w-3 h-3" />
            </button>
          )}

          <button
            type="button"
            onClick={onResetZoom}
            className={`px-1.5 transition-colors cursor-pointer font-bold ${
              isLight ? "hover:text-slate-900" : "hover:text-white"
            }`}
            title="Reset Zoom to 100%"
          >
            <span>{zoomLevel}%</span>
          </button>

          {onZoomIn && (
            <button
              type="button"
              onClick={onZoomIn}
              className={`p-1 rounded transition-colors cursor-pointer ${
                isLight ? "hover:text-slate-900 hover:bg-white" : "hover:text-white hover:bg-slate-800"
              }`}
              title="Zoom In"
            >
              <ZoomIn className="w-3 h-3" />
            </button>
          )}

          {onTogglePan && (
            <button
              type="button"
              onClick={onTogglePan}
              className={`p-1 rounded transition-colors cursor-pointer ml-0.5 ${
                isPanning
                  ? isLight
                    ? "text-[#796AEF] bg-indigo-100"
                    : "text-cyan-400 bg-cyan-950/80"
                  : isLight
                  ? "hover:text-slate-900 hover:bg-white"
                  : "hover:text-white hover:bg-slate-800"
              }`}
              title="Toggle Pan Tool"
            >
              <Hand className="w-3 h-3" />
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={onScrollToSliders}
          className="px-2.5 py-1 rounded-xl bg-[#796AEF] hover:bg-indigo-600 text-white text-[11px] font-bold flex items-center gap-1 shadow-2xs cursor-pointer active:scale-95 transition-all"
          title="Scroll down to experiment sliders"
        >
          <Sliders className="w-3 h-3" />
          <span className="hidden xs:inline">Sliders</span>
          <span>↓</span>
        </button>
      </div>
    </div>
  );
};

export default LabCanvasBottomGauges;
