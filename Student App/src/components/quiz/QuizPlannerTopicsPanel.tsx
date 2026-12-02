import React from "react";
import { CheckCircle2, Calendar } from "lucide-react";
import { ExtractedTopicItem } from "./quizTypes";

interface QuizPlannerTopicsPanelProps {
  activeDayPlan?: any;
  extractedTopics: ExtractedTopicItem[];
  selectedTopicIndices: number[];
  isAllSelected: boolean;
  handleSelectAllTopics: () => void;
  handleToggleTopic: (idx: number) => void;
}

export const QuizPlannerTopicsPanel: React.FC<QuizPlannerTopicsPanelProps> = ({
  activeDayPlan,
  extractedTopics,
  selectedTopicIndices,
  isAllSelected,
  handleSelectAllTopics,
  handleToggleTopic,
}) => {
  return (
    <div className="space-y-2.5 animate-fade-in">
      {activeDayPlan && (
        <div className="p-2.5 rounded-xl bg-amber-50/80 border border-amber-200/80 flex items-center justify-between gap-2.5">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-7 h-7 rounded-lg bg-amber-500 text-white flex items-center justify-center font-bold text-xs shrink-0">
              {activeDayPlan.icon || "🎯"}
            </div>
            <div className="min-w-0">
              <div className="text-xs font-bold text-slate-900 truncate">
                {activeDayPlan.day}: {activeDayPlan.title}
              </div>
              <div className="text-[10px] text-slate-600 truncate">
                {activeDayPlan.focus}
              </div>
            </div>
          </div>
          <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[10px] font-bold shrink-0">
            {extractedTopics.length}
          </span>
        </div>
      )}

      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={handleSelectAllTopics}
          className={`min-h-[30px] px-2.5 py-1 text-[11px] font-bold rounded-xl border transition-all cursor-pointer ${
            isAllSelected
              ? "bg-[#796AEF] text-white border-[#796AEF]"
              : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
          }`}
        >
          {isAllSelected ? "Deselect All" : `All (${extractedTopics.length})`}
        </button>
      </div>

      <div className="space-y-1.5 max-h-72 overflow-y-auto no-scrollbar pr-0.5">
        {extractedTopics.map((topic) => {
          const isSelected = selectedTopicIndices.includes(topic.index);
          return (
            <div
              key={topic.index}
              onClick={() => handleToggleTopic(topic.index)}
              className={`p-2.5 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-2 active:scale-[0.99] ${
                isSelected
                  ? "bg-indigo-50/70 border-[#796AEF]/60 text-slate-900"
                  : "bg-white border-slate-200/80 text-slate-600 hover:border-slate-300"
              }`}
            >
              <div className="flex items-center gap-2 min-w-0">
                <div
                  className={`w-4 h-4 rounded-md border flex items-center justify-center shrink-0 ${
                    isSelected
                      ? "bg-[#796AEF] border-[#796AEF] text-white"
                      : "border-slate-300 bg-white"
                  }`}
                >
                  {isSelected && <CheckCircle2 className="w-3.5 h-3.5 stroke-[2.5]" />}
                </div>
                <span className="text-xs font-bold truncate flex items-center gap-1">
                  <Calendar className="w-3 h-3 text-amber-600 shrink-0" />
                  {topic.title}
                </span>
              </div>
              {topic.badge && (
                <span
                  className={`text-[9px] px-1.5 py-0.5 rounded font-bold shrink-0 ${
                    topic.badge === "Done"
                      ? "bg-emerald-100 text-emerald-800"
                      : "bg-amber-100 text-amber-800"
                  }`}
                >
                  {topic.badge}
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
