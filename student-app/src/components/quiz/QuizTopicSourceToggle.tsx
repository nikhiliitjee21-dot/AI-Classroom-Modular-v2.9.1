import React from "react";
import { Zap, UploadCloud, Target } from "lucide-react";

export type QuizTopicSource = "syllabus" | "upload" | "planner";

interface QuizTopicSourceToggleProps {
  topicSource: QuizTopicSource;
  onSourceChange: (source: QuizTopicSource) => void;
  hasCustomUpload?: boolean;
  plannerTaskCount?: number;
}

export const QuizTopicSourceToggle: React.FC<QuizTopicSourceToggleProps> = ({
  topicSource,
  onSourceChange,
  hasCustomUpload = false,
  plannerTaskCount = 0,
}) => {
  const tabs: Array<{
    id: QuizTopicSource;
    label: string;
    icon: React.ReactNode;
    badge?: string | number;
  }> = [
    { id: "syllabus", label: "Drill", icon: <Zap className="w-3.5 h-3.5" /> },
    {
      id: "upload",
      label: "Upload",
      icon: <UploadCloud className="w-3.5 h-3.5" />,
      badge: hasCustomUpload ? "•" : undefined,
    },
    {
      id: "planner",
      label: "Plan",
      icon: <Target className="w-3.5 h-3.5" />,
      badge: plannerTaskCount > 0 ? plannerTaskCount : undefined,
    },
  ];

  return (
    <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-xl border border-slate-200/70 select-none">
      {tabs.map((tab) => {
        const isActive = topicSource === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onSourceChange(tab.id)}
            className={`min-h-[40px] px-2 py-1.5 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer active:scale-[0.98] ${
              isActive
                ? "bg-white text-[#796AEF] shadow-2xs ring-1 ring-slate-200/80"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            {tab.icon}
            <span>{tab.label}</span>
            {tab.badge !== undefined && (
              <span
                className={`text-[10px] font-mono px-1.5 py-0.2 rounded-full ${
                  tab.id === "upload"
                    ? "bg-emerald-500 text-white"
                    : isActive
                    ? "bg-indigo-50 text-[#796AEF]"
                    : "bg-slate-200 text-slate-700"
                }`}
              >
                {tab.badge}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
};

export default QuizTopicSourceToggle;
