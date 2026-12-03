/**
 * TopYieldBlindspotAlert.tsx
 * Compact, minimum-text Priority 1 blindspot alert card.
 */
import React from "react";
import { AlertTriangle, Sparkles } from "lucide-react";
import { TopYieldBlindspot } from "./curriculumTypes";

interface TopYieldBlindspotAlertProps {
  topYieldBlindspot: TopYieldBlindspot;
  isEng: boolean;
  onDiscussWithCherry?: (params: {
    topic: string;
    subject: string;
    conceptTested?: string;
    hint?: string;
    question?: string;
  }) => void;
  onEnterClassroom?: () => void;
}

export const TopYieldBlindspotAlert: React.FC<TopYieldBlindspotAlertProps> = ({
  topYieldBlindspot,
  isEng,
  onDiscussWithCherry,
  onEnterClassroom,
}) => {
  const { chapter, subtopic } = topYieldBlindspot;

  const handleLaunch = () => {
    if (onDiscussWithCherry) {
      onDiscussWithCherry({
        topic: subtopic.title,
        subject: chapter.subject,
        conceptTested: subtopic.title,
        hint: subtopic.coreTakeaway,
        question: `Cherry Ma'am, let's cover this crucial board exam blindspot: "${subtopic.title}" from ${chapter.title} step-by-step on the blackboard!`,
      });
    } else if (onEnterClassroom) {
      onEnterClassroom();
    }
  };

  return (
    <div className="bg-white border border-rose-200/80 rounded-2xl p-3.5 sm:p-4 text-slate-900 shadow-2xs space-y-2.5 text-left">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[10px] font-mono font-bold uppercase tracking-wider bg-rose-50 text-rose-700 px-2 py-0.5 rounded-md border border-rose-200/80 inline-flex items-center gap-1">
          <AlertTriangle className="w-3 h-3 shrink-0" />
          <span>{isEng ? "Priority 1" : "प्राथमिकता 1"}</span>
        </span>
        <span className="text-[10px] font-mono font-bold text-amber-800 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200/80">
          +{chapter.boardWeightageMarks}M
        </span>
      </div>

      <div className="space-y-1">
        <h4 className="text-xs sm:text-sm font-black text-slate-900 leading-snug">
          {!isEng && chapter.hindiTitle ? chapter.hindiTitle : chapter.title}{" "}
          <span className="text-[#796AEF]">· {subtopic.title}</span>
        </h4>
        <p className="text-[11px] text-slate-600 leading-snug line-clamp-2">
          {(isEng ? subtopic.coreTakeaway : subtopic.hindiCoreTakeaway) || subtopic.coreTakeaway}
        </p>
      </div>

      <button
        type="button"
        onClick={handleLaunch}
        className="w-full min-h-[40px] px-4 py-2 rounded-xl bg-[#796AEF] hover:bg-indigo-700 active:scale-[0.98] text-white text-xs font-bold transition-all flex items-center justify-center gap-1.5 shadow-2xs cursor-pointer"
      >
        <Sparkles className="w-3.5 h-3.5 text-amber-300 shrink-0" />
        <span>{isEng ? "Fix with Cherry" : "चेरी के साथ ठीक करें"}</span>
      </button>
    </div>
  );
};
