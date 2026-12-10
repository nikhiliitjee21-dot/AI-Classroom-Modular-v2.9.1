/**
 * CurriculumBlindspotTracker.tsx
 * Modular orchestrator for Syllabus Radar, official board blueprints, marks locking, and blindspot tracking.
 * Mobile uses a 2-tab segmented shell + Horizontal Chapter Rail + Spotlight Chapter; desktop renders full list.
 */
import React, { useState } from "react";
import { Compass } from "lucide-react";
import { CurriculumBlindspotTrackerProps } from "../../../components/curriculum/curriculumTypes";
import { useCurriculumBlindspot } from "../../../components/curriculum/useCurriculumBlindspot";
import { CurriculumHeroBanner } from "../../../components/curriculum/CurriculumHeroBanner";
import { TopYieldBlindspotAlert } from "../../../components/curriculum/TopYieldBlindspotAlert";
import { CurriculumFiltersBar } from "../../../components/curriculum/CurriculumFiltersBar";
import { ChapterAccordionItem } from "../../../components/curriculum/ChapterAccordionItem";

export type { CurriculumBlindspotTrackerProps };

const shortSubject = (subj: string) => {
  const s = subj.toLowerCase();
  if (s.includes("math")) return "Maths";
  if (s.includes("chem")) return "Chem";
  if (s.includes("bio")) return "Bio";
  if (s.includes("phys")) return "Physics";
  return subj;
};

export const CurriculumBlindspotTracker: React.FC<CurriculumBlindspotTrackerProps> = ({
  studentGrade = 12,
  studentBoard = "CBSE",
  pastSessions = [],
  quizAttempts = [],
  snapshots = [],
  mediumOfLearning,
  isEnglish,
  onDiscussWithCherry,
  onEnterClassroom,
}) => {
  const isEng = isEnglish ?? (mediumOfLearning === "English");
  const [mobileTab, setMobileTab] = useState<"chapters" | "priority">("chapters");
  const [activeChapterId, setActiveChapterId] = useState<string>("");

  const {
    selectedBoard,
    selectedGrade,
    selectedSubject,
    setSelectedSubject,
    selectedStatusFilter,
    setSelectedStatusFilter,
    searchQuery,
    setSearchQuery,
    expandedChapterIds,
    toggleChapter,
    computedCurriculum,
    topYieldBlindspot,
  } = useCurriculumBlindspot({
    studentGrade,
    studentBoard,
    pastSessions,
    quizAttempts,
    snapshots,
  });

  const spotlightChapter =
    computedCurriculum.chapters.find((c) => c.id === activeChapterId) ||
    computedCurriculum.chapters[0];

  const emptyState = (
    <div className="p-6 text-center bg-white rounded-2xl border border-dashed border-slate-200/80 space-y-2.5">
      <Compass className="w-7 h-7 text-slate-300 mx-auto" />
      <h4 className="text-xs font-bold text-slate-700">
        {isEng ? "No chapters match" : "कोई अध्याय नहीं मिला"}
      </h4>
      <button
        type="button"
        onClick={() => {
          setSearchQuery("");
          setSelectedSubject("all");
          setSelectedStatusFilter("all");
        }}
        className="min-h-[38px] px-4 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-mono font-bold transition-all cursor-pointer"
      >
        {isEng ? "Reset" : "रीसेट"}
      </button>
    </div>
  );

  const filterBar = (
    <CurriculumFiltersBar
      searchQuery={searchQuery}
      setSearchQuery={setSearchQuery}
      selectedBoard={selectedBoard}
      selectedGrade={selectedGrade}
      selectedSubject={selectedSubject}
      setSelectedSubject={setSelectedSubject}
      selectedStatusFilter={selectedStatusFilter}
      setSelectedStatusFilter={setSelectedStatusFilter}
      computedCurriculum={computedCurriculum}
      isEng={isEng}
    />
  );

  return (
    <div className="space-y-2.5 sm:space-y-4 animate-fade-in text-left w-full max-w-full overflow-hidden">
      <CurriculumHeroBanner
        selectedBoard={selectedBoard}
        selectedGrade={selectedGrade}
        computedCurriculum={computedCurriculum}
        isEng={isEng}
      />

      {/* Mobile Zero-Scroll Shell */}
      <div className="lg:hidden space-y-2.5">
        {topYieldBlindspot && (
          <div className="grid grid-cols-2 gap-1 bg-white border border-slate-200/80 p-1 rounded-xl shadow-2xs">
            <button
              type="button"
              onClick={() => setMobileTab("chapters")}
              className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                mobileTab === "chapters"
                  ? "bg-[#796AEF] text-white shadow-2xs"
                  : "text-slate-600 hover:bg-slate-50"
              }`}
            >
              {isEng
                ? `Chapters (${computedCurriculum.chapters.length})`
                : `अध्याय (${computedCurriculum.chapters.length})`}
            </button>
            <button
              type="button"
              onClick={() => setMobileTab("priority")}
              className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                mobileTab === "priority"
                  ? "bg-[#796AEF] text-white shadow-2xs"
                  : "text-slate-600 hover:bg-slate-50"
              }`}
            >
              {isEng ? "Priority 1" : "प्राथमिकता"}
            </button>
          </div>
        )}

        {mobileTab === "priority" && topYieldBlindspot ? (
          <TopYieldBlindspotAlert
            topYieldBlindspot={topYieldBlindspot}
            isEng={isEng}
            onDiscussWithCherry={onDiscussWithCherry}
            onEnterClassroom={onEnterClassroom}
          />
        ) : (
          <div className="space-y-2.5">
            {filterBar}

            {computedCurriculum.chapters.length > 0 && spotlightChapter ? (
              <>
                {/* Horizontal Chapter Selector Rail */}
                <div className="flex gap-2 overflow-x-auto snap-x pb-1 scrollbar-none">
                  {computedCurriculum.chapters.map((ch) => {
                    const isSelected = ch.id === spotlightChapter.id;
                    return (
                      <button
                        key={ch.id}
                        type="button"
                        onClick={() => setActiveChapterId(ch.id)}
                        className={`min-w-[138px] max-w-[155px] shrink-0 snap-start p-2.5 rounded-xl border text-left transition-all cursor-pointer space-y-1.5 ${
                          isSelected
                            ? "bg-indigo-50/90 border-[#796AEF] ring-1 ring-[#796AEF]/30 shadow-2xs"
                            : "bg-white border-slate-200/80 hover:bg-slate-50"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1 text-[10px] font-mono font-bold">
                          <span className={isSelected ? "text-[#796AEF]" : "text-slate-500"}>
                            Ch {ch.chapterNumber} · {shortSubject(ch.subject)}
                          </span>
                          <span className="text-amber-700">{ch.boardWeightageMarks}M</span>
                        </div>
                        <div className="text-[11px] font-bold text-slate-900 line-clamp-1">
                          {!isEng && ch.hindiTitle ? ch.hindiTitle : ch.title}
                        </div>
                        <div className="w-full bg-slate-100 h-1 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              ch.chapterCompletionPercent >= 80
                                ? "bg-emerald-500"
                                : ch.chapterCompletionPercent > 0
                                ? "bg-amber-500"
                                : "bg-rose-400"
                            }`}
                            style={{ width: `${Math.max(8, ch.chapterCompletionPercent)}%` }}
                          />
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Active Spotlight Chapter (Auto-Expanded) */}
                <ChapterAccordionItem
                  key={spotlightChapter.id}
                  chapter={spotlightChapter}
                  isExpanded={true}
                  isSpotlight={true}
                  onToggle={() => {}}
                  isEng={isEng}
                  onDiscussWithCherry={onDiscussWithCherry}
                  onEnterClassroom={onEnterClassroom}
                />
              </>
            ) : (
              emptyState
            )}
          </div>
        )}
      </div>

      {/* Desktop Full Layout */}
      <div className="hidden lg:block space-y-4">
        {topYieldBlindspot && (
          <TopYieldBlindspotAlert
            topYieldBlindspot={topYieldBlindspot}
            isEng={isEng}
            onDiscussWithCherry={onDiscussWithCherry}
            onEnterClassroom={onEnterClassroom}
          />
        )}
        {filterBar}
        <div className="space-y-3">
          {computedCurriculum.chapters.length > 0
            ? computedCurriculum.chapters.map((ch) => (
                <ChapterAccordionItem
                  key={ch.id}
                  chapter={ch}
                  isExpanded={expandedChapterIds[ch.id] ?? false}
                  onToggle={() => toggleChapter(ch.id)}
                  isEng={isEng}
                  onDiscussWithCherry={onDiscussWithCherry}
                  onEnterClassroom={onEnterClassroom}
                />
              ))
            : emptyState}
        </div>
      </div>
    </div>
  );
};

export default CurriculumBlindspotTracker;
