/**
 * AgilityQueueFilterBar.tsx
 * Minimal Subject pills, Deck/Grid toggle, and Quadrant filter tabs.
 */
import React from "react";
import { Rows, LayoutGrid } from "lucide-react";
import { AgilityQuadrant, StaminaAnalyticsData } from "./agilityTypes";

export interface AgilityQueueFilterBarProps {
  isEnglish: boolean;
  staminaAnalyticsData: StaminaAnalyticsData;
  staminaViewMode: "carousel" | "list";
  setStaminaViewMode: (mode: "carousel" | "list") => void;
  staminaActiveSubject: string;
  setStaminaActiveSubject: (subject: string) => void;
  staminaQuadrantFilter: "all" | AgilityQuadrant;
  setStaminaQuadrantFilter: (filter: "all" | AgilityQuadrant) => void;
}

const SUBJECT_LIST = [
  { id: "all", label: "All" },
  { id: "Mathematics", label: "Math" },
  { id: "Physics", label: "Physics" },
  { id: "Chemistry", label: "Chem" },
  { id: "Biology", label: "Bio" },
];

export const AgilityQueueFilterBar: React.FC<AgilityQueueFilterBarProps> = ({
  isEnglish,
  staminaAnalyticsData,
  staminaViewMode,
  setStaminaViewMode,
  staminaActiveSubject,
  setStaminaActiveSubject,
  staminaQuadrantFilter,
  setStaminaQuadrantFilter,
}) => {
  const quadrantTabs = [
    { key: "all", label: isEnglish ? "All" : "सभी", count: staminaAnalyticsData.allTopics.length },
    { key: "flow", label: "Flow", count: staminaAnalyticsData.flowCount },
    { key: "overthink", label: "Lag", count: staminaAnalyticsData.overthinkCount },
    { key: "rushing", label: "Rushing", count: staminaAnalyticsData.rushingCount },
    { key: "roadblock", label: "Roadblock", count: staminaAnalyticsData.roadblockCount },
  ];

  return (
    <div className="space-y-2 text-left">
      {/* Subject Pills + Deck/Grid Toggle */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 scrollbar-none">
          {SUBJECT_LIST.map((subj) => (
            <button
              key={subj.id}
              type="button"
              onClick={() => setStaminaActiveSubject(subj.id)}
              className={`px-3 py-1 rounded-xl text-xs font-bold transition-all cursor-pointer shrink-0 border min-h-[32px] ${
                staminaActiveSubject.toLowerCase() === subj.id.toLowerCase()
                  ? "bg-[#796AEF] text-white border-[#796AEF] shadow-2xs"
                  : "bg-slate-50 text-slate-600 border-slate-200/70 hover:bg-slate-100"
              }`}
            >
              {subj.label}
            </button>
          ))}
        </div>

        <div className="flex items-center bg-slate-100 p-0.5 rounded-xl border border-slate-200/70 shrink-0">
          <button
            type="button"
            onClick={() => setStaminaViewMode("carousel")}
            className={`min-h-[32px] px-2 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1 ${
              staminaViewMode === "carousel"
                ? "bg-white text-[#796AEF] shadow-2xs"
                : "text-slate-500 hover:text-slate-800"
            }`}
            title="Horizontal Deck"
          >
            <Rows className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Deck</span>
          </button>
          <button
            type="button"
            onClick={() => setStaminaViewMode("list")}
            className={`min-h-[32px] px-2 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1 ${
              staminaViewMode === "list"
                ? "bg-white text-[#796AEF] shadow-2xs"
                : "text-slate-500 hover:text-slate-800"
            }`}
            title="Vertical Grid"
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Grid</span>
          </button>
        </div>
      </div>

      {/* Horizontal Quadrant Filter Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 scrollbar-none">
        {quadrantTabs.map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setStaminaQuadrantFilter(tab.key as any)}
            className={`px-2.5 py-1 rounded-xl text-xs font-bold transition-all cursor-pointer shrink-0 border flex items-center gap-1.5 min-h-[32px] ${
              staminaQuadrantFilter === tab.key
                ? "bg-[#796AEF] text-white border-[#796AEF] shadow-2xs"
                : "bg-slate-50 text-slate-600 border-slate-200/70 hover:bg-white"
            }`}
          >
            <span>{tab.label}</span>
            <span
              className={`text-[10px] px-1.5 rounded-full font-mono font-bold ${
                staminaQuadrantFilter === tab.key
                  ? "bg-white/20 text-white"
                  : "bg-slate-200/80 text-slate-700"
              }`}
            >
              {tab.count}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
};
