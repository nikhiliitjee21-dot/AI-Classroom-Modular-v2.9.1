/**
 * SubtopicFilterBar.tsx
 * Minimal Search, Deck/Grid toggle, Subject pills, and Mastery filter tabs.
 */
import React from "react";
import { Search, X, LayoutGrid, Rows } from "lucide-react";
import { MicroDiagnosticsData } from "./microTypes";

interface SubtopicFilterBarProps {
  microDiagnosticsData: MicroDiagnosticsData;
  microViewMode: "carousel" | "list";
  setMicroViewMode: (mode: "carousel" | "list") => void;
  microSearchQuery: string;
  setMicroSearchQuery: (query: string) => void;
  microSubjectFilter: string;
  setMicroSubjectFilter: (subject: string) => void;
  microMasteryFilter: "all" | "critical" | "gaps" | "practicing" | "mastered";
  setMicroMasteryFilter: (filter: "all" | "critical" | "gaps" | "practicing" | "mastered") => void;
}

const SUBJECT_LIST = [
  { id: "all", label: "All" },
  { id: "Mathematics", label: "Math" },
  { id: "Physics", label: "Physics" },
  { id: "Chemistry", label: "Chem" },
  { id: "Biology", label: "Bio" },
];

export const SubtopicFilterBar: React.FC<SubtopicFilterBarProps> = ({
  microDiagnosticsData,
  microViewMode,
  setMicroViewMode,
  microSearchQuery,
  setMicroSearchQuery,
  microSubjectFilter,
  setMicroSubjectFilter,
  microMasteryFilter,
  setMicroMasteryFilter,
}) => {
  const isCriticalActive = microMasteryFilter === "critical" || microMasteryFilter === "gaps";

  const masteryTabs = [
    {
      id: "all",
      label: "All",
      count: microDiagnosticsData?.allSubtopics?.length || 0,
      active: microMasteryFilter === "all",
    },
    {
      id: "critical",
      label: "Critical",
      count: microDiagnosticsData?.criticalGapsCount || 0,
      active: isCriticalActive,
    },
    {
      id: "practicing",
      label: "Active",
      count: microDiagnosticsData?.practicingCount || 0,
      active: microMasteryFilter === "practicing",
    },
    {
      id: "mastered",
      label: "Done",
      count: microDiagnosticsData?.masteredCount || 0,
      active: microMasteryFilter === "mastered",
    },
  ];

  return (
    <div className="space-y-2.5 text-left">
      {/* Compact Search + View Toggle Row */}
      <div className="flex items-center gap-2">
        <div className="relative flex-1 min-w-0">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            placeholder="Search topic..."
            value={microSearchQuery}
            onChange={(e) => setMicroSearchQuery(e.target.value)}
            className="w-full min-h-[38px] pl-9 pr-8 py-1.5 text-xs bg-slate-50 border border-slate-200/80 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#796AEF] focus:border-[#796AEF] font-medium transition-all"
          />
          {microSearchQuery && (
            <button
              type="button"
              onClick={() => setMicroSearchQuery("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer p-1"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="flex items-center bg-slate-100 p-0.5 rounded-xl border border-slate-200/70 shrink-0">
          <button
            type="button"
            onClick={() => setMicroViewMode("carousel")}
            className={`min-h-[34px] px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1 ${
              microViewMode === "carousel"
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
            onClick={() => setMicroViewMode("list")}
            className={`min-h-[34px] px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1 ${
              microViewMode === "list"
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

      {/* Horizontal Subject Pills */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 scrollbar-none">
        {SUBJECT_LIST.map((subj) => (
          <button
            key={subj.id}
            type="button"
            onClick={() => setMicroSubjectFilter(subj.id)}
            className={`px-3 py-1 rounded-xl text-xs font-bold transition-all cursor-pointer shrink-0 border min-h-[32px] ${
              microSubjectFilter.toLowerCase() === subj.id.toLowerCase()
                ? "bg-[#796AEF] text-white border-[#796AEF] shadow-2xs"
                : "bg-slate-50 text-slate-600 border-slate-200/70 hover:bg-slate-100"
            }`}
          >
            {subj.label}
          </button>
        ))}
      </div>

      {/* Horizontal Mastery Status Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 scrollbar-none">
        {masteryTabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setMicroMasteryFilter(tab.id as any)}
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
