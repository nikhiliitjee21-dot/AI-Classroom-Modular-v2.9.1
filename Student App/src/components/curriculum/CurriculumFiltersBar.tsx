/**
 * CurriculumFiltersBar.tsx
 * Minimal search bar, locked student board/class pill, subject pills, and status tabs.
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
    { id: "all", label: isEng ? "All" : "सभी" },
    { id: "Mathematics", label: isEng ? "Maths" : "गणित" },
    { id: "Physics", label: isEng ? "Physics" : "भौतिकी" },
    { id: "Chemistry", label: isEng ? "Chem" : "रसायन" },
    { id: "Biology", label: isEng ? "Bio" : "जीव" },
  ];

  const statusTabs = [
    { key: "all" as const, label: isEng ? "All" : "सभी", count: computedCurriculum.totalSubtopicsCount },
    { key: "blindspot" as const, label: isEng ? "Gaps" : "गैप्स", count: computedCurriculum.blindspotCount },
    { key: "review" as const, label: isEng ? "Active" : "प्रगति", count: computedCurriculum.inProgressCount },
    { key: "mastered" as const, label: isEng ? "Done" : "पूर्ण", count: computedCurriculum.masteredCount },
  ];

  const gradeLabel =
    selectedGrade === 0
      ? isEng
        ? "All"
        : "सभी"
      : isEng
      ? `Cl ${selectedGrade}`
      : `कक्षा ${selectedGrade}`;

  return (
    <div className="bg-white border border-slate-200/80 rounded-2xl p-3 sm:p-4 shadow-2xs space-y-2.5 text-left">
      {/* Locked Board & Class Pill + Search Box */}
      <div className="flex items-center gap-2">
        <div className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-indigo-50/80 border border-indigo-200/70 text-[#796AEF] text-[11px] font-mono font-bold shrink-0">
          <Lock className="w-3 h-3 shrink-0" />
          <span>
            {selectedBoard} · {gradeLabel}
          </span>
        </div>

        <div className="relative flex-1 min-w-0">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={isEng ? "Search topic..." : "विषय खोजें..."}
            className="w-full min-h-[38px] pl-9 pr-3 py-1.5 rounded-xl text-xs bg-slate-50 border border-slate-200/80 focus:outline-none focus:ring-1 focus:ring-[#796AEF] focus:border-[#796AEF] text-slate-900 font-medium placeholder:text-slate-400 transition-all"
          />
        </div>
      </div>

      {/* Subject Filter Pills */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 scrollbar-none">
        {subjectOptions.map((subj) => (
          <button
            key={subj.id}
            type="button"
            onClick={() => setSelectedSubject(subj.id)}
            className={`min-h-[32px] px-3 py-1 rounded-xl text-xs font-bold transition-all cursor-pointer shrink-0 border flex items-center justify-center ${
              selectedSubject === subj.id
                ? "bg-[#796AEF] text-white border-[#796AEF] shadow-2xs"
                : "bg-slate-50 text-slate-600 border-slate-200/70 hover:bg-slate-100"
            }`}
          >
            {subj.label}
          </button>
        ))}
      </div>

      {/* Status Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 scrollbar-none">
        {statusTabs.map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setSelectedStatusFilter(tab.key)}
            className={`min-h-[32px] px-2.5 py-1 rounded-xl text-xs font-bold transition-all cursor-pointer shrink-0 whitespace-nowrap border flex items-center gap-1.5 ${
              selectedStatusFilter === tab.key
                ? "bg-[#796AEF] text-white border-[#796AEF] shadow-2xs"
                : "bg-slate-50 text-slate-600 border-slate-200/70 hover:bg-white"
            }`}
          >
            <span>{tab.label}</span>
            <span
              className={`text-[10px] px-1.5 rounded-full font-mono font-bold ${
                selectedStatusFilter === tab.key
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
