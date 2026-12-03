/**
 * PrerequisiteGapFinder.tsx
 * Thin Core Orchestrator for Multi-Year Cognitive Prerequisite Gap Finder.
 * Mobile uses a 2-tab segmented shell (Pipeline | Chains); desktop renders both.
 */
import React, { useState } from "react";
import {
  PrerequisiteGapFinderProps,
  PrerequisiteNode,
  ConceptDependencyChain,
} from "../../../components/prerequisites/prerequisiteTypes";
import { usePrerequisiteDiagnosis } from "../../../components/prerequisites/usePrerequisiteDiagnosis";
import { PrerequisiteHeroHeader } from "../../../components/prerequisites/PrerequisiteHeroHeader";
import { PrerequisiteChainSelector } from "../../../components/prerequisites/PrerequisiteChainSelector";
import { PrerequisiteDagPipeline } from "../../../components/prerequisites/PrerequisiteDagPipeline";
import { PrerequisiteNodeModal } from "../../../components/prerequisites/PrerequisiteNodeModal";

export type { PrerequisiteGapFinderProps, PrerequisiteNode, ConceptDependencyChain };

export const PrerequisiteGapFinder: React.FC<PrerequisiteGapFinderProps> = ({
  pastSessions = [],
  quizAttempts = [],
  snapshots = [],
  mediumOfLearning,
  isEnglish,
  onDiscussWithCherry,
  onEnterClassroom,
}) => {
  const isEng = isEnglish ?? (mediumOfLearning === "English");
  const [mobileTab, setMobileTab] = useState<"pipeline" | "chains">("pipeline");

  const {
    selectedSubject,
    setSelectedSubject,
    searchQuery,
    setSearchQuery,
    selectedChainId,
    setSelectedChainId,
    activeDiagnosticModalNode,
    setActiveDiagnosticModalNode,
    filteredChains,
    activeChain,
    totalBrokenLinks,
    totalShakyBridges,
    totalSolidRoots,
    isRealTelemetry,
    totalQuestionsTested,
  } = usePrerequisiteDiagnosis({ pastSessions, quizAttempts, snapshots });

  const handleSelectChainMobile = (id: string) => {
    setSelectedChainId(id);
    setMobileTab("pipeline");
  };

  return (
    <div className="space-y-2.5 sm:space-y-4 animate-fade-in text-left w-full max-w-full overflow-hidden">
      <PrerequisiteHeroHeader
        isEng={isEng}
        totalBrokenLinks={totalBrokenLinks}
        totalShakyBridges={totalShakyBridges}
        totalSolidRoots={totalSolidRoots}
        isRealTelemetry={isRealTelemetry}
        totalQuestionsTested={totalQuestionsTested}
      />

      {/* Mobile Zero-Scroll 2-Tab Shell */}
      <div className="lg:hidden space-y-2.5">
        <div className="grid grid-cols-2 gap-1 bg-white border border-slate-200/80 p-1 rounded-xl shadow-2xs">
          <button
            type="button"
            onClick={() => setMobileTab("pipeline")}
            className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              mobileTab === "pipeline"
                ? "bg-[#796AEF] text-white shadow-2xs"
                : "text-slate-600 hover:bg-slate-50"
            }`}
          >
            {isEng ? "Pipeline" : "पाइपलाइन"}
          </button>
          <button
            type="button"
            onClick={() => setMobileTab("chains")}
            className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              mobileTab === "chains"
                ? "bg-[#796AEF] text-white shadow-2xs"
                : "text-slate-600 hover:bg-slate-50"
            }`}
          >
            {isEng ? `Chains (${filteredChains.length})` : `चेन्स (${filteredChains.length})`}
          </button>
        </div>

        {mobileTab === "chains" ? (
          <PrerequisiteChainSelector
            isEng={isEng}
            selectedSubject={selectedSubject}
            onSelectSubject={setSelectedSubject}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            filteredChains={filteredChains}
            selectedChainId={selectedChainId}
            onSelectChainId={handleSelectChainMobile}
          />
        ) : (
          activeChain && (
            <PrerequisiteDagPipeline
              activeChain={activeChain}
              isEng={isEng}
              onSelectNode={setActiveDiagnosticModalNode}
              onDiscussWithCherry={onDiscussWithCherry}
              onEnterClassroom={onEnterClassroom}
            />
          )
        )}
      </div>

      {/* Desktop Full Layout */}
      <div className="hidden lg:block space-y-4">
        <PrerequisiteChainSelector
          isEng={isEng}
          selectedSubject={selectedSubject}
          onSelectSubject={setSelectedSubject}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          filteredChains={filteredChains}
          selectedChainId={selectedChainId}
          onSelectChainId={setSelectedChainId}
        />
        {activeChain && (
          <PrerequisiteDagPipeline
            activeChain={activeChain}
            isEng={isEng}
            onSelectNode={setActiveDiagnosticModalNode}
            onDiscussWithCherry={onDiscussWithCherry}
            onEnterClassroom={onEnterClassroom}
          />
        )}
      </div>

      <PrerequisiteNodeModal
        node={activeDiagnosticModalNode}
        onClose={() => setActiveDiagnosticModalNode(null)}
        isEng={isEng}
        onDiscussWithCherry={onDiscussWithCherry}
        onEnterClassroom={onEnterClassroom}
      />
    </div>
  );
};

export default PrerequisiteGapFinder;
