import React, { useEffect, useRef } from "react";
import { MessageCircleQuestion } from "lucide-react";

declare global {
  interface Window {
    YT?: any;
    onYouTubeIframeAPIReady?: () => void;
  }
}

interface YouTubePlayerEmbedProps {
  videoId: string;
  currentTimeSec: number;
  onTimeUpdate: (sec: number) => void;
  seekRequest?: { sec: number; nonce: number } | null;
  onPauseAndAsk: (timestampSec: number) => void;
}

export function formatTimestamp(sec: number): string {
  const safe = Math.max(0, Math.floor(sec));
  const mins = Math.floor(safe / 60);
  const rem = safe % 60;
  return `${mins}:${String(rem).padStart(2, "0")}`;
}

export const YouTubePlayerEmbed: React.FC<YouTubePlayerEmbedProps> = ({
  videoId,
  currentTimeSec,
  onTimeUpdate,
  seekRequest,
  onPauseAndAsk,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const playerRef = useRef<any>(null);

  useEffect(() => {
    let isMounted = true;
    let pollTimer: number | null = null;

    const initPlayer = () => {
      if (!isMounted || !containerRef.current || !window.YT?.Player) return;
      if (playerRef.current?.destroy) {
        playerRef.current.destroy();
      }
      playerRef.current = new window.YT.Player(containerRef.current, {
        videoId,
        playerVars: {
          rel: 0,
          modestbranding: 1,
          playsinline: 1,
        },
        events: {
          onReady: () => {
            pollTimer = window.setInterval(() => {
              try {
                const t = playerRef.current?.getCurrentTime?.();
                if (typeof t === "number" && !Number.isNaN(t)) {
                  onTimeUpdate(t);
                }
              } catch {}
            }, 500);
          },
        },
      });
    };

    if (window.YT?.Player) {
      initPlayer();
    } else {
      const existingScript = document.querySelector('script[src="https://www.youtube.com/iframe_api"]');
      if (!existingScript) {
        const tag = document.createElement("script");
        tag.src = "https://www.youtube.com/iframe_api";
        document.body.appendChild(tag);
      }
      const prevReady = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        prevReady?.();
        initPlayer();
      };
    }

    return () => {
      isMounted = false;
      if (pollTimer) window.clearInterval(pollTimer);
      try {
        playerRef.current?.destroy?.();
      } catch {}
    };
  }, [videoId]);

  useEffect(() => {
    if (!seekRequest || !playerRef.current?.seekTo) return;
    try {
      playerRef.current.seekTo(seekRequest.sec, true);
      playerRef.current.playVideo?.();
      onTimeUpdate(seekRequest.sec);
    } catch {}
  }, [seekRequest]);

  const handleAskClick = () => {
    let exactSec = currentTimeSec;
    try {
      const t = playerRef.current?.getCurrentTime?.();
      if (typeof t === "number" && !Number.isNaN(t)) {
        exactSec = t;
      }
      playerRef.current?.pauseVideo?.();
    } catch {}
    onPauseAndAsk(exactSec);
  };

  return (
    <div className="space-y-3">
      <div className="relative w-full aspect-video rounded-2xl overflow-hidden bg-slate-950 border border-slate-200 shadow-xs">
        <div ref={containerRef} className="w-full h-full" />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2.5 px-3.5 py-2.5 bg-indigo-50/70 border border-indigo-100 rounded-2xl">
        <div className="text-xs text-slate-700 font-medium">
          Current Timestamp:{" "}
          <span className="font-bold text-[#796AEF] tabular-nums">
            {formatTimestamp(currentTimeSec)}
          </span>
        </div>
        <button
          type="button"
          onClick={handleAskClick}
          className="px-3.5 py-2 rounded-xl bg-[#796AEF] hover:bg-[#6757E8] text-white text-xs font-bold flex items-center gap-1.5 shadow-xs cursor-pointer transition-all active:scale-95"
        >
          <MessageCircleQuestion className="w-4 h-4" />
          <span>Pause &amp; Ask Cherry at {formatTimestamp(currentTimeSec)}</span>
        </button>
      </div>
    </div>
  );
};
