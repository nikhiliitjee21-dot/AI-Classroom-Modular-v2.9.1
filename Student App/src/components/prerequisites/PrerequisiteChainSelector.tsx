/**
 * PrerequisiteChainSelector.tsx
 * Compact subject pills, search bar, and zero-overlap concept chain selector.
 */
import React from "react";
import { Search, Link, Unlink } from "lucide-react";
import { DiagnosedChain } from "./prerequisiteTypes";

interface PrerequisiteChainSelectorProps {
  isEng: boolean;
  selectedSubject: string;
  onSelectSubject: (subj: string) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  filteredChains: DiagnosedChain[];
  selectedChainId: string;
  onSelectChainId: (id: string) => void;
}

export const PrerequisiteChainSelector: React.FC<PrerequisiteChainSelectorProps> = ({
  isEng,
  selectedSubject,
  onSelectSubject,
  searchQuery,
  onSearchChange,
  filteredChains,
  selectedChainId,
  onSelectChainId,
}) => {
  const subjects = [
    { id: "all", label: isEng ? "All" : "सभी" },
    { id: "Mathematics", label: isEng ? "Maths" : "गणित" },
    { id: "Physics", label: isEng ? "Physics" : "भौतिकी" },
    { id: "Chemistry", label: isEng ? "Chemistry" : "रसायन" },
    { id: "Biology", label: isEng ? "Biology" : "जीव विज्ञान" },
  ];

  return (
    <div className="bg-white border border-slate-200/80 rounded-2xl p-3.5 sm:p-4 shadow-2xs space-y-3 text-left">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
          {subjects.map((subj) => (
            <button
              key={subj.id}
              type="button"
              onClick={() => onSelectSubject(subj.id)}
              className={`min-h-[34px] px-3 py-1 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer shrink-0 border ${
                selectedSubject === subj.id
                  ? "bg-[#796AEF] text-white border-[#796AEF] shadow-2xs"
                  : "bg-slate-50 text-slate-700 border-slate-200/80 hover:bg-slate-100"
              }`}
            >
              {subj.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-56">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={isEng ? "Search concept..." : "कॉन्सेप्ट खोजें..."}
            className="w-full min-h-[38px] pl-9 pr-3 py-1.5 rounded-xl text-xs bg-slate-50 border border-slate-200/80 focus:outline-none focus:ring-2 focus:ring-[#796AEF]/30 focus:border-[#796AEF] text-slate-900 font-medium placeholder:text-slate-400 transition-all"
          />
        </div>
      </div>

      <div className="space-y-2 pt-2 border-t border-slate-100">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-500">
            {isEng ? "Chains" : "चेन्स"} ({filteredChains.length})
          </span>
        </div>

        {filteredChains.length === 0 ? (
          <div className="py-5 px-4 text-center rounded-xl border border-dashed border-slate-200 bg-slate-50/50 space-y-2">
            <p className="text-xs font-semibold text-slate-500">
              {isEng ? "No chains match" : "कोई चेन नहीं मिली"}
            </p>
            <button
              type="button"
              onClick={() => {
                onSearchChange("");
                onSelectSubject("all");
              }}
              className="min-h-[36px] px-3.5 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-bold text-[#796AEF] hover:bg-slate-50 transition-colors cursor-pointer"
            >
              {isEng ? "Reset" : "रीसेट"}
            </button>
          </div>
        ) : (
          <div className="flex md:grid md:grid-cols-2 lg:grid-cols-3 gap-2.5 overflow-x-auto pb-1 md:pb-0 scrollbar-none">
            {filteredChains.map((chain) => {
              const isSelected = selectedChainId === chain.id;

              return (
                <button
                  key={chain.id}
                  type="button"
                  onClick={() => onSelectChainId(chain.id)}
                  className={`min-w-[215px] md:min-w-0 p-3 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between gap-2 shrink-0 ${
                    isSelected
                      ? "bg-indigo-50/80 text-slate-900 border-[#796AEF] shadow-2xs ring-1 ring-[#796AEF]/30"
                      : "bg-white hover:bg-slate-50 text-slate-800 border-slate-200/80 hover:border-indigo-300"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-md truncate ${
                        isSelected
                          ? "bg-[#796AEF] text-white"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {chain.subject} · Cl {chain.grade}
                    </span>

                    {chain.hasBrokenLink ? (
                      <span className="text-[10px] font-mono font-bold text-rose-700 bg-rose-50 border border-rose-200 px-1.5 py-0.5 rounded-md flex items-center gap-1 shrink-0">
                        <Unlink className="w-2.5 h-2.5 shrink-0" />
                        {isEng ? "Gap" : "गैप"}
                      </span>
                    ) : (
                      <span className="text-[10px] font-mono font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded-md flex items-center gap-1 shrink-0">
                        <Link className="w-2.5 h-2.5 shrink-0" />
                        {isEng ? "OK" : "ठीक"}
                      </span>
                    )}
                  </div>

                  <h4 className="text-xs font-bold text-slate-900 leading-snug line-clamp-1">
                    {!isEng && chain.hindiTargetConcept ? chain.hindiTargetConcept : chain.targetConcept}
                  </h4>

                  <div className="flex items-center justify-between text-[10px] font-mono text-slate-500 pt-1 border-t border-slate-100">
                    <span className="font-bold text-rose-600">
                      {chain.boardMarksAtRisk}M {isEng ? "Risk" : "अंक"}
                    </span>
                    <span className="font-bold text-[#796AEF]">
                      {chain.nodes.length} {isEng ? "Steps" : "चरण"} →
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
