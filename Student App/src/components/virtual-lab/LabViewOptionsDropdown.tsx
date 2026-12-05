/**
 * LabViewOptionsDropdown.tsx
 * Consolidated view mode menu (Zen Mode, 75% Cinema, Fullscreen) for STEM Lab.
 * Replaces 3 cluttered top buttons with a sleek glassmorphic popover.
 *
 * Strict < 80 LOC, 100% modular.
 */
import React, { useState, useRef, useEffect } from "react";
import {
  Sparkles,
  Tv,
  Maximize2,
  Minimize2,
  SlidersHorizontal,
  Sun,
  Moon,
  StepForward,
} from "lucide-react";

interface LabViewOptionsDropdownProps {
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
  onOpenCinema?: () => void;
  isZenMode?: boolean;
  onToggleZenMode?: () => void;
  canvasTheme?: "light" | "dark";
  onToggleCanvasTheme?: () => void;
  onStep?: () => void;
}

export const LabViewOptionsDropdown: React.FC<LabViewOptionsDropdownProps> = ({
  isFullscreen,
  onToggleFullscreen,
  onOpenCinema,
  isZenMode = false,
  onToggleZenMode,
  canvasTheme = "dark",
  onToggleCanvasTheme,
  onStep,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const isLight = canvasTheme === "light";

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen]);

  const itemClass = isLight
    ? "w-full px-2.5 py-1.5 rounded-lg text-left text-xs font-semibold text-slate-700 hover:bg-slate-100 hover:text-slate-900 transition-colors flex items-center gap-2 cursor-pointer"
    : "w-full px-2.5 py-1.5 rounded-lg text-left text-xs font-semibold text-slate-200 hover:bg-indigo-600/30 hover:text-white transition-colors flex items-center gap-2 cursor-pointer";

  const dividerClass = isLight
    ? "border-t border-slate-200/80 pt-1.5 mt-0.5"
    : "border-t border-slate-800/80 pt-1.5 mt-0.5";

  return (
    <div className="relative inline-block" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className={`p-1.5 rounded-lg transition-all cursor-pointer border active:scale-95 flex items-center justify-center ${
          isLight
            ? "bg-slate-100/90 hover:bg-slate-200/90 text-slate-700 border-slate-200/80"
            : "bg-slate-800/90 hover:bg-slate-700 text-slate-300 hover:text-white border-slate-700/60"
        }`}
        title="Lab Options & View Modes"
        aria-label="Lab Options & View Modes"
      >
        <SlidersHorizontal className="w-3.5 h-3.5" />
      </button>

      {isOpen && (
        <div
          className={`absolute right-0 top-full mt-1.5 w-48 rounded-xl backdrop-blur-md border p-1.5 z-50 flex flex-col gap-0.5 animate-in fade-in zoom-in-95 duration-150 ${
            isLight
              ? "bg-white/95 border-slate-200/90 shadow-xl"
              : "bg-slate-900/95 border-slate-700/80 shadow-2xl"
          }`}
        >
          {onStep && (
            <button
              type="button"
              onClick={() => {
                onStep();
                setIsOpen(false);
              }}
              className={itemClass}
            >
              <StepForward className={`w-3.5 h-3.5 ${isLight ? "text-slate-600" : "text-slate-300"}`} />
              <span>Step Forward</span>
            </button>
          )}

          {onToggleCanvasTheme && (
            <button
              type="button"
              onClick={() => {
                onToggleCanvasTheme();
                setIsOpen(false);
              }}
              className={itemClass}
            >
              {isLight ? (
                <>
                  <Moon className="w-3.5 h-3.5 text-indigo-500" />
                  <span>Dark Space Canvas</span>
                </>
              ) : (
                <>
                  <Sun className="w-3.5 h-3.5 text-amber-400" />
                  <span>Light Studio Canvas</span>
                </>
              )}
            </button>
          )}

          {onToggleZenMode && (
            <button
              type="button"
              onClick={() => {
                onToggleZenMode();
                setIsOpen(false);
              }}
              className={`${itemClass} ${onStep || onToggleCanvasTheme ? dividerClass : ""}`}
            >
              <Sparkles className="w-3.5 h-3.5 text-[#796AEF]" />
              <span>{isZenMode ? "Exit Zen Mode" : "Zen Focus Mode"}</span>
            </button>
          )}

          {onOpenCinema && (
            <button
              type="button"
              onClick={() => {
                onOpenCinema();
                setIsOpen(false);
              }}
              className={itemClass}
            >
              <Tv className={`w-3.5 h-3.5 ${isLight ? "text-cyan-600" : "text-cyan-400"}`} />
              <span>75% Cinema Lab</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              onToggleFullscreen();
              setIsOpen(false);
            }}
            className={`${itemClass} ${dividerClass}`}
          >
            {isFullscreen ? (
              <>
                <Minimize2 className="w-3.5 h-3.5 text-amber-500" />
                <span>Exit Fullscreen</span>
              </>
            ) : (
              <>
                <Maximize2 className="w-3.5 h-3.5 text-emerald-500" />
                <span>Fullscreen</span>
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
};
