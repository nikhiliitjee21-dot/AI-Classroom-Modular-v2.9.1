/**
 * PrerequisiteDagPipeline.tsx
 * Clean, mobile-first Dependency Pipeline displaying root-to-target steps with minimal text.
 */
import React from "react";
import { GitFork, Sparkles, AlertTriangle, CheckCircle2, CircleDashed } from "lucide-react";
import katex from "katex";
import { DiagnosedChain, PrerequisiteNode } from "./prerequisiteTypes";

interface PrerequisiteDagPipelineProps {
  activeChain: DiagnosedChain;
  isEng: boolean;
  onSelectNode: (node: PrerequisiteNode) => void;
  onDiscussWithCherry?: (params: {
    topic: string;
    subject: string;
    conceptTested?: string;
    hint?: string;
    question?: string;
  }) => void;
  onEnterClassroom?: () => void;
}

export const PrerequisiteDagPipeline: React.FC<PrerequisiteDagPipelineProps> = ({
  activeChain,
  isEng,
  onSelectNode,
  onDiscussWithCherry,
  onEnterClassroom,
}) => {
  const renderFormula = (formula?: string) => {
    if (!formula) return null;
    try {
      return (
        <span
          dangerouslySetInnerHTML={{
            __html: katex.renderToString(formula, { displayMode: false, throwOnError: false }),
          }}
        />
      );
    } catch {
      return <span>{formula}</span>;
    }
  };

  const launchNodeWithCherry = (node: PrerequisiteNode, question: string) => {
    if (onDiscussWithCherry) {
      onDiscussWithCherry({
        topic: node.title,
        subject: activeChain.subject,
        conceptTested: node.title,
        hint: !isEng && node.hindiCommonTrap ? node.hindiCommonTrap : node.commonTrap,
        question,
      });
    } else if (onEnterClassroom) {
      onEnterClassroom();
    }
  };

  const handleLaunchRootRepair = () => {
    const rootNode = activeChain.rootCauseNode;
    launchNodeWithCherry(
      rootNode,
      `Cherry Ma'am, let's fix my prerequisite foundation gap in "${rootNode.title}" (Class ${rootNode.gradeLevel}) so I can master "${activeChain.targetConcept}" on the chalkboard!`
    );
  };

  return (
    <div className="bg-white border border-slate-200/80 rounded-2xl p-3.5 sm:p-5 shadow-2xs space-y-3.5 text-left">
      {/* Header for Active Chain */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-3 border-b border-slate-100">
        <div className="space-y-1.5 w-full lg:flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider bg-indigo-50 text-indigo-800 border border-indigo-200 px-2 py-0.5 rounded-md whitespace-nowrap">
              {activeChain.subject} · Cl {activeChain.grade}
            </span>
            <span className="text-[10px] font-mono font-bold bg-amber-50 text-amber-800 border border-amber-200 px-2 py-0.5 rounded-md truncate max-w-[180px] sm:max-w-none">
              {!isEng && activeChain.hindiChapterName ? activeChain.hindiChapterName : activeChain.chapterName}
            </span>
            <span className="text-[10px] font-mono font-bold bg-rose-50 text-rose-700 border border-rose-200 px-2 py-0.5 rounded-md whitespace-nowrap">
              -{activeChain.boardMarksAtRisk}M
            </span>
          </div>

          <h3 className="text-sm sm:text-base font-black text-slate-900 tracking-tight break-words leading-snug">
            {!isEng && activeChain.hindiTargetConcept ? activeChain.hindiTargetConcept : activeChain.targetConcept}
          </h3>
        </div>

        <button
          type="button"
          onClick={handleLaunchRootRepair}
          className="min-h-[42px] w-full lg:w-auto px-4 py-2 rounded-xl bg-[#796AEF] hover:bg-indigo-700 text-white text-xs font-mono font-bold transition-all flex items-center justify-center gap-1.5 shadow-2xs shrink-0 cursor-pointer active:scale-95 whitespace-nowrap"
        >
          <Sparkles className="w-3.5 h-3.5 text-white shrink-0" />
          <span>{isEng ? "Fix Root Gap" : "रूट गैप ठीक करें"}</span>
        </button>
      </div>

      {/* Interactive Dependency Pipeline */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between text-xs font-mono">
          <span className="font-bold flex items-center gap-1.5 text-slate-800">
            <GitFork className="w-3.5 h-3.5 text-[#796AEF] shrink-0" />
            <span>{isEng ? "Pipeline" : "पाइपलाइन"}</span>
          </span>
          <span className="text-[10px] text-slate-400">
            {isEng ? "Tap step for details" : "विवरण के लिए टैप करें"}
          </span>
        </div>

        <div className="flex md:grid md:grid-cols-2 lg:grid-cols-3 gap-2.5 overflow-x-auto snap-x pb-1 md:pb-0 scrollbar-none">
          {activeChain.nodes.map((node, index) => {
            const isRoot = node.type === "root_foundation";
            const isBridge = node.type === "bridge_concept";
            const isBroken = node.diagnosedStatus === "broken";
            const isSolid = node.diagnosedStatus === "solid";

            const roleLabel = isRoot
              ? isEng
                ? `Foundation · Cl ${node.gradeLevel}`
                : `नींव · कक्षा ${node.gradeLevel}`
              : isBridge
              ? isEng
                ? `Bridge · Cl ${node.gradeLevel}`
                : `सेतु · कक्षा ${node.gradeLevel}`
              : isEng
              ? "Target"
              : "लक्ष्य";

            return (
              <div
                key={node.id}
                onClick={() => onSelectNode(node)}
                className={`min-w-[235px] md:min-w-0 shrink-0 snap-start p-3 sm:p-3.5 rounded-xl border transition-all cursor-pointer flex flex-col justify-between gap-2.5 group ${
                  isBroken
                    ? "bg-white border-rose-200 hover:border-rose-400"
                    : isSolid
                    ? "bg-white border-emerald-200 hover:border-emerald-400"
                    : "bg-white border-amber-200 hover:border-amber-400"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-indigo-50 text-[#796AEF] border border-indigo-200/70 whitespace-nowrap">
                    {index + 1}. {roleLabel}
                  </span>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {typeof node.accuracyPercent === "number" && (
                      <span className="text-[10px] font-mono font-bold text-slate-600">
                        {node.accuracyPercent}%
                      </span>
                    )}
                    <span
                      className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded-md flex items-center gap-1 ${
                        isBroken
                          ? "bg-rose-50 text-rose-700"
                          : isSolid
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-amber-50 text-amber-700"
                      }`}
                    >
                      {isBroken ? (
                        <AlertTriangle className="w-3 h-3 shrink-0" />
                      ) : isSolid ? (
                        <CheckCircle2 className="w-3 h-3 shrink-0" />
                      ) : (
                        <CircleDashed className="w-3 h-3 shrink-0" />
                      )}
                      <span>
                        {isBroken
                          ? isEng
                            ? "Broken"
                            : "टूटी"
                          : isSolid
                          ? isEng
                            ? "Solid"
                            : "मजबूत"
                          : isEng
                          ? "Shaky"
                          : "कमजोर"}
                      </span>
                    </span>
                  </div>
                </div>

                <h4 className="text-xs sm:text-sm font-bold text-slate-900 leading-snug group-hover:text-[#796AEF] transition-colors line-clamp-2">
                  {!isEng && node.hindiTitle ? node.hindiTitle : node.title}
                </h4>

                {node.keyFormula && (
                  <div className="px-2.5 py-1.5 bg-slate-50 border border-slate-200/70 rounded-lg font-mono text-[10.5px] text-slate-800 text-center overflow-x-auto">
                    {renderFormula(node.keyFormula)}
                  </div>
                )}

                <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-slate-100">
                  <span className="text-[10px] font-mono font-semibold text-slate-400 group-hover:text-[#796AEF] transition-colors">
                    {isEng ? "Details →" : "विवरण →"}
                  </span>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      launchNodeWithCherry(
                        node,
                        `Cherry Ma'am, please explain "${node.title}" (Class ${node.gradeLevel}) on the digital chalkboard!`
                      );
                    }}
                    className="min-h-[34px] px-3 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-[#796AEF] font-mono text-[11px] font-bold transition-all flex items-center gap-1 border border-indigo-200/80 cursor-pointer active:scale-95"
                  >
                    <Sparkles className="w-3 h-3 shrink-0" />
                    <span>{isEng ? "Practice" : "अभ्यास"}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
