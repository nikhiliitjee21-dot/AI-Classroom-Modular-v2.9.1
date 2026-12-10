/**
 * RetentionQueueFilterBar.tsx
 * Minimal Subject pills, Deck/Grid toggle, and Urgency filter tabs.
 */
import React from "react";
import { Rows, LayoutGrid } from "lucide-react";
import { RetentionEngineData, UrgencyLevel } from "./retentionTypes";

export interface RetentionQueueFilterBarProps {
  isEnglish: boolean;
  retentionEngineData: RetentionEngineData;
  retentionViewMode: "carousel" | "list";
  setRetentionViewMode: (mode: "carousel" | "list") => void;
  retentionActiveSubject: string;
  setRetentionActiveSubject: (subject: string) => void;
  retentionFilterUrgency: UrgencyLevel;
  setRetentionFilterUrgency: (urgency: UrgencyLevel) => void;
}

const SUBJECT_LIST = [
  { id: "all", label: "All" },
  { id: "Mathematics", label: "Math" },
  { id: "Physics", label: "Physics" },
  { id: "Chemistry", label: "Chem" },
  { id: "Biology", label: "Bio" },
];

export const RetentionQueueFilterBar: React.FC<RetentionQueueFilterBarProps> = ({
  retentionEngineData,
  retentionViewMode,
  setRetentionViewMode,
  retentionActiveSubject,
  setRetentionActiveSubject,
  retentionFilterUrgency,
  setRetentionFilterUrgency,
}) => {
  const urgencyTabs = [
    {
      key: "all",
      label: "All",
      count: retentionEngineData?.allItems?.length || 0,
      active: retentionFilterUrgency === "all",
    },
    {
      key: "critical",
      label: "Due",
      count: retentionEngineData?.criticalCount || 0,
      active: retentionFilterUrgency === "critical",
    },
    {
      key: "warning",
      label: "Soon",
      count: retentionEngineData?.warningCount || 0,
      active: retentionFilterUrgency === "warning",
    },
    {
      key: "stable",
      label: "Safe",
      count: retentionEngineData?.stableCount || 0,
      active: retentionFilterUrgency === "stable",
    },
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
              onClick={() => setRetentionActiveSubject(subj.id)}
              className={`px-3 py-1 rounded-xl text-xs font-bold transition-all cursor-pointer shrink-0 border min-h-[32px] ${
                retentionActiveSubject.toLowerCase() === subj.id.toLowerCase()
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
            onClick={() => setRetentionViewMode("carousel")}
            className={`min-h-[32px] px-2 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1 ${
              retentionViewMode === "carousel"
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
            onClick={() => setRetentionViewMode("list")}
            className={`min-h-[32px] px-2 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1 ${
              retentionViewMode === "list"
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

      {/* Horizontal Urgency Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 scrollbar-none">
        {urgencyTabs.map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setRetentionFilterUrgency(tab.key as any)}
            className={`px-2.5 py-1 rounded-xl text-xs font-bold transition-all cursor-pointer shrink-0 border flex items-center gap-1.5 min-h-[32px] ${
              tab.active
                ? "bg-[#796AEF] text-white border-[#796AEF] shadow-2xs"
                : "bg-slate-50 text-slate-600 border-slate-200/70 hover:bg-white"
            }`}
          >
            <span>{tab.label}</span>
            <span
              className={`text-[10px] px-1.5 rounded-full font-mono font-bold ${
                tab.active ? "bg-white/20 text-white" : "bg-slate-200/80 text-slate-700"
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
