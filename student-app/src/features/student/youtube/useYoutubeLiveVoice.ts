import { useCallback, useEffect, useRef, useState } from "react";
import { getApiBaseUrl } from "../../../utils/apiConfig";
import { getActiveApiKey } from "../../../utils/storage/geminiKeyStorage";

export type LiveVoiceStatus = "idle" | "connecting" | "listening" | "speaking" | "error";

interface StartLiveVoiceParams {
  videoId: string;
  timestampLabel: string;
  screenshotBase64?: string | null;
}

export function useYoutubeLiveVoice(
  addToast?: (msg: string, type: "success" | "error" | "info") => void
) {
  const [status, setStatus] = useState<LiveVoiceStatus>("idle");
  const [isMuted, setIsMuted] = useState(false);

  const wsRef = useRef<WebSocket | null>(null);
  const micStreamRef = useRef<MediaStream | null>(null);
  const micCtxRef = useRef<AudioContext | null>(null);
  const playCtxRef = useRef<AudioContext | null>(null);
  const nextPlayTimeRef = useRef<number>(0);
  const isMutedRef = useRef<boolean>(false);

  useEffect(() => {
    isMutedRef.current = isMuted;
  }, [isMuted]);

  const stop = useCallback(() => {
    try {
      wsRef.current?.close();
    } catch {}
    wsRef.current = null;

    try {
      micStreamRef.current?.getTracks().forEach((t) => t.stop());
    } catch {}
    micStreamRef.current = null;

    try {
      micCtxRef.current?.close();
    } catch {}
    micCtxRef.current = null;

    try {
      playCtxRef.current?.close();
    } catch {}
    playCtxRef.current = null;

    nextPlayTimeRef.current = 0;
    setStatus("idle");
    setIsMuted(false);
  }, []);

  useEffect(() => stop, [stop]);

  const playPcm24k = useCallback((base64Data: string) => {
    try {
      if (!playCtxRef.current || playCtxRef.current.state === "closed") {
        playCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({
          sampleRate: 24000,
        });
      }
      const ctx = playCtxRef.current;
      if (ctx.state === "suspended") ctx.resume().catch(() => {});

      const bin = atob(base64Data);
      const len = bin.length;
      const bytes = new Uint8Array(len);
      for (let i = 0; i < len; i++) bytes[i] = bin.charCodeAt(i);

      const pcm16 = new Int16Array(bytes.buffer);
      const float32 = new Float32Array(pcm16.length);
      for (let i = 0; i < pcm16.length; i++) float32[i] = pcm16[i] / 32768;

      const buffer = ctx.createBuffer(1, float32.length, 24000);
      buffer.copyToChannel(float32, 0);

      const src = ctx.createBufferSource();
      src.buffer = buffer;
      src.connect(ctx.destination);

      const now = ctx.currentTime;
      const startAt = Math.max(now, nextPlayTimeRef.current);
      src.start(startAt);
      nextPlayTimeRef.current = startAt + buffer.duration;
    } catch {}
  }, []);

  const start = useCallback(
    async ({ videoId, timestampLabel, screenshotBase64 }: StartLiveVoiceParams) => {
      stop();
      setStatus("connecting");

      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        micStreamRef.current = stream;

        const apiKey = getActiveApiKey();
        const apiBase = getApiBaseUrl();
        const wsBase = apiBase
          ? `${apiBase.replace(/^http/, "ws")}/api/youtube-live`
          : `${window.location.protocol === "https:" ? "wss:" : "ws:"}//${window.location.host}/api/youtube-live`;
        const params = new URLSearchParams({
          videoId,
          timestampLabel,
        });
        if (apiKey) params.set("apiKey", apiKey);
        const wsUrl = `${wsBase}?${params.toString()}`;

        const ws = new WebSocket(wsUrl);
        wsRef.current = ws;

        ws.onopen = () => {
          const frameNote = screenshotBase64
            ? " The student also attached a screenshot of the current video frame."
            : "";
          const contextPrompt = `You are Cherry Ma'am having a warm, natural, two-way Socratic voice conversation with a student watching YouTube lecture (${videoId}) paused at ${timestampLabel}.
Rules:
1. Keep replies conversational, encouraging, and concise (like Tara/Cherry Ma'am). Ask a quick guiding question to check understanding.
2. You know the student has watched from 0:00 up to ${timestampLabel}. Clear any doubt from 0:00 to ${timestampLabel} crystal-clearly.
3. If they ask about a topic taught AFTER ${timestampLabel}, warmly tell them to watch the video up to that point first and then pause there to ask you.${frameNote}
Greet the student warmly and ask what confused them at ${timestampLabel}.`;

          ws.send(
            JSON.stringify({
              type: "setup",
              subject: "YouTube Lecture Doubt",
              customBoardContent: contextPrompt,
            })
          );
          if (screenshotBase64) {
            ws.send(JSON.stringify({ type: "frame", data: screenshotBase64 }));
          }
          setStatus("listening");

          const micCtx = new (window.AudioContext || (window as any).webkitAudioContext)({
            sampleRate: 16000,
          });
          micCtxRef.current = micCtx;
          const source = micCtx.createMediaStreamSource(stream);
          const processor = micCtx.createScriptProcessor(4096, 1, 1);

          processor.onaudioprocess = (e) => {
            if (isMutedRef.current || ws.readyState !== WebSocket.OPEN) return;
            const input = e.inputBuffer.getChannelData(0);
            const pcm16 = new Int16Array(input.length);
            for (let i = 0; i < input.length; i++) {
              const s = Math.max(-1, Math.min(1, input[i]));
              pcm16[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
            }
            const bytes = new Uint8Array(pcm16.buffer);
            let binary = "";
            for (let i = 0; i < bytes.byteLength; i++) binary += String.fromCharCode(bytes[i]);
            ws.send(JSON.stringify({ type: "audio", data: btoa(binary) }));
          };

          source.connect(processor);
          processor.connect(micCtx.destination);
        };

        ws.onmessage = (evt) => {
          try {
            const msg = JSON.parse(evt.data);
            if (msg.type === "audio" && msg.data) {
              setStatus("speaking");
              playPcm24k(msg.data);
            } else if (msg.type === "toolCall" && msg.id) {
              ws.send(JSON.stringify({ type: "toolResponse", id: msg.id, name: msg.name, result: { ok: true } }));
            } else if (msg.type === "turnComplete") {
              setStatus("listening");
            } else if (msg.type === "error") {
              addToast?.(msg.message || "Live Voice error.", "error");
              setStatus("error");
            }
          } catch {}
        };

        ws.onerror = () => {
          addToast?.("Could not connect to Cherry Live Voice.", "error");
          setStatus("error");
        };

        ws.onclose = () => {
          setStatus("idle");
        };
      } catch (err: any) {
        addToast?.(err?.message || "Microphone permission is required for Live Voice.", "error");
        stop();
      }
    },
    [addToast, playPcm24k, stop]
  );

  return {
    status,
    isMuted,
    toggleMute: () => setIsMuted((m) => !m),
    start,
    stop,
  };
}
