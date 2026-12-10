import React from "react";
import { Clock, GraduationCap, Trophy, Play } from "lucide-react";

interface QuizParameterDeckProps {
  numQuestions: number;
  setNumQuestions: (n: number) => void;
  timePerQuestion: number;
  setTimePerQuestion: (s: number) => void;
  examLevel: "Board" | "Competition";
  setExamLevel: (lvl: "Board" | "Competition") => void;
  difficulty: "Easy" | "Medium" | "Hard";
  setDifficulty: (diff: "Easy" | "Medium" | "Hard") => void;
  totalDurationFormatted: string;
  selectedTopicsCount: number;
  handleStartQuiz: () => void;
  t: any;
  selectedSubject?: string;
}

const QUESTION_COUNTS = [3, 5, 10, 15];
const TIMER_OPTIONS = [
  { value: 15, label: "15s" },
  { value: 30, label: "30s" },
  { value: 45, label: "45s" },
  { value: 60, label: "60s" },
  { value: 0, label: "Untimed" },
];

export const QuizParameterDeck: React.FC<QuizParameterDeckProps> = ({
  numQuestions,
  setNumQuestions,
  timePerQuestion,
  setTimePerQuestion,
  examLevel,
  setExamLevel,
  difficulty,
  setDifficulty,
  totalDurationFormatted,
  selectedTopicsCount,
  handleStartQuiz,
  t,
  selectedSubject,
}) => {
  return (
    <div className="space-y-3 text-left select-none">
      {/* Minimal Inline Header */}
      <div className="flex items-center justify-between px-0.5">
        <h4 className="text-sm font-extrabold text-slate-900 tracking-tight">
          Quiz Settings
        </h4>
        <span className="px-2.5 py-0.5 rounded-full bg-indigo-50 text-[#796AEF] text-[11px] font-bold">
          {selectedSubject || "Quiz"} · {selectedTopicsCount} Topic{selectedTopicsCount !== 1 ? "s" : ""}
        </span>
      </div>

      {/* Parameters Form Card */}
      <div className="bg-white p-3.5 sm:p-4 border border-slate-200/80 rounded-2xl shadow-2xs space-y-3.5">
        {/* 1. Questions */}
        <div className="space-y-1.5">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block">
            Questions
          </span>
          <div className="grid grid-cols-4 gap-1.5">
            {QUESTION_COUNTS.map((count) => {
              const isSelected = numQuestions === count;
              return (
                <button
                  key={count}
                  type="button"
                  onClick={() => setNumQuestions(count)}
                  className={`min-h-[44px] py-2 px-1 text-xs font-bold rounded-xl border transition-all cursor-pointer active:scale-95 ${
                    isSelected
                      ? "bg-[#796AEF] text-white border-[#796AEF] shadow-xs font-black"
                      : "bg-[#F6F7FB] hover:bg-slate-100 text-slate-700 border-slate-200/60"
                  }`}
                >
                  {count} Qs
                </button>
              );
            })}
          </div>
        </div>

        {/* 2. Timer */}
        <div className="space-y-1.5">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block">
            Timer / Question
          </span>
          <div className="grid grid-cols-5 gap-1">
            {TIMER_OPTIONS.map((opt) => {
              const isSelected = timePerQuestion === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setTimePerQuestion(opt.value)}
                  className={`min-h-[42px] py-1.5 px-0.5 text-[11px] font-bold rounded-xl border transition-all cursor-pointer active:scale-95 text-center truncate ${
                    isSelected
                      ? "bg-[#796AEF] text-white border-[#796AEF] shadow-xs font-black"
                      : "bg-[#F6F7FB] hover:bg-slate-100 text-slate-700 border-slate-200/60"
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* 3. Level */}
        <div className="space-y-1.5">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block">
            Exam Level
          </span>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setExamLevel("Board")}
              className={`min-h-[44px] py-2 px-3 rounded-xl border text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 active:scale-95 ${
                examLevel === "Board"
                  ? "bg-[#796AEF] text-white border-[#796AEF] shadow-xs font-black"
                  : "bg-[#F6F7FB] hover:bg-slate-100 text-slate-700 border-slate-200/60"
              }`}
            >
              <GraduationCap className="w-4 h-4 shrink-0" />
              <span className="truncate">{t?.levelBoard || "Board"}</span>
            </button>

            <button
              type="button"
              onClick={() => setExamLevel("Competition")}
              className={`min-h-[44px] py-2 px-3 rounded-xl border text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 active:scale-95 ${
                examLevel === "Competition"
                  ? "bg-amber-600 text-white border-amber-600 shadow-xs font-black"
                  : "bg-[#F6F7FB] hover:bg-slate-100 text-slate-700 border-slate-200/60"
              }`}
            >
              <Trophy className="w-4 h-4 shrink-0" />
              <span className="truncate">{t?.levelCompetition || "Competition"}</span>
            </button>
          </div>
        </div>

        {/* 4. Difficulty */}
        <div className="space-y-1.5">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block">
            Difficulty
          </span>
          <div className="grid grid-cols-3 gap-1.5">
            {(["Easy", "Medium", "Hard"] as const).map((level) => {
              const isSelected = difficulty === level;
              const activeClass = isSelected
                ? level === "Easy"
                  ? "bg-emerald-600 text-white border-emerald-600 font-black shadow-xs"
                  : level === "Hard"
                  ? "bg-rose-600 text-white border-rose-600 font-black shadow-xs"
                  : "bg-amber-500 text-white border-amber-500 font-black shadow-xs"
                : "bg-[#F6F7FB] hover:bg-slate-100 text-slate-700 border-slate-200/60 font-bold";

              return (
                <button
                  key={level}
                  type="button"
                  onClick={() => setDifficulty(level)}
                  className={`min-h-[42px] py-2 text-xs rounded-xl border transition-all cursor-pointer active:scale-95 ${activeClass}`}
                >
                  {level}
                </button>
              );
            })}
          </div>
        </div>

        {/* Compact Duration Footer */}
        <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] font-mono text-slate-500">
          <span className="flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-[#796AEF]" />
            <span>Est. Time</span>
          </span>
          <span className="font-bold text-slate-900">{totalDurationFormatted}</span>
        </div>
      </div>

      {/* Primary Start CTA */}
      <button
        type="button"
        onClick={handleStartQuiz}
        disabled={selectedTopicsCount === 0}
        className={`w-full min-h-[48px] py-3 px-4 rounded-2xl font-extrabold text-xs sm:text-sm tracking-wide transition-all flex items-center justify-center gap-2 shadow-xs ${
          selectedTopicsCount === 0
            ? "bg-slate-200 text-slate-400 cursor-not-allowed"
            : "bg-[#796AEF] hover:bg-[#6858E0] text-white active:scale-[0.98] cursor-pointer"
        }`}
      >
        <Play className="w-4 h-4 fill-white" />
        <span>{selectedTopicsCount === 0 ? "Select 1+ Topic" : "Start Quiz"}</span>
      </button>
    </div>
  );
};

export default QuizParameterDeck;
