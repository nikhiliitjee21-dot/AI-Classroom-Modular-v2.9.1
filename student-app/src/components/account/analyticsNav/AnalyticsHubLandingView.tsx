/**
 * AnalyticsHubLandingView.tsx
 * Level 1: Dedicated Cognitive Analytics Hub Menu Screen.
 * Renders ONLY the 7 structured cards (matching user screenshot) with zero underneath content.
 * Tapping any card opens its fresh dedicated sub-page.
 */
import React from "react";
import { ANALYTICS_SUITE_TABS } from "../accountTypes";

interface AnalyticsHubLandingViewProps {
  onSelectModule: (tabId: string) => void;
  onBackToHub?: () => void;
  isEnglish: boolean;
}

export const AnalyticsHubLandingView: React.FC<AnalyticsHubLandingViewProps> = ({
  onSelectModule,
  onBackToHub: _onBackToHub,
  isEnglish,
}) => {
  return (
    <div className="space-y-3 animate-fade-in text-left max-w-lg mx-auto pb-10 select-none">
      {/* Minimalist Section Header */}
      <div className="flex items-center justify-between px-1 pt-1">
        <div className="flex items-center gap-2 min-w-0">
          <span className="w-2 h-2 rounded-full bg-[#796AEF] shrink-0" />
          <h3 className="text-xs sm:text-sm font-black uppercase tracking-wider text-slate-800 truncate">
            {isEnglish ? "Analytics" : "डायग्नोस्टिक्स"}
          </h3>
        </div>
      </div>

      {/* 2. Structured 7 Cards Grid (Clean 2-Column Layout matching Screenshot) */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-3 sm:p-4 shadow-xs space-y-3">
        <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
          {ANALYTICS_SUITE_TABS.map((tab, idx) => {
            const Icon = tab.icon;
            const isSeventh = idx === 6;

            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onSelectModule(tab.id)}
                className={`min-h-[76px] sm:min-h-[84px] p-3 rounded-2xl border text-left transition-all duration-200 flex flex-col justify-between cursor-pointer select-none group bg-white hover:bg-[#796AEF]/[0.02] hover:border-[#796AEF]/50 border-slate-200/90 active:scale-[0.98] shadow-2xs hover:shadow-xs ${
                  isSeventh ? "col-span-2" : ""
                }`}
              >
                {/* Top Row: Number Badge and Icon */}
                <div className="flex items-center justify-between w-full">
                  <span className="w-6 h-6 rounded-lg bg-[#796AEF]/10 border border-[#796AEF]/20 text-[#796AEF] group-hover:bg-[#796AEF] group-hover:border-[#796AEF] group-hover:text-white flex items-center justify-center text-xs font-mono font-bold transition-all shrink-0 shadow-2xs">
                    {tab.num}
                  </span>
                  <div className="w-7 h-7 rounded-xl bg-[#796AEF]/10 border border-[#796AEF]/15 flex items-center justify-center group-hover:scale-105 group-hover:bg-[#796AEF]/15 transition-all shrink-0">
                    <Icon className="w-3.5 h-3.5 text-[#796AEF]" />
                  </div>
                </div>

                {/* Bottom Row: Title and Subtitle */}
                <div className="mt-2.5 leading-tight">
                  <span className="text-xs sm:text-sm font-bold text-slate-900 block truncate group-hover:text-[#796AEF] transition-colors">
                    {tab.label}
                  </span>
                  <span className="text-[10px] sm:text-[11px] text-slate-500 font-medium block truncate mt-0.5">
                    {isEnglish ? tab.subtitleEn || tab.subtitle : tab.subtitle}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
