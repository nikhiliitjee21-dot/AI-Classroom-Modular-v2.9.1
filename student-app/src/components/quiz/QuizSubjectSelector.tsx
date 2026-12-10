/**
 * QuizSubjectSelector.tsx
 * Dedicated Step 1 Subject & Syllabus Selection Screen
 * Mobile-first touch cards (>= 48px), clean brand styling (#796AEF), strict < 180 LOC.
 */
import React from "react";
import { GraduationCap, CheckCircle2 } from "lucide-react";

interface QuizSubjectSelectorProps {
  selectedSubject: string;
  setSelectedSubject: (subj: string) => void;
  grade: string;
  totalTopics: number;
  selectedCount: number;
  onContinue?: () => void;
}

const SUBJECT_LIST: Array<{ name: string; icon: string }> = [
  { name: "Science", icon: "🔬" },
  { name: "Physics", icon: "⚡" },
  { name: "Chemistry", icon: "🧪" },
  { name: "Biology", icon: "🧬" },
  { name: "Mathematics", icon: "📐" },
  { name: "General", icon: "📚" },
];

export const QuizSubjectSelector: React.FC<QuizSubjectSelectorProps> = ({
  selectedSubject,
  setSelectedSubject,
  grade,
}) => {
  return (
    <div className="space-y-3 text-left select-none">
      {/* Minimal Inline Header */}
      <div className="flex items-center justify-between px-0.5">
        <h4 className="text-sm font-extrabold text-slate-900 tracking-tight">
          Choose Subject
        </h4>
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 text-[11px] font-bold">
          <GraduationCap className="w-3.5 h-3.5 text-[#796AEF]" />
          {grade || "Class 10"}
        </span>
      </div>

      {/* Compact 2-Column Subject Grid */}
      <div className="grid grid-cols-2 gap-2.5">
        {SUBJECT_LIST.map((subj) => {
          const isSelected = selectedSubject.toLowerCase() === subj.name.toLowerCase();

          return (
            <button
              key={subj.name}
              type="button"
              onClick={() => setSelectedSubject(subj.name)}
              className={`min-h-[56px] px-3 py-2.5 rounded-2xl border text-left transition-all duration-150 cursor-pointer active:scale-[0.98] flex items-center justify-between gap-2 ${
                isSelected
                  ? "border-[#796AEF] bg-indigo-50/70 shadow-xs ring-1 ring-[#796AEF]/25"
                  : "border-slate-200/80 bg-white hover:bg-slate-50 text-slate-800"
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span
                  className={`w-8 h-8 rounded-xl flex items-center justify-center text-base shrink-0 ${
                    isSelected ? "bg-white shadow-2xs" : "bg-slate-100"
                  }`}
                >
                  {subj.icon}
                </span>
                <span
                  className={`text-xs sm:text-sm font-bold truncate ${
                    isSelected ? "text-[#796AEF]" : "text-slate-900"
                  }`}
                >
                  {subj.name}
                </span>
              </div>

              {isSelected && (
                <CheckCircle2 className="w-4 h-4 text-[#796AEF] fill-indigo-100 shrink-0" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default QuizSubjectSelector;
