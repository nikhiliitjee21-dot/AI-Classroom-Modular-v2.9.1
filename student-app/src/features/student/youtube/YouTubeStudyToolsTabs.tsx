import React, { useState } from "react";
import { BookOpen, HelpCircle, Zap, Loader2, CheckCircle2, XCircle, AlertTriangle, Download } from "lucide-react";
import type { YoutubeLectureAnalysis } from "./YouTubeLectureStudio";
import { YouTubeChaptersPanel } from "./YouTubeChaptersPanel";

interface YoutubeQuizQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

interface YoutubeCheatSheet {
  title: string;
  formulasAndDefinitions: string[];
  quickRevisionPoints: string[];
  commonMistakesToAvoid: string[];
}

interface YouTubeStudyToolsTabsProps {
  analysis: YoutubeLectureAnalysis;
  currentTimeSec: number;
  onSeek: (sec: number) => void;
  addToast?: (msg: string, type: "success" | "error" | "info") => void;
}

export const YouTubeStudyToolsTabs: React.FC<YouTubeStudyToolsTabsProps> = ({
  analysis,
  currentTimeSec,
  onSeek,
  addToast,
}) => {
  const [activeTab, setActiveTab] = useState<"chapters" | "quiz" | "cheatsheet">("chapters");
  const [quizQuestions, setQuizQuestions] = useState<YoutubeQuizQuestion[] | null>(null);
  const [isLoadingQuiz, setIsLoadingQuiz] = useState(false);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});

  const [cheatSheet, setCheatSheet] = useState<YoutubeCheatSheet | null>(null);
  const [isLoadingSheet, setIsLoadingSheet] = useState(false);

  const loadQuiz = async () => {
    setActiveTab("quiz");
    if (quizQuestions) return;
    setIsLoadingQuiz(true);
    try {
      const res = await fetch("/api/youtube/quiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: analysis.videoId, count: 6 }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Failed to generate quiz.");
      setQuizQuestions(data.questions || []);
    } catch (err: any) {
      addToast?.(err?.message || "Could not generate quiz.", "error");
    } finally {
      setIsLoadingQuiz(false);
    }
  };

  const loadCheatSheet = async () => {
    setActiveTab("cheatsheet");
    if (cheatSheet) return;
    setIsLoadingSheet(true);
    try {
      const res = await fetch("/api/youtube/cheatsheet", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: analysis.videoId }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Failed to generate cheat sheet.");
      setCheatSheet(data);
    } catch (err: any) {
      addToast?.(err?.message || "Could not generate cheat sheet.", "error");
    } finally {
      setIsLoadingSheet(false);
    }
  };

  const score = quizQuestions
    ? quizQuestions.reduce((acc, q, idx) => (selectedAnswers[idx] === q.correctIndex ? acc + 1 : acc), 0)
    : 0;

  const handleDownloadNotesPdf = () => {
    if (!cheatSheet) return;
    const escapeHtml = (s: string) =>
      s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

    const renderList = (items: string[]) =>
      items.map((item) => `<li>${escapeHtml(item)}</li>`).join("");

    const html = `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(cheatSheet.title)} - Full Notes</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; color: #0f172a; padding: 28px; line-height: 1.55; max-width: 780px; margin: 0 auto; }
    h1 { font-size: 20px; color: #4f46e5; margin-bottom: 6px; }
    .sub { font-size: 12px; color: #64748b; margin-bottom: 18px; }
    .box { border: 1px solid #e2e8f0; border-radius: 12px; padding: 14px 18px; margin-bottom: 14px; }
    h2 { font-size: 14px; margin: 0 0 8px; color: #1e293b; }
    ul { margin: 0; padding-left: 18px; font-size: 13px; }
    li { margin-bottom: 5px; }
  </style>
</head>
<body>
  <h1>${escapeHtml(cheatSheet.title)}</h1>
  <div class="sub">YouTube Lecture AI • Full Revision Notes</div>
  ${analysis.summary ? `<div class="box"><h2>Lecture Summary</h2><p style="font-size:13px;margin:0;">${escapeHtml(analysis.summary)}</p></div>` : ""}
  ${cheatSheet.formulasAndDefinitions.length ? `<div class="box"><h2>Formulas &amp; Key Definitions</h2><ul>${renderList(cheatSheet.formulasAndDefinitions)}</ul></div>` : ""}
  ${cheatSheet.quickRevisionPoints.length ? `<div class="box"><h2>Quick Revision Points</h2><ul>${renderList(cheatSheet.quickRevisionPoints)}</ul></div>` : ""}
  ${cheatSheet.commonMistakesToAvoid.length ? `<div class="box"><h2>Common Mistakes to Avoid</h2><ul>${renderList(cheatSheet.commonMistakesToAvoid)}</ul></div>` : ""}
</body>
</html>`;

    const iframe = document.createElement("iframe");
    iframe.style.position = "fixed";
    iframe.style.right = "0";
    iframe.style.bottom = "0";
    iframe.style.width = "0";
    iframe.style.height = "0";
    iframe.style.border = "0";
    document.body.appendChild(iframe);

    const doc = iframe.contentDocument || iframe.contentWindow?.document;
    if (doc) {
      doc.open();
      doc.write(html);
      doc.close();
      setTimeout(() => {
        iframe.contentWindow?.focus();
        iframe.contentWindow?.print();
        setTimeout(() => iframe.remove(), 1500);
      }, 250);
    }
  };

  return (
    <div className="space-y-4">
      {/* Tab Strip */}
      <div className="flex items-center gap-2 p-1 bg-slate-100 rounded-2xl w-fit">
        <button
          type="button"
          onClick={() => setActiveTab("chapters")}
          className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all ${
            activeTab === "chapters"
              ? "bg-white text-[#796AEF] shadow-2xs"
              : "text-slate-600 hover:text-slate-900"
          }`}
        >
          <BookOpen className="w-3.5 h-3.5" />
          <span>Chapters &amp; Summary</span>
        </button>
        <button
          type="button"
          onClick={loadQuiz}
          className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all ${
            activeTab === "quiz"
              ? "bg-white text-[#796AEF] shadow-2xs"
              : "text-slate-600 hover:text-slate-900"
          }`}
        >
          <HelpCircle className="w-3.5 h-3.5" />
          <span>Instant Quiz</span>
        </button>
        <button
          type="button"
          onClick={loadCheatSheet}
          className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all ${
            activeTab === "cheatsheet"
              ? "bg-white text-[#796AEF] shadow-2xs"
              : "text-slate-600 hover:text-slate-900"
          }`}
        >
          <Zap className="w-3.5 h-3.5" />
          <span>Cheat Sheet</span>
        </button>
      </div>

      {/* Tab Content */}
      {activeTab === "chapters" && (
        <YouTubeChaptersPanel
          analysis={analysis}
          currentTimeSec={currentTimeSec}
          onSeek={onSeek}
        />
      )}

      {activeTab === "quiz" && (
        <div className="space-y-3">
          {isLoadingQuiz ? (
            <div className="p-8 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-center gap-2 text-xs font-semibold text-slate-600">
              <Loader2 className="w-4 h-4 animate-spin text-[#796AEF]" />
              <span>Generating practice MCQs from this lecture...</span>
            </div>
          ) : quizQuestions && quizQuestions.length > 0 ? (
            <>
              <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-indigo-50/70 border border-indigo-100 text-xs font-bold text-[#796AEF]">
                <span>Lecture Practice Quiz ({quizQuestions.length} Questions)</span>
                <span>Score: {score}/{quizQuestions.length}</span>
              </div>
              {quizQuestions.map((q, qIdx) => {
                const chosen = selectedAnswers[qIdx];
                const isAnswered = chosen !== undefined;
                return (
                  <div key={qIdx} className="p-4 rounded-2xl bg-slate-50/90 border border-slate-200 space-y-2.5">
                    <p className="text-xs sm:text-sm font-bold text-slate-900">
                      Q{qIdx + 1}. {q.question}
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {q.options.map((opt, oIdx) => {
                        const isSelected = chosen === oIdx;
                        const isCorrect = oIdx === q.correctIndex;
                        let btnStyle = "bg-white border-slate-200 text-slate-700 hover:border-indigo-200";
                        if (isAnswered) {
                          if (isCorrect) btnStyle = "bg-emerald-50 border-emerald-400 text-emerald-900 font-bold";
                          else if (isSelected) btnStyle = "bg-rose-50 border-rose-400 text-rose-900";
                        }
                        return (
                          <button
                            key={oIdx}
                            type="button"
                            disabled={isAnswered}
                            onClick={() => setSelectedAnswers((prev) => ({ ...prev, [qIdx]: oIdx }))}
                            className={`text-left px-3 py-2 rounded-xl border text-xs flex items-center justify-between gap-2 cursor-pointer ${btnStyle}`}
                          >
                            <span>{opt}</span>
                            {isAnswered && isCorrect && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />}
                            {isAnswered && isSelected && !isCorrect && <XCircle className="w-4 h-4 text-rose-600 shrink-0" />}
                          </button>
                        );
                      })}
                    </div>
                    {isAnswered && q.explanation && (
                      <p className="text-[11px] text-slate-600 bg-white p-2.5 rounded-xl border border-slate-200/80">
                        <strong className="text-[#796AEF]">Explanation:</strong> {q.explanation}
                      </p>
                    )}
                  </div>
                );
              })}
            </>
          ) : (
            <p className="text-xs text-slate-500 p-4">No quiz questions available for this lecture.</p>
          )}
        </div>
      )}

      {activeTab === "cheatsheet" && (
        <div className="space-y-3">
          {isLoadingSheet ? (
            <div className="p-8 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-center gap-2 text-xs font-semibold text-slate-600">
              <Loader2 className="w-4 h-4 animate-spin text-[#796AEF]" />
              <span>Building your exam-ready Cheat Sheet...</span>
            </div>
          ) : cheatSheet ? (
            <div className="space-y-3">
              <button
                type="button"
                onClick={handleDownloadNotesPdf}
                className="w-full py-2.5 px-4 rounded-xl bg-[#796AEF] hover:bg-[#6757E8] text-white text-xs font-bold flex items-center justify-center gap-2 shadow-xs cursor-pointer transition-all active:scale-95"
              >
                <Download className="w-4 h-4" />
                <span>Download Full Notes (PDF)</span>
              </button>
              {cheatSheet.formulasAndDefinitions.length > 0 && (
                <div className="p-4 rounded-2xl bg-indigo-50/50 border border-indigo-100 space-y-2">
                  <p className="text-xs font-bold text-[#796AEF]">Formulas &amp; Key Definitions</p>
                  <ul className="space-y-1.5 text-xs text-slate-700 list-disc pl-4">
                    {cheatSheet.formulasAndDefinitions.map((item, i) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ul>
                </div>
              )}
              {cheatSheet.quickRevisionPoints.length > 0 && (
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                  <p className="text-xs font-bold text-slate-900">Quick Revision Points</p>
                  <ul className="space-y-1.5 text-xs text-slate-700 list-disc pl-4">
                    {cheatSheet.quickRevisionPoints.map((item, i) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ul>
                </div>
              )}
              {cheatSheet.commonMistakesToAvoid.length > 0 && (
                <div className="p-4 rounded-2xl bg-amber-50/60 border border-amber-200/80 space-y-2">
                  <p className="text-xs font-bold text-amber-800 flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>Common Mistakes to Avoid</span>
                  </p>
                  <ul className="space-y-1.5 text-xs text-amber-900 list-disc pl-4">
                    {cheatSheet.commonMistakesToAvoid.map((item, i) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ) : (
            <p className="text-xs text-slate-500 p-4">No cheat sheet generated yet.</p>
          )}
        </div>
      )}
    </div>
  );
};
