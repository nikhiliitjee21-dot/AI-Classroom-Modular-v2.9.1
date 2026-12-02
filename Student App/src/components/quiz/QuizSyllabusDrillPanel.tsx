import React, { useState } from "react";
import { FileText, Layers, Plus, X } from "lucide-react";
import { ExtractedTopicItem } from "./quizTypes";
import { QuizTopicAccordionItem } from "./QuizTopicAccordionItem";

interface QuizSyllabusDrillPanelProps {
  extractedTopics: ExtractedTopicItem[];
  selectedTopicIndices: number[];
  expandedIndices: number[];
  isAllSelected: boolean;
  hasNotesTopics: boolean;
  customTopicChips: string[];
  subjectSuggestions: string[];
  onAddCustomTopic?: (topic: string) => void;
  onRemoveCustomTopic?: (topic: string) => void;
  handleSelectAllTopics: () => void;
  handleSelectDiscussedOnly: () => void;
  handleSelectActiveTopicOnly: () => void;
  handleToggleTopic: (idx: number) => void;
  handleToggleExpand: (idx: number) => void;
}

export const QuizSyllabusDrillPanel: React.FC<QuizSyllabusDrillPanelProps> = ({
  extractedTopics,
  selectedTopicIndices,
  expandedIndices,
  isAllSelected,
  hasNotesTopics,
  customTopicChips,
  subjectSuggestions,
  onAddCustomTopic,
  onRemoveCustomTopic,
  handleSelectAllTopics,
  handleSelectDiscussedOnly,
  handleSelectActiveTopicOnly,
  handleToggleTopic,
  handleToggleExpand,
}) => {
  const [customInputText, setCustomInputText] = useState("");

  const handleAddChipSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customInputText.trim() || !onAddCustomTopic) return;
    onAddCustomTopic(customInputText.trim());
    setCustomInputText("");
  };

  return (
    <div className="space-y-3 animate-fade-in">
      {onAddCustomTopic && (
        <div className="space-y-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200/80">
          <form onSubmit={handleAddChipSubmit} className="flex gap-1.5">
            <input
              type="text"
              value={customInputText}
              onChange={(e) => setCustomInputText(e.target.value)}
              placeholder="Add custom topic..."
              className="flex-1 min-h-[42px] px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-[#796AEF] shadow-2xs"
            />
            <button
              type="submit"
              disabled={!customInputText.trim()}
              className="min-h-[42px] px-3 py-2 rounded-xl bg-[#796AEF] hover:bg-[#6858E0] disabled:bg-slate-200 disabled:text-slate-400 text-white text-xs font-bold flex items-center gap-1 cursor-pointer transition-all active:scale-95 shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add</span>
            </button>
          </form>

          {subjectSuggestions.length > 0 && (
            <div className="flex flex-wrap gap-1 pt-0.5">
              {subjectSuggestions.slice(0, 6).map((sug) => {
                const isAdded = customTopicChips.includes(sug);
                return (
                  <button
                    key={sug}
                    type="button"
                    onClick={() => {
                      if (!isAdded && onAddCustomTopic) onAddCustomTopic(sug);
                    }}
                    disabled={isAdded}
                    className={`text-[10px] px-2 py-0.8 rounded-lg font-medium border transition-all cursor-pointer active:scale-95 ${
                      isAdded
                        ? "bg-indigo-50 border-indigo-200 text-[#796AEF] opacity-70 cursor-default"
                        : "bg-white border-slate-200 text-slate-600 hover:border-slate-300 hover:text-slate-900"
                    }`}
                  >
                    + {sug}
                  </button>
                );
              })}
            </div>
          )}

          {customTopicChips.length > 0 && onRemoveCustomTopic && (
            <div className="flex flex-wrap gap-1.5 pt-1.5 border-t border-slate-200/60">
              {customTopicChips.map((chip) => (
                <span
                  key={chip}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-[#796AEF]/10 border border-[#796AEF]/30 text-[#796AEF] text-xs font-bold"
                >
                  <span>{chip}</span>
                  <button
                    type="button"
                    onClick={() => onRemoveCustomTopic(chip)}
                    className="hover:text-rose-600 cursor-pointer"
                    title="Remove chip"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>
      )}

      {extractedTopics.length > 0 && (
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 pt-0.5 touch-pan-x">
          <button
            type="button"
            onClick={handleSelectAllTopics}
            className={`min-h-[34px] px-3 py-1 text-[11px] font-bold rounded-xl border transition-all cursor-pointer active:scale-95 shrink-0 ${
              isAllSelected
                ? "bg-[#796AEF] text-white border-[#796AEF] shadow-xs"
                : "bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200"
            }`}
          >
            {isAllSelected ? "Deselect All" : `All (${extractedTopics.length})`}
          </button>

          {hasNotesTopics && (
            <button
              type="button"
              onClick={handleSelectDiscussedOnly}
              className="min-h-[34px] px-3 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-[11px] font-bold rounded-xl transition-all cursor-pointer flex items-center gap-1 active:scale-95 shrink-0"
            >
              <FileText className="w-3 h-3 text-emerald-600" />
              <span>Notes Only</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleSelectActiveTopicOnly}
            className="min-h-[34px] px-3 py-1 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 text-[11px] font-bold rounded-xl transition-all cursor-pointer active:scale-95 shrink-0"
          >
            Live Topic Only
          </button>
        </div>
      )}

      <div className="space-y-2 max-h-72 overflow-y-auto no-scrollbar pr-0.5">
        {extractedTopics.length === 0 ? (
          <div className="py-6 text-center text-slate-400 text-xs font-medium space-y-1">
            <Layers className="w-6 h-6 mx-auto text-slate-300" />
            <p>No topics found. Add a custom topic above.</p>
          </div>
        ) : (
          extractedTopics.map((topic) => (
            <QuizTopicAccordionItem
              key={topic.index}
              topic={topic}
              isSelected={selectedTopicIndices.includes(topic.index)}
              onToggleSelect={() => handleToggleTopic(topic.index)}
              isExpanded={expandedIndices.includes(topic.index)}
              onToggleExpand={() => handleToggleExpand(topic.index)}
            />
          ))
        )}
      </div>
    </div>
  );
};
