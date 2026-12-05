/**
 * LabCanvasTopHUD.tsx
 * Consolidated, uncluttered Top HUD for the STEM Lab Simulation Stage.
 * Supports adaptive Light Studio and Dark Lab canvas themes.
 */
import React from "react";
import { Play, Pause, RotateCcw, PlusCircle } from "lucide-react";
import { LabExperiment, AISimulationSpec } from "./labTypes";
import { LabViewOptionsDropdown } from "./LabViewOptionsDropdown";
import { CanvasThemeMode } from "./canvasThemeAdapter";

interface LabCanvasTopHUDProps {
  activeExp: LabExperiment;
  activeAISim: AISimulationSpec | null;
  isAISimMode?: boolean;
  generatingTopic?: string;
  isLive: boolean;
  onToggleLive: () => void;
  onStepForward: () => void;
  onReset: () => void;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
  onOpenCinema?: () => void;
  isZenMode?: boolean;
  onToggleZenMode?: () => void;
  onLogReading: () => void;
  logCount?: number;
  canvasTheme?: CanvasThemeMode;
  onToggleCanvasTheme?: () => void;
}

export const LabCanvasTopHUD: React.FC<LabCanvasTopHUDProps> = ({
  activeExp,
  activeAISim,
  isAISimMode = false,
  generatingTopic = "",
  isLive,
  onToggleLive,
  onStepForward,
  onReset,
  isFullscreen,
  onToggleFullscreen,
  onOpenCinema,
  isZenMode = false,
  onToggleZenMode,
  onLogReading,
  logCount = 0,
  canvasTheme = "light",
  onToggleCanvasTheme,
}) => {
  const isLight = canvasTheme === "light";
  const currentTitle = isAISimMode
    ? activeAISim?.title || (generatingTopic ? `Generating: ${generatingTopic}` : "AI Sim Studio")
    : activeExp.title;
  const showTitle = isFullscreen || isZenMode || (isAISimMode && Boolean(generatingTopic));

  return (
    <div
      className={`backdrop-blur-md px-3 sm:px-4 py-2 border-b flex items-center justify-between gap-2 z-30 select-none ${
        isLight
          ? "bg-white/95 border-slate-200/80"
          : "bg-[#0F172A]/95 border-slate-800/90"
      }`}
    >
      {/* Left: Experiment Icon & Live Status Indicator (Title shown only in Fullscreen/Zen/Generating) */}
      <div className="flex items-center gap-2 min-w-0 flex-1">
        <span className="text-base shrink-0" title={currentTitle}>
          {isAISimMode ? "✨" : activeExp.icon}
        </span>
        <span
          className={`w-2 h-2 rounded-full shrink-0 ${
            isLive ? "bg-emerald-500 animate-pulse" : "bg-amber-400"
          }`}
          title={isLive ? "Simulation Running" : "Simulation Paused"}
        />
        {showTitle && (
          <span
            className={`text-xs font-bold tracking-wide truncate ${
              isLight ? "text-slate-900" : "text-white"
            }`}
            title={currentTitle}
          >
            {currentTitle}
          </span>
        )}
      </div>

      {/* Right: Ultra-Clean Minimal Control Strip */}
      <div className="flex items-center gap-1.5 shrink-0">
        {/* 1. Compact Playback Pill (Play/Pause + Reset) */}
        <div
          className={`inline-flex items-center border rounded-xl p-0.5 shadow-2xs ${
            isLight
              ? "bg-slate-100/90 border-slate-200/80"
              : "bg-slate-900/90 border-slate-800"
          }`}
        >
          <button
            type="button"
            onClick={onToggleLive}
            className={`px-2 py-1 rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer transition-all active:scale-95 ${
              isLive
                ? isLight
                  ? "bg-emerald-100 text-emerald-700 border border-emerald-200"
                  : "bg-emerald-500/20 text-emerald-400 border border-emerald-500/40"
                : isLight
                ? "bg-amber-100 text-amber-700 border border-amber-200"
                : "bg-amber-500/20 text-amber-400 border border-amber-500/40"
            }`}
            title={isLive ? "Pause Simulation" : "Start Simulation"}
          >
            {isLive ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
            <span className="hidden sm:inline">{isLive ? "Live" : "Pause"}</span>
          </button>

          <button
            type="button"
            onClick={onReset}
            className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
              isLight
                ? "text-slate-500 hover:text-slate-900 hover:bg-white"
                : "text-slate-400 hover:text-white hover:bg-slate-800"
            }`}
            title="Reset Simulation"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* 2. Log Reading Action */}
        <button
          type="button"
          onClick={onLogReading}
          className="px-2.5 py-1.5 rounded-xl bg-[#796AEF] hover:bg-indigo-600 text-white text-xs font-bold flex items-center gap-1 shadow-2xs transition-all active:scale-95 cursor-pointer"
          title="Log Current Reading"
        >
          <PlusCircle className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Log</span>
          {logCount > 0 && (
            <span className="min-w-[16px] h-4 px-1 rounded-full bg-white/25 text-[9px] flex items-center justify-center font-bold">
              {logCount}
            </span>
          )}
        </button>

        {/* 3. Unified Options & View Menu (Step, Theme, Zen, Cinema, Fullscreen) */}
        <LabViewOptionsDropdown
          isFullscreen={isFullscreen}
          onToggleFullscreen={onToggleFullscreen}
          onOpenCinema={onOpenCinema}
          isZenMode={isZenMode}
          onToggleZenMode={onToggleZenMode}
          canvasTheme={canvasTheme}
          onToggleCanvasTheme={onToggleCanvasTheme}
          onStep={onStepForward}
        />
      </div>
    </div>
  );
};

export default LabCanvasTopHUD;
