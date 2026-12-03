/**
 * CurriculumFiltersBar.tsx
 * Search bar, locked student board/class pill, subject pills, and status filters.
 */
import React from "react";
import { Search, Lock } from "lucide-react";
import { BoardType, StatusFilterType, ComputedCurriculum } from "./curriculumTypes";

interface CurriculumFiltersBarProps {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  selectedBoard: BoardType;
  selectedGrade: number;
  selectedSubject: string;
  setSelectedSubject: (subj: string) => void;
  selectedStatusFilter: StatusFilterType;
  setSelectedStatusFilter: (status: StatusFilterType) => void;
  computedCurriculum: ComputedCurriculum;
  isEng: boolean;
}

export const CurriculumFiltersBar: React.FC<CurriculumFiltersBarProps> = ({
  searchQuery,
  setSearchQuery,
  selectedBoard,
  selectedGrade,
  selectedSubject,
  setSelectedSubject,
  selectedStatusFilter,
  setSelectedStatusFilter,
  computedCurriculum,
  isEng,
}) => {
  const subjectOptions = [
    { id: "all", label: isEng ? "🌐 All" : "🌐 सभी" },
    { id: "Mathematics", label: isEng ? "📐 Maths" : "📐 गणित" },
    { id: "Physics", label: isEng ? "⚡ Physics" : "⚡ भौतिकी" },
    { id: "Chemistry", label: isEng ? "🧪 Chemistry" : "🧪 रसायन" },
    { id: "Biology", label: isEng ? "🧬 Biology" : "🧬 जीव विज्ञान" },
  ];

  const statusTabs = [
    { key: "all" as const, label: isEng ? "All" : "सभी", count: computedCurriculum.totalSubtopicsCount },
    { key: "blindspot" as const, label: isEng ? "🔴 Blindspots" : "🔴 छूटे हुए", count: computedCurriculum.blindspotCount },
    { key: "review" as const, label: isEng ? "🟡 In-Progress" : "🟡 प्रगति पर", count: computedCurriculum.inProgressCount },
    { key: "mastered" as const, label: isEng ? "🟢 Mastered" : "🟢 सिद्ध", count: computedCurriculum.masteredCount },
  ];

  const gradeLabel =
    selectedGrade === 0
      ? isEng
        ? "All Classes"
        : "सभी कक्षाएं"
      : isEng
      ? `Class ${selectedGrade}`
      : `कक्षा ${selectedGrade}`;

  return (
    <div className="bg-white border border-slate-200/80 rounded-2xl p-3.5 sm:p-4 shadow-xs space-y-3 text-left">
      {/* Locked Board & Class Pill + Search Box */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-2">
        <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-50/80 border border-indigo-200/70 text-[#796AEF] text-xs font-mono font-bold shrink-0 self-start sm:self-auto">
          <Lock className="w-3 h-3 shrink-0" />
          <span>
            {selectedBoard} · {gradeLabel}
          </span>
        </div>

        <div className="relative w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={
              isEng
                ? "Search topics, theorems, formulas..."
                : "विषय, प्रमेय या सूत्र खोजें..."
            }
            className="w-full min-h-[42px] pl-10 pr-3 py-2 rounded-xl text-xs bg-slate-50 border border-slate-200/80 focus:outline-none focus:ring-2 focus:ring-[#796AEF]/30 focus:border-[#796AEF] text-slate-900 font-medium placeholder:text-slate-400 transition-all"
          />
        </div>
      </div>

      {/* Subject Filter Pills */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none pt-1 border-t border-slate-100">
        {subjectOptions.map((subj) => (
          <button
            key={subj.id}
            type="button"
            onClick={() => setSelectedSubject(subj.id)}
            className={`min-h-[40px] sm:min-h-[34px] px-3.5 py-1.5 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer shrink-0 border flex items-center justify-center ${
              selectedSubject === subj.id
                ? "bg-[#796AEF] text-white border-[#796AEF] shadow-2xs font-bold"
                : "bg-slate-50 text-slate-700 border-slate-200/80 hover:bg-slate-100 hover:text-slate-900"
            }`}
          >
            {subj.label}
          </button>
        ))}
      </div>

      {/* Status Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
        {statusTabs.map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setSelectedStatusFilter(tab.key)}
            className={`min-h-[40px] sm:min-h-[34px] px-3.5 py-1.5 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer shrink-0 whitespace-nowrap border flex items-center gap-1.5 ${
              selectedStatusFilter === tab.key
                ? "bg-[#796AEF] text-white border-[#796AEF] shadow-2xs font-bold"
                : "bg-slate-50 text-slate-700 border-slate-200/80 hover:bg-white"
            }`}
          >
            <span>{tab.label}</span>
            <span
              className={`text-[10px] px-1.5 py-0.2 rounded-md ${
                selectedStatusFilter === tab.key
                  ? "bg-white/25 text-white"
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
