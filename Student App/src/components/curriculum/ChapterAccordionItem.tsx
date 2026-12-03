/**
 * ChapterAccordionItem.tsx
 * Interactive accordion item for an entire curriculum chapter, rendering its subtopics tree.
 */
import React from "react";
import { ChevronDown, ChevronRight, Brain, BookOpen } from "lucide-react";
import { ChapterWithStatus } from "./curriculumTypes";
import { SubtopicCard } from "./SubtopicCard";

interface ChapterAccordionItemProps {
  chapter: ChapterWithStatus;
  isExpanded: boolean;
  onToggle: () => void;
  isEng: boolean;
  isSpotlight?: boolean;
  onDiscussWithCherry?: (params: {
    topic: string;
    subject: string;
    conceptTested?: string;
    hint?: string;
    question?: string;
  }) => void;
  onEnterClassroom?: () => void;
}

export const ChapterAccordionItem: React.FC<ChapterAccordionItemProps> = ({
  chapter,
  isExpanded,
  onToggle,
  isEng,
  isSpotlight = false,
  onDiscussWithCherry,
  onEnterClassroom
}) => {
  const handleChapterReview = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onDiscussWithCherry) {
      onDiscussWithCherry({
        topic: chapter.title,
        subject: chapter.subject,
        conceptTested: chapter.title,
        question: `Cherry Ma'am, please guide me through an official board blueprint revision of Chapter ${chapter.chapterNumber}: ${chapter.title} on the blackboard!`
      });
    } else if (onEnterClassroom) {
      onEnterClassroom();
    }
  };

  return (
    <div
      className={`bg-white border rounded-2xl sm:rounded-3xl transition-all overflow-hidden ${
        chapter.hasBlindspots
          ? "border-slate-200 shadow-2xs hover:border-indigo-300"
          : "border-emerald-200/80 shadow-2xs bg-gradient-to-br from-white to-emerald-50/15"
      }`}
    >
      {/* Chapter Main Bar (Accordion Header) */}
      <div
        onClick={isSpotlight ? undefined : onToggle}
        className={`p-3.5 sm:p-4 md:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-3 transition-colors select-none ${
          isSpotlight ? "" : "cursor-pointer hover:bg-slate-50/70"
        }`}
      >
        <div className="flex items-start gap-2.5 w-full lg:flex-1 min-w-0">
          {!isSpotlight && (
            <button
              type="button"
              aria-label="Toggle Chapter"
              className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 transition-colors mt-0.5 min-h-[32px] min-w-[32px] flex items-center justify-center shrink-0 cursor-pointer"
            >
              {isExpanded ? (
                <ChevronDown className="w-4 h-4 text-[#796AEF]" />
              ) : (
                <ChevronRight className="w-4 h-4 text-slate-400" />
              )}
            </button>
          )}

          <div className="space-y-1.5 flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md border border-slate-200 whitespace-nowrap">
                {chapter.subject}
              </span>

              <span className="text-[10px] font-mono font-bold text-amber-800 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200 whitespace-nowrap">
                🎯 {chapter.boardWeightageMarks} {isEng ? "Marks" : "अंक"}
              </span>

              {chapter.tier === "critical" && (
                <span className="text-[9.5px] font-mono font-bold text-rose-700 bg-rose-50 px-2 py-0.5 rounded-md border border-rose-200 uppercase whitespace-nowrap">
                  {isEng ? "High-Yield" : "मुख्य अध्याय"}
                </span>
              )}
            </div>

            <h4 className="text-sm sm:text-base font-bold text-slate-900 tracking-tight break-words leading-snug">
              Chapter {chapter.chapterNumber}: {chapter.title}
              {!isEng && chapter.hindiTitle && (
                <span className="ml-1.5 text-slate-500 font-normal text-xs sm:text-sm">
                  • {chapter.hindiTitle}
                </span>
              )}
            </h4>
          </div>
        </div>

        {/* Chapter Completion Bar & Actions */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 sm:gap-4 lg:justify-end shrink-0 pt-2.5 lg:pt-0 border-t lg:border-t-0 border-slate-100 w-full lg:w-auto">
          <div className="space-y-1 text-left sm:text-right flex-1 sm:flex-initial sm:min-w-[140px]">
            <div className="flex items-center justify-between text-[10.5px] font-mono">
              <span className="text-slate-500 font-bold">
                {isEng ? "Coverage:" : "पूर्णता:"}
              </span>
              <strong
                className={`font-bold ml-1 ${
                  chapter.chapterCompletionPercent >= 80
                    ? "text-emerald-700"
                    : chapter.chapterCompletionPercent > 0
                    ? "text-amber-700"
                    : "text-rose-600"
                }`}
              >
                {chapter.chapterCompletionPercent}% ({chapter.chapterLockedMarks}/{chapter.boardWeightageMarks} M)
              </strong>
            </div>

            <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all ${
                  chapter.chapterCompletionPercent >= 80
                    ? "bg-emerald-500"
                    : chapter.chapterCompletionPercent > 0
                    ? "bg-amber-500"
                    : "bg-rose-400"
                }`}
                style={{ width: `${Math.max(6, chapter.chapterCompletionPercent)}%` }}
              />
            </div>
          </div>

          <button
            type="button"
            onClick={handleChapterReview}
            className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-[#796AEF] hover:bg-indigo-700 text-white text-xs font-mono font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer active:scale-95 shadow-2xs whitespace-nowrap"
          >
            <Brain className="w-4 h-4 text-white shrink-0" />
            <span>{isEng ? "Review" : "दोहराएं"}</span>
          </button>
        </div>
      </div>

      {/* Subtopics Accordion Content */}
      {isExpanded && (
        <div className="px-3.5 sm:px-5 pb-3.5 pt-3 space-y-2.5 bg-slate-50/50 border-t border-slate-100">
          <div className="flex items-center justify-between text-[11px] font-mono text-slate-500 uppercase tracking-wider font-bold">
            <span className="flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5 text-[#796AEF]" />
              <span>{isEng ? "Subtopics" : "उप-विषय"}</span>
            </span>
            <span className="text-[10px] text-slate-400 lg:hidden">
              {isEng ? "Swipe →" : "स्वाइप →"}
            </span>
          </div>

          <div className="flex lg:grid lg:grid-cols-3 gap-2.5 overflow-x-auto snap-x pb-1 lg:pb-0 scrollbar-none">
            {chapter.subtopics.map((sub) => (
              <div key={sub.id} className="w-[86%] max-w-[275px] lg:w-auto lg:max-w-none shrink-0 snap-start flex">
                <SubtopicCard
                  subtopic={sub}
                  chapter={chapter}
                  isEng={isEng}
                  onDiscussWithCherry={onDiscussWithCherry}
                  onEnterClassroom={onEnterClassroom}
                />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
