import React, { useState } from "react";
import { Send, Loader2, X, Presentation, ImagePlus, MessageSquare, Mic, MicOff, PhoneOff } from "lucide-react";
import { apiFetch } from "../../../utils/apiConfig";
import { formatTimestamp } from "./YouTubePlayerEmbed";
import { useYoutubeLiveVoice } from "./useYoutubeLiveVoice";

export interface SolvedYoutubeDoubt {
  id: string;
  timestampSec: number;
  timestampLabel: string;
  question: string;
  answer: string;
  whiteboardPrompt: string;
}

interface YouTubeDoubtDrawerProps {
  videoId: string;
  videoTitle?: string;
  authorName?: string;
  videoSummary?: string;
  timestampSec: number;
  isOpen: boolean;
  onClose: () => void;
  onExplainOnWhiteboard?: (whiteboardPrompt: string, screenshotBase64?: string | null) => void;
  addToast?: (msg: string, type: "success" | "error" | "info") => void;
}

const QUICK_CHIPS = [
  "Explain this step simply",
  "Why did we use this formula?",
  "Give 1 solved example",
];

export const YouTubeDoubtDrawer: React.FC<YouTubeDoubtDrawerProps> = ({
  videoId,
  videoTitle,
  authorName,
  videoSummary,
  timestampSec,
  isOpen,
  onClose,
  onExplainOnWhiteboard,
  addToast,
}) => {
  const [doubtMode, setDoubtMode] = useState<"chat" | "voice" | "whiteboard">("chat");
  const [question, setQuestion] = useState("");
  const [screenshotBase64, setScreenshotBase64] = useState<string | null>(null);
  const [isSolving, setIsSolving] = useState(false);
  const [doubts, setDoubts] = useState<SolvedYoutubeDoubt[]>([]);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [voiceTranscript, setVoiceTranscript] = useState("");
  const [voiceReply, setVoiceReply] = useState("");
  const [whiteboardDoubt, setWhiteboardDoubt] = useState("");
  const liveVoice = useYoutubeLiveVoice(addToast);

  if (!isOpen) return null;

  const handleImagePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setScreenshotBase64(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const speakText = (text: string) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "en-IN";
    utterance.rate = 1.0;
    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    window.speechSynthesis.speak(utterance);
  };

  const stopSpeaking = () => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  };

  const handleVoiceAsk = () => {
    const SpeechRec =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRec) {
      addToast?.("Voice recognition is not supported in this browser. Please use Chat mode.", "error");
      return;
    }

    stopSpeaking();
    const recognition = new SpeechRec();
    recognition.lang = "en-IN";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    setIsListening(true);
    setVoiceTranscript("");
    setVoiceReply("");

    recognition.onresult = async (event: any) => {
      const spoken = event?.results?.[0]?.[0]?.transcript?.trim() || "";
      setIsListening(false);
      if (!spoken) return;
      setVoiceTranscript(spoken);
      setIsSolving(true);
      try {
        const res = await apiFetch("/api/youtube/doubt", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            url: videoId,
            timestampSec,
            question: spoken,
            screenshotBase64: screenshotBase64 || undefined,
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data?.error || "Failed to solve voice doubt.");
        setVoiceReply(data.answer || "");
        if (data.answer) speakText(data.answer);
      } catch (err: any) {
        addToast?.(err?.message || "Could not solve voice doubt.", "error");
      } finally {
        setIsSolving(false);
      }
    };

    recognition.onerror = () => {
      setIsListening(false);
      addToast?.("Could not hear clearly. Please tap Mic and try again.", "info");
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.start();
  };

  const handleAsk = async (customQ?: string) => {
    const q = (customQ ?? question).trim();
    if (!q) return;

    setIsSolving(true);
    try {
      const res = await fetch("/api/youtube/doubt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          url: videoId,
          timestampSec,
          question: q,
          screenshotBase64: screenshotBase64 || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Failed to solve doubt.");

      const newEntry: SolvedYoutubeDoubt = {
        id: `${Date.now()}`,
        timestampSec,
        timestampLabel: data.timestampLabel || formatTimestamp(timestampSec),
        question: q,
        answer: data.answer,
        whiteboardPrompt: data.whiteboardPrompt || q,
      };
      setDoubts((prev) => [newEntry, ...prev]);
      if (!customQ) setQuestion("");
      setScreenshotBase64(null);
    } catch (err: any) {
      addToast?.(err?.message || "Could not solve doubt right now.", "error");
    } finally {
      setIsSolving(false);
    }
  };

  return (
    <div className="p-4 rounded-2xl bg-indigo-50/50 border border-[#796AEF]/30 space-y-3.5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#796AEF] text-white tabular-nums">
            Locked at {formatTimestamp(timestampSec)}
          </span>
          <span className="text-xs font-bold text-slate-800">
            Ask Cherry Ma&apos;am
          </span>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-white cursor-pointer"
          aria-label="Close doubt drawer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* 3-Mode Segmented Selector: Chat | Voice | Whiteboard */}
      <div className="grid grid-cols-3 gap-1 p-1 bg-white/90 border border-indigo-100 rounded-xl">
        <button
          type="button"
          onClick={() => setDoubtMode("chat")}
          className={`py-1.5 px-2 rounded-lg text-[11px] font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
            doubtMode === "chat"
              ? "bg-[#796AEF] text-white shadow-2xs"
              : "text-slate-600 hover:text-slate-900"
          }`}
        >
          <MessageSquare className="w-3.5 h-3.5" />
          <span>Chat</span>
        </button>
        <button
          type="button"
          onClick={() => setDoubtMode("voice")}
          className={`py-1.5 px-2 rounded-lg text-[11px] font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
            doubtMode === "voice"
              ? "bg-[#796AEF] text-white shadow-2xs"
              : "text-slate-600 hover:text-slate-900"
          }`}
        >
          <Mic className="w-3.5 h-3.5" />
          <span>Voice</span>
        </button>
        <button
          type="button"
          onClick={() => setDoubtMode("whiteboard")}
          className={`py-1.5 px-2 rounded-lg text-[11px] font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
            doubtMode === "whiteboard"
              ? "bg-[#796AEF] text-white shadow-2xs"
              : "text-slate-600 hover:text-slate-900"
          }`}
        >
          <Presentation className="w-3.5 h-3.5" />
          <span>Whiteboard</span>
        </button>
      </div>

      {/* Shared Screenshot Bar (Works across Chat, Voice & Whiteboard) */}
      <div className="flex items-center justify-between gap-2">
        {!screenshotBase64 ? (
          <label className="w-full py-2 px-3 rounded-xl bg-white border border-dashed border-indigo-200 hover:border-[#796AEF] text-slate-600 hover:text-[#796AEF] text-[11px] font-semibold flex items-center justify-center gap-2 cursor-pointer transition-colors">
            <ImagePlus className="w-3.5 h-3.5 text-[#796AEF]" />
            <span>Attach Video Screenshot (Optional)</span>
            <input
              type="file"
              accept="image/*"
              onChange={handleImagePick}
              className="hidden"
            />
          </label>
        ) : (
          <div className="w-full flex items-center justify-between gap-2 p-1.5 px-2.5 bg-white rounded-xl border border-indigo-200">
            <div className="flex items-center gap-2 min-w-0">
              <img
                src={screenshotBase64}
                alt="Attached video frame"
                className="w-10 h-7 object-cover rounded-lg shrink-0"
              />
              <span className="text-[11px] font-semibold text-[#796AEF] truncate">
                Screenshot attached (ready for {doubtMode})
              </span>
            </div>
            <button
              type="button"
              onClick={() => setScreenshotBase64(null)}
              className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer shrink-0"
              aria-label="Remove attached screenshot"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>

      {doubtMode === "chat" && (
        <>
          {/* Quick Starter Chips */}
      <div className="flex flex-wrap gap-1.5">
        {QUICK_CHIPS.map((chip) => (
          <button
            key={chip}
            type="button"
            disabled={isSolving}
            onClick={() => handleAsk(chip)}
            className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-white border border-indigo-100 text-[#796AEF] hover:bg-indigo-50 cursor-pointer disabled:opacity-50"
          >
            {chip}
          </button>
        ))}
      </div>

      {/* Question Input */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleAsk();
        }}
        className="flex gap-2"
      >
        <input
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder={`What confused you at ${formatTimestamp(timestampSec)}?`}
          className="flex-1 px-3.5 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#796AEF]/25 focus:border-[#796AEF]"
        />
        <button
          type="submit"
          disabled={isSolving || !question.trim()}
          className="px-3.5 py-2 rounded-xl bg-[#796AEF] hover:bg-[#6757E8] disabled:opacity-50 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer shrink-0"
        >
          {isSolving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
          <span>Ask</span>
        </button>
      </form>

      {/* Solved Doubts List */}
      {doubts.length > 0 && (
        <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
          {doubts.map((item) => (
            <div
              key={item.id}
              className="p-3 rounded-xl bg-white border border-slate-200/80 space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-bold text-slate-900">
                  <span className="text-[#796AEF] mr-1.5">[{item.timestampLabel}]</span>
                  {item.question}
                </p>
              </div>
              <p className="text-xs text-slate-700 whitespace-pre-line leading-relaxed">
                {item.answer}
              </p>
              {onExplainOnWhiteboard && (
                <button
                  type="button"
                  onClick={() => onExplainOnWhiteboard(item.whiteboardPrompt)}
                  className="text-[11px] font-bold text-[#796AEF] hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <Presentation className="w-3.5 h-3.5" />
                  <span>Explain on Cherry&apos;s Whiteboard</span>
                </button>
              )}
            </div>
          ))}
        </div>
      )}
        </>
      )}

      {doubtMode === "voice" && (
        <div className="p-4 rounded-xl bg-white border border-slate-200/80 space-y-3 text-center">
          {liveVoice.status === "idle" || liveVoice.status === "error" ? (
            <>
              <div className="w-12 h-12 mx-auto rounded-full bg-indigo-50 border border-indigo-100 flex items-center justify-center text-[#796AEF]">
                <Mic className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <p className="text-xs font-bold text-slate-900">
                  Two-Way Socratic Voice (Gemini Live)
                </p>
                <p className="text-[11px] text-slate-500">
                  Talk naturally with Cherry Ma&apos;am right here at{" "}
                  <span className="font-bold text-[#796AEF]">{formatTimestamp(timestampSec)}</span>.
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  liveVoice.start({
                    videoId,
                    timestampLabel: formatTimestamp(timestampSec),
                    screenshotBase64,
                  })
                }
                className="w-full py-2.5 px-4 rounded-xl bg-[#796AEF] hover:bg-[#6757E8] text-white text-xs font-bold flex items-center justify-center gap-2 shadow-xs cursor-pointer transition-all active:scale-95"
              >
                <Mic className="w-4 h-4" />
                <span>Start Live Voice at {formatTimestamp(timestampSec)}</span>
              </button>
            </>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center justify-center gap-2">
                <span
                  className={`w-2.5 h-2.5 rounded-full ${
                    liveVoice.status === "speaking"
                      ? "bg-emerald-500 animate-ping"
                      : liveVoice.status === "listening"
                      ? "bg-[#796AEF] animate-pulse"
                      : "bg-amber-500 animate-pulse"
                  }`}
                />
                <span className="text-xs font-bold text-slate-800">
                  {liveVoice.status === "connecting"
                    ? "Connecting to Cherry Ma'am..."
                    : liveVoice.status === "speaking"
                    ? "Cherry Ma'am is speaking..."
                    : liveVoice.isMuted
                    ? "Mic Muted"
                    : "Cherry is listening — speak naturally"}
                </span>
              </div>

              <div className="flex items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={liveVoice.toggleMute}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 border cursor-pointer ${
                    liveVoice.isMuted
                      ? "bg-amber-50 border-amber-200 text-amber-800"
                      : "bg-slate-50 border-slate-200 text-slate-700"
                  }`}
                >
                  {liveVoice.isMuted ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
                  <span>{liveVoice.isMuted ? "Unmute" : "Mute"}</span>
                </button>
                <button
                  type="button"
                  onClick={liveVoice.stop}
                  className="px-3.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <PhoneOff className="w-3.5 h-3.5" />
                  <span>End Voice</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {doubtMode === "whiteboard" && (
        <div className="p-4 rounded-xl bg-white border border-slate-200/80 space-y-3">
          <div className="space-y-0.5">
            <p className="text-xs font-bold text-slate-900">
              Cherry Ma&apos;am&apos;s Interactive Whiteboard
            </p>
            <p className="text-[11px] text-slate-500">
              Explain the concept at {formatTimestamp(timestampSec)} visually with diagrams &amp; steps.
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {["Derive this formula", "Draw diagram & explain", "Solve step-by-step"].map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => setWhiteboardDoubt(chip)}
                className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-indigo-50/70 border border-indigo-100 text-[#796AEF] hover:bg-indigo-100 cursor-pointer"
              >
                {chip}
              </button>
            ))}
          </div>

          <input
            type="text"
            value={whiteboardDoubt}
            onChange={(e) => setWhiteboardDoubt(e.target.value)}
            placeholder={`Optional: What should Cherry draw at ${formatTimestamp(timestampSec)}?`}
            className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#796AEF]/25 focus:border-[#796AEF]"
          />

          <button
            type="button"
            onClick={() => {
              const topic = whiteboardDoubt.trim() || "Explain this concept visually step-by-step";
              const titleLabel = videoTitle ? `"${videoTitle}"` : `(${videoId})`;
              const teacherLabel = authorName ? ` by ${authorName}` : "";
              const summaryNote = videoSummary ? ` Lecture context: ${videoSummary.slice(0, 220)}` : "";
              const frameNote = screenshotBase64 ? " [Student attached a video frame screenshot]" : "";
              onExplainOnWhiteboard?.(
                `YouTube Lecture ${titleLabel}${teacherLabel} paused at ${formatTimestamp(timestampSec)}: ${topic}.${summaryNote} Explain clearly based on content up to ${formatTimestamp(timestampSec)}; if the topic appears later in the video, gently guide the student to watch up to that point first.${frameNote}`,
                screenshotBase64
              );
            }}
            className="w-full py-2.5 px-4 rounded-xl bg-[#796AEF] hover:bg-[#6757E8] text-white text-xs font-bold flex items-center justify-center gap-2 shadow-xs cursor-pointer transition-all active:scale-95"
          >
            <Presentation className="w-4 h-4" />
            <span>Launch Cherry&apos;s Whiteboard at {formatTimestamp(timestampSec)}</span>
          </button>
        </div>
      )}
    </div>
  );
};
