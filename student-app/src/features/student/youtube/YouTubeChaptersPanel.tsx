import React from "react";
import { BookOpen, Clock, CheckCircle2 } from "lucide-react";
import type { YoutubeLectureAnalysis } from "./YouTubeLectureStudio";

interface YouTubeChaptersPanelProps {
  analysis: YoutubeLectureAnalysis;
  currentTimeSec: number;
  onSeek: (sec: number) => void;
}

export const YouTubeChaptersPanel: React.FC<YouTubeChaptersPanelProps> = ({
  analysis,
  currentTimeSec,
  onSeek,
}) => {
  const activeChapterIndex = analysis.chapters.reduce((activeIdx, ch, idx) => {
    return currentTimeSec >= ch.startSec ? idx : activeIdx;
  }, 0);

  return (
    <div className="space-y-4">
      {/* Smart Summary & Key Takeaways */}
      <div className="p-4 rounded-2xl bg-slate-50/90 border border-slate-200/80 space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div className="space-y-0.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#796AEF] flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5" />
              <span>Smart Lecture Summary</span>
            </p>
            <h4 className="text-sm font-bold text-slate-900">{analysis.title}</h4>
            {analysis.authorName && (
              <p className="text-[11px] text-slate-500">By {analysis.authorName}</p>
            )}
          </div>
          <span
            className={`shrink-0 text-[10px] font-bold px-2 py-0.5 rounded-full border ${
              analysis.hasCaptions
                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                : "bg-amber-50 text-amber-700 border-amber-200"
            }`}
          >
            {analysis.hasCaptions ? "AI Video Sync" : "No Captions"}
          </span>
        </div>

        <p className="text-xs text-slate-700 leading-relaxed">{analysis.summary}</p>

        {analysis.keyTakeaways.length > 0 && (
          <div className="pt-1 space-y-1.5">
            <p className="text-[11px] font-bold text-slate-700">Key Takeaways:</p>
            <ul className="space-y-1">
              {analysis.keyTakeaways.map((point, idx) => (
                <li key={idx} className="flex items-start gap-2 text-xs text-slate-600">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#796AEF] shrink-0 mt-0.5" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Clickable Chapter-wise Breakdown */}
      <div className="space-y-2">
        <p className="text-[11px] font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5 px-0.5">
          <Clock className="w-3.5 h-3.5 text-[#796AEF]" />
          <span>Chapter-wise Breakdown ({analysis.chapters.length})</span>
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {analysis.chapters.map((chapter, idx) => {
            const isCurrent = idx === activeChapterIndex;
            return (
              <button
                key={`${chapter.startSec}-${idx}`}
                type="button"
                onClick={() => onSeek(chapter.startSec)}
                className={`text-left p-3 rounded-2xl border transition-all cursor-pointer flex items-start gap-2.5 ${
                  isCurrent
                    ? "bg-indigo-50/70 border-[#796AEF]/40 ring-1 ring-[#796AEF]/20"
                    : "bg-white border-slate-200/80 hover:border-indigo-200"
                }`}
              >
                <span
                  className={`shrink-0 text-[11px] font-bold px-2 py-0.5 rounded-lg tabular-nums ${
                    isCurrent
                      ? "bg-[#796AEF] text-white"
                      : "bg-slate-100 text-slate-700"
                  }`}
                >
                  {chapter.timestampLabel}
                </span>
                <div className="min-w-0 space-y-0.5">
                  <p className="text-xs font-bold text-slate-900 truncate">
                    {chapter.title}
                  </p>
                  {chapter.summary && (
                    <p className="text-[11px] text-slate-500 line-clamp-2">
                      {chapter.summary}
                    </p>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
