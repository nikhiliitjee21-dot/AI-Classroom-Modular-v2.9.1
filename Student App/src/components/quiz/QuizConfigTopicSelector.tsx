import React, { useState } from "react";
import { ListChecks } from "lucide-react";
import { ExtractedTopicItem } from "./quizTypes";
import { QuizTopicAccordionItem } from "./QuizTopicAccordionItem";
import { QuizTopicSourceToggle, QuizTopicSource } from "./QuizTopicSourceToggle";
import { QuizChapterUploadBox } from "./QuizChapterUploadBox";
import { QuizPlannerTopicsPanel } from "./QuizPlannerTopicsPanel";
import { QuizSyllabusDrillPanel } from "./QuizSyllabusDrillPanel";
import { UploadQuizChapterResult } from "../../services/quizDocumentService";

interface QuizConfigTopicSelectorProps {
  extractedTopics: ExtractedTopicItem[];
  selectedTopicIndices: number[];
  handleToggleTopic: (idx: number) => void;
  handleSelectAllTopics: () => void;
  handleSelectDiscussedOnly: () => void;
  handleSelectActiveTopicOnly: () => void;
  selectedSubject?: string;
  topicSource?: QuizTopicSource;
  onSourceChange?: (source: QuizTopicSource) => void;
  onChapterUploaded?: (result: UploadQuizChapterResult) => void;
  uploadedChapterName?: string | null;
  onClearUploadedChapter?: () => void;
  sessionId?: string | null;
  onToast?: (text: string, type: "success" | "info" | "error") => void;
  customTopicChips?: string[];
  onAddCustomTopic?: (topic: string) => void;
  onRemoveCustomTopic?: (topic: string) => void;
  subjectSuggestions?: string[];
  plannerTasksCount?: number;
  activeDayPlan?: any;
}

export const QuizConfigTopicSelector: React.FC<QuizConfigTopicSelectorProps> = ({
  extractedTopics,
  selectedTopicIndices,
  handleToggleTopic,
  handleSelectAllTopics,
  handleSelectDiscussedOnly,
  handleSelectActiveTopicOnly,
  selectedSubject,
  topicSource = "syllabus",
  onSourceChange,
  onChapterUploaded,
  uploadedChapterName,
  onClearUploadedChapter,
  sessionId,
  onToast,
  customTopicChips = [],
  onAddCustomTopic,
  onRemoveCustomTopic,
  subjectSuggestions = [],
  plannerTasksCount = 0,
  activeDayPlan,
}) => {
  const [expandedIndices, setExpandedIndices] = useState<number[]>([]);

  const handleToggleExpand = (idx: number) => {
    setExpandedIndices((prev) =>
      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
    );
  };

  const hasNotesTopics = extractedTopics.some((t) => t.hasBoardNotes);
  const isAllSelected =
    extractedTopics.length > 0 && selectedTopicIndices.length === extractedTopics.length;

  return (
    <div className="bg-white p-3.5 sm:p-4 border border-slate-200/80 rounded-2xl shadow-xs space-y-3 text-left select-none">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <ListChecks className="w-4 h-4 text-[#796AEF] shrink-0" />
          <h5 className="text-xs sm:text-sm font-extrabold text-slate-900 tracking-tight truncate">
            Choose Topics
          </h5>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {extractedTopics.length > 0 && (
            <span
              className={`px-2 py-0.5 rounded-full text-[11px] font-mono font-bold ${
                selectedTopicIndices.length > 0
                  ? "bg-slate-100 text-slate-700"
                  : "bg-rose-50 text-rose-600"
              }`}
            >
              {selectedTopicIndices.length}/{extractedTopics.length}
            </span>
          )}
          {selectedSubject && (
            <span className="px-2.5 py-0.5 rounded-full bg-indigo-50 text-[#796AEF] text-[11px] font-bold">
              {selectedSubject}
            </span>
          )}
        </div>
      </div>

      {onSourceChange && (
        <QuizTopicSourceToggle
          topicSource={topicSource}
          onSourceChange={onSourceChange}
          hasCustomUpload={Boolean(uploadedChapterName)}
          plannerTaskCount={plannerTasksCount}
        />
      )}

      {topicSource === "planner" && (
        <QuizPlannerTopicsPanel
          activeDayPlan={activeDayPlan}
          extractedTopics={extractedTopics}
          selectedTopicIndices={selectedTopicIndices}
          isAllSelected={isAllSelected}
          handleSelectAllTopics={handleSelectAllTopics}
          handleToggleTopic={handleToggleTopic}
        />
      )}

      {topicSource === "upload" && onChapterUploaded && onClearUploadedChapter && onToast && (
        <div className="space-y-3 animate-fade-in">
          <QuizChapterUploadBox
            onChapterUploaded={onChapterUploaded}
            uploadedChapterName={uploadedChapterName || null}
            uploadedTopicCount={extractedTopics.length}
            onClearUploadedChapter={onClearUploadedChapter}
            sessionId={sessionId}
            onToast={onToast}
          />

          {extractedTopics.length > 0 && (
            <div className="space-y-2 max-h-72 overflow-y-auto no-scrollbar pr-0.5">
              <div className="flex items-center justify-between pb-1">
                <span className="text-xs font-bold text-slate-800">
                  From Notes ({extractedTopics.length})
                </span>
                <button
                  type="button"
                  onClick={handleSelectAllTopics}
                  className="text-[11px] font-bold text-[#796AEF] hover:underline"
                >
                  {isAllSelected ? "Deselect All" : "Select All"}
                </button>
              </div>
              {extractedTopics.map((topic) => (
                <QuizTopicAccordionItem
                  key={topic.index}
                  topic={topic}
                  isSelected={selectedTopicIndices.includes(topic.index)}
                  onToggleSelect={() => handleToggleTopic(topic.index)}
                  isExpanded={expandedIndices.includes(topic.index)}
                  onToggleExpand={() => handleToggleExpand(topic.index)}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {topicSource === "syllabus" && (
        <QuizSyllabusDrillPanel
          extractedTopics={extractedTopics}
          selectedTopicIndices={selectedTopicIndices}
          expandedIndices={expandedIndices}
          isAllSelected={isAllSelected}
          hasNotesTopics={hasNotesTopics}
          customTopicChips={customTopicChips}
          subjectSuggestions={subjectSuggestions}
          onAddCustomTopic={onAddCustomTopic}
          onRemoveCustomTopic={onRemoveCustomTopic}
          handleSelectAllTopics={handleSelectAllTopics}
          handleSelectDiscussedOnly={handleSelectDiscussedOnly}
          handleSelectActiveTopicOnly={handleSelectActiveTopicOnly}
          handleToggleTopic={handleToggleTopic}
          handleToggleExpand={handleToggleExpand}
        />
      )}
    </div>
  );
};

export default QuizConfigTopicSelector;
