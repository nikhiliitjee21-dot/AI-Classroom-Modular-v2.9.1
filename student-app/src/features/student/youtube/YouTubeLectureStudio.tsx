import React, { useMemo, useState } from "react";
import { Youtube, Sparkles, Link2, Loader2, PlayCircle, RotateCcw, PauseCircle, ListVideo, FileText } from "lucide-react";
import { apiFetch } from "../../../utils/apiConfig";
import { YouTubePlayerEmbed } from "./YouTubePlayerEmbed";
import { YouTubeStudyToolsTabs } from "./YouTubeStudyToolsTabs";
import { YouTubeDoubtDrawer } from "./YouTubeDoubtDrawer";

export interface YoutubeChapter {
  title: string;
  startSec: number;
  timestampLabel: string;
  summary: string;
}

export interface YoutubeLectureAnalysis {
  videoId: string;
  title: string;
  authorName: string;
  thumbnailUrl: string;
  hasCaptions: boolean;
  summary: string;
  keyTakeaways: string[];
  chapters: YoutubeChapter[];
}

interface YouTubeLectureStudioProps {
  studentName?: string;
  grade?: string;
  subject?: string;
  addToast?: (msg: string, type: "success" | "error" | "info") => void;
  onExplainOnWhiteboard?: (whiteboardPrompt: string, screenshotBase64?: string | null) => void;
  onClose?: () => void;
}

function extractYoutubeId(urlOrId: string): string | null {
  const trimmed = (urlOrId || "").trim();
  if (!trimmed) return null;
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed;
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/shorts\/|youtube\.com\/live\/)([a-zA-Z0-9_-]{11})/,
    /[?&]v=([a-zA-Z0-9_-]{11})/,
  ];
  for (const pattern of patterns) {
    const match = trimmed.match(pattern);
    if (match?.[1]) return match[1];
  }
  return null;
}

export const YouTubeLectureStudio: React.FC<YouTubeLectureStudioProps> = ({
  subject = "Science",
  addToast,
  onExplainOnWhiteboard,
  onClose,
}) => {
  const [urlInput, setUrlInput] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<YoutubeLectureAnalysis | null>(null);
  const [currentTimeSec, setCurrentTimeSec] = useState(0);
  const [seekRequest, setSeekRequest] = useState<{ sec: number; nonce: number } | null>(null);
  const [isDoubtOpen, setIsDoubtOpen] = useState(false);
  const [lockedDoubtSec, setLockedDoubtSec] = useState(0);

  const previewVideoId = useMemo(() => extractYoutubeId(urlInput), [urlInput]);

  const handleStartLecture = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!previewVideoId) {
      addToast?.("Please paste a valid YouTube lecture link.", "error");
      return;
    }

    setIsAnalyzing(true);
    try {
      const res = await apiFetch("/api/youtube/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: urlInput.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || "Failed to load YouTube lecture.");
      }
      setAnalysis(data);
      addToast?.("Interactive YouTube Lecture ready!", "success");
    } catch (err: any) {
      addToast?.(err?.message || "Could not analyze this YouTube video.", "error");
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="absolute inset-0 z-40 bg-slate-50 overflow-y-auto text-left">
      {/* Sticky Mobile Header */}
      <div className="sticky top-0 z-20 bg-white/95 backdrop-blur-md border-b border-slate-200/80 px-4 py-3">
        <div className="flex items-center justify-between gap-2.5">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-[#796AEF] shrink-0">
              <Youtube className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm sm:text-base font-bold text-slate-900 truncate">
                YouTube Lecture AI Studio
              </h3>
              <p className="text-[11px] text-slate-500 truncate">
                {subject} • Pause at any timestamp &amp; ask Cherry Ma&apos;am
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {analysis && (
              <button
                type="button"
                onClick={() => setAnalysis(null)}
                className="text-xs font-semibold text-[#796AEF] bg-indigo-50 hover:bg-indigo-100 px-3 py-1.5 rounded-xl border border-indigo-100 flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Change Video</span>
              </button>
            )}
            {onClose && (
              <button
                type="button"
                onClick={onClose}
                className="text-xs font-semibold text-slate-600 hover:text-slate-900 bg-white px-3 py-1.5 rounded-xl border border-slate-200 cursor-pointer"
              >
                Back
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main Mobile-First Workspace */}
      <div className="p-3.5 space-y-4">
        <div className="bg-white border border-slate-200/90 rounded-2xl p-4 shadow-xs space-y-4">

      {/* Phase 5: Landing & URL Input Screen */}
      {!analysis ? (
        <form onSubmit={handleStartLecture} className="space-y-4">
          <div className="bg-slate-50/80 border border-slate-200/80 rounded-2xl p-4 space-y-3">
            <label className="block text-xs font-bold text-slate-700">
              Paste YouTube Lecture Link
            </label>
            <div className="flex flex-col gap-2.5">
              <div className="relative w-full">
                <Link2 className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={urlInput}
                  onChange={(e) => setUrlInput(e.target.value)}
                  placeholder="https://www.youtube.com/watch?v=... or youtu.be/..."
                  className="w-full pl-10 pr-3.5 py-2.5 text-xs sm:text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#796AEF]/25 focus:border-[#796AEF] text-slate-800"
                />
              </div>
              <button
                type="submit"
                disabled={isAnalyzing || !previewVideoId}
                className="px-4 py-2.5 rounded-xl bg-[#796AEF] hover:bg-[#6757E8] disabled:opacity-50 text-white text-xs sm:text-sm font-bold flex items-center justify-center gap-2 shadow-xs cursor-pointer transition-all shrink-0"
              >
                {isAnalyzing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Analyzing Lecture...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>Start Interactive Lecture</span>
                  </>
                )}
              </button>
            </div>
            <p className="text-[11px] text-slate-500">
              Supports standard YouTube videos, Shorts, and Live lectures.
            </p>
          </div>

          {/* Live Thumbnail Preview Card */}
          {previewVideoId && (
            <div className="flex items-center gap-3.5 p-3 bg-indigo-50/50 border border-indigo-100 rounded-2xl">
              <div className="relative w-28 h-16 rounded-xl overflow-hidden bg-slate-900 shrink-0">
                <img
                  src={`https://img.youtube.com/vi/${previewVideoId}/hqdefault.jpg`}
                  alt="YouTube lecture preview"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-black/25 flex items-center justify-center">
                  <PlayCircle className="w-6 h-6 text-white" />
                </div>
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#796AEF]">
                  Valid Lecture Detected
                </p>
                <p className="text-xs font-semibold text-slate-700 truncate">
                  Video ID: {previewVideoId}
                </p>
                <p className="text-[11px] text-slate-500">
                  Click &quot;Start Interactive Lecture&quot; to load chapters &amp; Cherry Ma&apos;am doubt solver.
                </p>
              </div>
            </div>
          )}

          {/* Premium Feature Highlights */}
          <div className="space-y-2 pt-1">
            <div className="p-3 rounded-2xl bg-white border border-slate-200/80 shadow-2xs flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-[#796AEF] shrink-0">
                <PauseCircle className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-slate-900">Pause &amp; Ask Cherry</p>
                <p className="text-[11px] text-slate-500 truncate">
                  Chat, Voice, or Whiteboard doubts at any timestamp
                </p>
              </div>
            </div>
            <div className="p-3 rounded-2xl bg-white border border-slate-200/80 shadow-2xs flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-[#796AEF] shrink-0">
                <ListVideo className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-slate-900">Smart Chapters &amp; Summary</p>
                <p className="text-[11px] text-slate-500 truncate">
                  Jump to any topic with 1-click timestamps
                </p>
              </div>
            </div>
            <div className="p-3 rounded-2xl bg-white border border-slate-200/80 shadow-2xs flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-[#796AEF] shrink-0">
                <FileText className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-slate-900">Quiz, Cheat Sheet &amp; PDF Notes</p>
                <p className="text-[11px] text-slate-500 truncate">
                  Instant MCQs &amp; downloadable revision notes
                </p>
              </div>
            </div>
          </div>
        </form>
      ) : (
        <div className="space-y-4">
          <YouTubePlayerEmbed
            videoId={analysis.videoId}
            currentTimeSec={currentTimeSec}
            onTimeUpdate={setCurrentTimeSec}
            seekRequest={seekRequest}
            onPauseAndAsk={(ts) => {
              setCurrentTimeSec(ts);
              setLockedDoubtSec(ts);
              setIsDoubtOpen(true);
            }}
          />
          <YouTubeDoubtDrawer
            videoId={analysis.videoId}
            videoTitle={analysis.title}
            authorName={analysis.authorName}
            videoSummary={analysis.summary}
            timestampSec={lockedDoubtSec}
            isOpen={isDoubtOpen}
            onClose={() => setIsDoubtOpen(false)}
            onExplainOnWhiteboard={onExplainOnWhiteboard}
            addToast={addToast}
          />
          <YouTubeStudyToolsTabs
            analysis={analysis}
            currentTimeSec={currentTimeSec}
            onSeek={(sec) => setSeekRequest({ sec, nonce: Date.now() })}
            addToast={addToast}
          />
        </div>
      )}
        </div>
      </div>
    </div>
  );
};

export default YouTubeLectureStudio;
