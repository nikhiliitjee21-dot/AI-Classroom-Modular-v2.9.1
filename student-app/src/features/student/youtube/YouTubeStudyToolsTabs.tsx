import React, { useState } from "react";
import { BookOpen, HelpCircle, Zap, Loader2, CheckCircle2, XCircle, AlertTriangle, Download } from "lucide-react";
import { apiFetch } from "../../../utils/apiConfig";
import type { YoutubeLectureAnalysis } from "./YouTubeLectureStudio";
import { YouTubeChaptersPanel } from "./YouTubeChaptersPanel";

interface YoutubeQuizQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

interface YoutubeClassNoteSection {
  topicTitle: string;
  points: string[];
  formulas?: string[];
  example?: string;
  diagramSvg?: string;
}

interface YoutubeCheatSheet {
  title: string;
  detailedClassNotes?: YoutubeClassNoteSection[];
  formulasAndDefinitions: string[];
  quickRevisionPoints: string[];
  commonMistakesToAvoid: string[];
  diagramSvg?: string;
  diagramCaption?: string;
}

interface YouTubeStudyToolsTabsProps {
  analysis: YoutubeLectureAnalysis;
  currentTimeSec: number;
  onSeek: (sec: number) => void;
  addToast?: (msg: string, type: "success" | "error" | "info") => void;
}

function formatMathText(raw: string): string {
  if (!raw) return "";
  let s = raw.replace(/\$\$/g, "").replace(/\$/g, "");
  s = s
    .replace(/\\left/g, "")
    .replace(/\\right/g, "")
    .replace(/\\text\{([^}]*)\}/g, "$1")
    .replace(/\\mathrm\{([^}]*)\}/g, "$1")
    .replace(/\\vec\{([^}]*)\}/g, "$1")
    .replace(/\\hat\{([^}]*)\}/g, "$1")
    .replace(/\\bar\{([^}]*)\}/g, "$1")
    .replace(/\\frac\{([^}]*)\}\{([^}]*)\}/g, "($1)/($2)")
    .replace(/\\sqrt\{([^}]*)\}/g, "√($1)")
    .replace(/\\implies/g, "=>")
    .replace(/\\Rightarrow/g, "=>")
    .replace(/\\to/g, "->")
    .replace(/\\rightarrow/g, "->")
    .replace(/\\leftarrow/g, "<-")
    .replace(/\\sin\b/g, "sin")
    .replace(/\\cos\b/g, "cos")
    .replace(/\\tan\b/g, "tan")
    .replace(/\\cot\b/g, "cot")
    .replace(/\\sec\b/g, "sec")
    .replace(/\\csc\b/g, "csc")
    .replace(/\\log\b/g, "log")
    .replace(/\\ln\b/g, "ln")
    .replace(/\\cdot/g, "·")
    .replace(/\\times/g, "×")
    .replace(/\\sum/g, "∑")
    .replace(/\\theta/g, "θ")
    .replace(/\\alpha/g, "α")
    .replace(/\\beta/g, "β")
    .replace(/\\gamma/g, "γ")
    .replace(/\\pi/g, "π")
    .replace(/\\mu/g, "μ")
    .replace(/\\Delta/g, "Δ")
    .replace(/\\circ/g, "°")
    .replace(/\\in/g, "∈")
    .replace(/\\leq/g, "≤")
    .replace(/\\geq/g, "≥")
    .replace(/\\neq/g, "≠")
    .replace(/\\approx/g, "≈")
    .replace(/\\quad/g, " ")
    .replace(/\\,/g, " ")
    .replace(/_\{([^}]*)\}/g, "$1")
    .replace(/\^\{([^}]*)\}/g, "^$1")
    .replace(/\\[a-zA-Z]+/g, "")
    .replace(/[{}]/g, "");
  return s.replace(/\s+/g, " ").trim();
}

function sanitizeSvg(raw: string): string {
  return raw
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, "")
    .replace(/\son\w+="[^"]*"/gi, "")
    .replace(/\son\w+='[^']*'/gi, "")
    .replace(/<text([^>]*)>([\s\S]*?)<\/text>/gi, (_m, attrs, inner) => {
      return `<text${attrs}>${formatMathText(inner)}</text>`;
    })
    .replace(/<svg\b/i, '<svg preserveAspectRatio="xMidYMid meet" style="max-width:100%;height:auto;display:block;margin:0 auto;"');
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
      const res = await apiFetch("/api/youtube/quiz", {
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
      const res = await apiFetch("/api/youtube/cheatsheet", {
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
      items.map((item) => `<li>${escapeHtml(formatMathText(item))}</li>`).join("");

    const renderClassNotes = (sections: YoutubeClassNoteSection[] = []) =>
      sections
        .map((sec) => {
          const hasRightCol = Boolean(
            (sec.diagramSvg && sec.diagramSvg.includes("<svg")) || sec.example
          );
          return `
          <div class="section sec-classnote">
            <div class="topic-pill">${escapeHtml(formatMathText(sec.topicTitle))}</div>
            <div class="${hasRightCol ? "topic-grid" : ""}">
              <div>
                ${sec.points?.length ? `<ul>${renderList(sec.points)}</ul>` : ""}
                ${
                  sec.formulas?.length
                    ? `<div class="formula-box"><div>Formulas:</div><ul>${renderList(sec.formulas)}</ul></div>`
                    : ""
                }
              </div>
              ${
                hasRightCol
                  ? `<div class="topic-right">
                      ${
                        sec.diagramSvg && sec.diagramSvg.includes("<svg")
                          ? `<div class="mini-diagram">${sanitizeSvg(sec.diagramSvg)}</div>`
                          : ""
                      }
                      ${
                        sec.example
                          ? `<div class="note-example"><strong>Example:</strong> ${escapeHtml(formatMathText(sec.example))}</div>`
                          : ""
                      }
                    </div>`
                  : ""
              }
            </div>
          </div>`;
        })
        .join("");

    const html = `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(cheatSheet.title)} - Handwritten Notes</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Kalam:wght@400;700&display=swap" rel="stylesheet" />
  <style>
    @page { size: A4; margin: 12mm; }
    * { box-sizing: border-box; }
    body {
      font-family: 'Kalam', 'Comic Sans MS', cursive, sans-serif;
      color: #1e3a8a;
      margin: 0 auto;
      max-width: 760px;
      padding: 24px 28px 28px 54px;
      line-height: 1.65;
      background-color: #fffef9;
      background-image:
        linear-gradient(90deg, transparent 42px, #fca5a5 42px, #fca5a5 44px, transparent 44px),
        repeating-linear-gradient(to bottom, transparent 0px, transparent 27px, #dbeafe 28px);
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    .header { border-bottom: 2px dashed #796AEF; padding-bottom: 10px; margin-bottom: 16px; }
    h1 { font-size: 22px; color: #5b21b6; margin: 0 0 4px; }
    .sub { font-size: 12px; color: #64748b; }
    .topic-pill {
      display: inline-block;
      border: 2px solid #15803d;
      background: #f0fdf4;
      color: #14532d;
      font-size: 15px;
      font-weight: 700;
      padding: 2px 10px;
      border-radius: 6px;
      margin-bottom: 8px;
      text-transform: uppercase;
    }
    .formula-box {
      margin: 8px 0;
      padding: 8px 12px;
      border: 1.5px dashed #7c3aed;
      border-radius: 10px;
      background: rgba(250, 245, 255, 0.85);
      color: #4c1d95;
      font-size: 14px;
      font-weight: 700;
    }
    .section { border-radius: 10px; padding: 10px 14px; margin-bottom: 10px; }
    .formula-box, .mini-diagram, .note-example, .sec-diagram { page-break-inside: avoid; }
    .sec-summary { background: rgba(254, 249, 195, 0.72); border: 1.5px solid #fde047; color: #1e293b; }
    .sec-diagram { background: #ffffff; border: 1.5px solid #c7d2fe; text-align: center; }
    .sec-formulas { background: rgba(236, 253, 245, 0.85); border: 1.5px solid #6ee7b7; color: #065f46; }
    .sec-revision { background: rgba(239, 246, 255, 0.85); border: 1.5px solid #93c5fd; color: #1e3a8a; }
    .sec-mistakes { background: rgba(255, 241, 242, 0.85); border: 1.5px solid #fda4af; color: #9f1239; }
    .sec-classnote { background: rgba(255, 255, 255, 0.92); border: 1.5px solid #cbd5e1; color: #1e3a8a; }
    .topic-grid { display: grid; grid-template-columns: 1.25fr 0.95fr; gap: 12px; align-items: start; }
    .topic-right { display: flex; flex-direction: column; gap: 8px; }
    .mini-diagram { background: #ffffff; border: 1.5px dashed #93c5fd; border-radius: 10px; padding: 6px; text-align: center; }
    .note-formula { margin-top: 8px; padding: 8px 12px; border-radius: 8px; background: rgba(236, 253, 245, 0.9); border-left: 3px solid #10b981; color: #065f46; font-size: 13.5px; }
    .note-example { margin-top: 8px; padding: 8px 12px; border-radius: 8px; background: rgba(254, 249, 195, 0.65); border-left: 3px solid #f59e0b; color: #78350f; font-size: 13.5px; }
    h2 { font-size: 15px; margin: 0 0 6px; display: flex; align-items: center; gap: 6px; }
    ul { margin: 0; padding-left: 18px; font-size: 13px; line-height: 1.5; }
    li { margin-bottom: 3px; }
    svg { max-width: 100%; height: auto; display: block; margin: 6px auto 0; }
  </style>
</head>
<body>
  <div class="header">
    <h1>${escapeHtml(cheatSheet.title)}</h1>
    <div class="sub">Cherry AI • Colorful Handwritten Revision Notes</div>
  </div>
  ${analysis.summary ? `<div class="section sec-summary"><h2>📌 Lecture Summary</h2><p style="font-size:14px;margin:0;">${escapeHtml(analysis.summary)}</p></div>` : ""}
  ${cheatSheet.detailedClassNotes?.length ? renderClassNotes(cheatSheet.detailedClassNotes) : ""}
  ${cheatSheet.diagramSvg ? `<div class="section sec-diagram"><h2>🎨 ${escapeHtml(cheatSheet.diagramCaption || "Concept Diagram")}</h2>${sanitizeSvg(cheatSheet.diagramSvg)}</div>` : ""}
  ${cheatSheet.formulasAndDefinitions.length ? `<div class="section sec-formulas"><h2>📐 Formulas &amp; Key Definitions</h2><ul>${renderList(cheatSheet.formulasAndDefinitions)}</ul></div>` : ""}
  ${cheatSheet.quickRevisionPoints.length ? `<div class="section sec-revision"><h2>⚡ Quick Revision Points</h2><ul>${renderList(cheatSheet.quickRevisionPoints)}</ul></div>` : ""}
  ${cheatSheet.commonMistakesToAvoid.length ? `<div class="section sec-mistakes"><h2>⚠️ Common Mistakes to Avoid</h2><ul>${renderList(cheatSheet.commonMistakesToAvoid)}</ul></div>` : ""}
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
      const triggerPrint = () => {
        iframe.contentWindow?.focus();
        iframe.contentWindow?.print();
        setTimeout(() => iframe.remove(), 1500);
      };
      const fontsReady = (doc as any).fonts?.ready;
      if (fontsReady && typeof fontsReady.then === "function") {
        Promise.race([
          fontsReady,
          new Promise((resolve) => setTimeout(resolve, 1500)),
        ]).then(() => setTimeout(triggerPrint, 120));
      } else {
        setTimeout(triggerPrint, 400);
      }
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
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3">
              <p className="text-xs text-slate-500">No quiz questions available yet.</p>
              <button
                type="button"
                onClick={loadQuiz}
                className="px-3 py-1.5 rounded-xl bg-[#796AEF] text-white text-xs font-bold cursor-pointer shrink-0"
              >
                Retry
              </button>
            </div>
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
            <div className="space-y-3.5">
              {/* Phase 1: Sleek PDF Action Card + Topic Count */}
              <div className="p-3.5 rounded-2xl bg-indigo-50/60 border border-indigo-100 flex flex-col gap-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold text-[#796AEF] uppercase tracking-wider">
                    Handwritten Class Notes
                  </span>
                  {cheatSheet.detailedClassNotes && cheatSheet.detailedClassNotes.length > 0 && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white text-[#796AEF] border border-indigo-100">
                      {cheatSheet.detailedClassNotes.length} Topics
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={handleDownloadNotesPdf}
                  className="w-full py-2.5 px-4 rounded-xl bg-[#796AEF] hover:bg-[#6757E8] text-white text-xs font-bold flex items-center justify-center gap-2 shadow-xs cursor-pointer transition-all active:scale-95"
                >
                  <Download className="w-4 h-4" />
                  <span>Download Handwritten Notes (PDF)</span>
                </button>
              </div>

              {cheatSheet.diagramSvg && (
                <div className="p-3.5 rounded-2xl bg-white border border-slate-200/90 shadow-2xs space-y-2">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#796AEF]">
                    {cheatSheet.diagramCaption || "Concept Diagram"}
                  </p>
                  <div
                    className="w-full overflow-x-auto rounded-xl bg-slate-50/70 p-2 border border-slate-100"
                    dangerouslySetInnerHTML={{ __html: sanitizeSvg(cheatSheet.diagramSvg) }}
                  />
                </div>
              )}
              {cheatSheet.formulasAndDefinitions.length > 0 && (
                <div className="p-4 rounded-2xl bg-indigo-50/40 border border-indigo-100 space-y-2">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#796AEF] flex items-center gap-1.5">
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>Formulas &amp; Key Definitions</span>
                  </p>
                  <ul className="space-y-1.5 text-xs text-slate-700 list-disc pl-4 leading-relaxed">
                    {cheatSheet.formulasAndDefinitions.map((item, i) => (
                      <li key={i}>{formatMathText(item)}</li>
                    ))}
                  </ul>
                </div>
              )}
              {cheatSheet.quickRevisionPoints.length > 0 && (
                <div className="p-4 rounded-2xl bg-white border border-slate-200/90 shadow-2xs space-y-2">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-800 flex items-center gap-1.5">
                    <Zap className="w-3.5 h-3.5 text-[#796AEF]" />
                    <span>Quick Revision Points</span>
                  </p>
                  <ul className="space-y-1.5 text-xs text-slate-700 list-disc pl-4 leading-relaxed">
                    {cheatSheet.quickRevisionPoints.map((item, i) => (
                      <li key={i}>{formatMathText(item)}</li>
                    ))}
                  </ul>
                </div>
              )}
              {cheatSheet.commonMistakesToAvoid.length > 0 && (
                <div className="p-4 rounded-2xl bg-amber-50/50 border border-amber-200/80 space-y-2">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-amber-800 flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>Common Mistakes to Avoid</span>
                  </p>
                  <ul className="space-y-1.5 text-xs text-amber-950 list-disc pl-4 leading-relaxed">
                    {cheatSheet.commonMistakesToAvoid.map((item, i) => (
                      <li key={i}>{formatMathText(item)}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ) : (
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3">
              <p className="text-xs text-slate-500">No cheat sheet generated yet.</p>
              <button
                type="button"
                onClick={loadCheatSheet}
                className="px-3 py-1.5 rounded-xl bg-[#796AEF] text-white text-xs font-bold cursor-pointer shrink-0"
              >
                Retry
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
