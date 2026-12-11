import { WebSocketServer, WebSocket } from "ws";
import { GoogleGenAI, Modality } from "@google/genai";
import { resolveApiKey } from "../config/gemini";
import { getYoutubeLectureData, getTranscriptWindow } from "../services/youtubeTranscriptService";
import { analyzeYoutubeLecture } from "../services/youtubeLectureAiService";

export function attachYoutubeLiveSocket(wssYoutubeLive: WebSocketServer): void {
  wssYoutubeLive.on("connection", async (clientWs: WebSocket, req) => {
    let session: any = null;
    try {
      const host = req.headers.host || "localhost";
      const requestUrl = req.url ? new URL(req.url, `http://${host}`) : null;
      const apiKey = resolveApiKey(
        requestUrl?.searchParams.get("apiKey") ||
          (req.headers["x-gemini-api-key"] as string | undefined) ||
          (req.headers["x-api-key"] as string | undefined)
      );

      if (!apiKey) {
        clientWs.send(JSON.stringify({ type: "error", message: "Gemini API Key is required." }));
        clientWs.close();
        return;
      }

      const videoId = requestUrl?.searchParams.get("videoId") || "";
      const timestampLabel = requestUrl?.searchParams.get("timestampLabel") || "0:00";
      const timestampSec = Number(requestUrl?.searchParams.get("timestampSec") || "0") || 0;

      let videoTitle = `YouTube Lecture (${videoId})`;
      let teacherName = "the teacher";
      let videoSummary = "";
      let chaptersText = "";
      let transcriptContext = "";
      if (videoId) {
        try {
          const [meta, analysis] = await Promise.all([
            getYoutubeLectureData(videoId),
            analyzeYoutubeLecture(videoId, apiKey).catch(() => null),
          ]);
          videoTitle = analysis?.title || meta.title || videoTitle;
          teacherName = analysis?.authorName || meta.authorName || teacherName;
          videoSummary = analysis?.summary || "";
          if (analysis?.chapters?.length) {
            chaptersText = analysis.chapters
              .map((c) => `- [${c.timestampLabel}] ${c.title}: ${c.summary}`)
              .join("\n");
          }
          if (meta.hasCaptions) {
            transcriptContext = getTranscriptWindow(meta.segments, timestampSec, 90);
          }
        } catch {}
      }

      const systemInstruction = `You are Cherry Ma'am, a warm, encouraging Indian teacher sitting right beside the student in this YouTube video classroom, watching the entire lecture together with them.
DO NOT mention any whiteboard or "1-on-1 personal session on whiteboard".

Video Title: ${videoTitle}
Video Teacher / Channel: ${teacherName}
YouTube URL: https://www.youtube.com/watch?v=${videoId}
Paused Timestamp: ${timestampLabel}
${videoSummary ? `Lecture Overview:\n${videoSummary}\n` : ""}${chaptersText ? `Chapters & Topics Taught:\n${chaptersText}\n` : ""}${transcriptContext ? `Transcript around ${timestampLabel}:\n${transcriptContext}\n` : ""}
PEDAGOGICAL RULES:
1. Act as if you are watching ${teacherName}'s lecture live with the student—you know everything ${teacherName} said, wrote on the board, drew, and explained. Explain on behalf of ${teacherName} in simple, natural Hinglish/English.
2. Keep turns conversational, concise, and Socratic—ask a quick guiding question to check understanding.
3. You know what is taught from 0:00 up to ${timestampLabel}. Clear any doubt up to ${timestampLabel} crystal-clearly.
4. If the student asks about a topic taught AFTER ${timestampLabel}, warmly tell them: "Yeh topic video me aage (${timestampLabel} ke baad) discuss hua hai — pehle ek baar video ko wahan tak khud dekh kar samajhne ki koshish karein, aur agar doubt rahe to wahan pause karke mujhse poochhna!"`;

      const ai = new GoogleGenAI({ apiKey });
      const liveModel = process.env.GEMINI_LIVE_MODEL || "gemini-2.5-flash-native-audio-preview-12-2025";

      session = await ai.live.connect({
        model: liveModel,
        config: {
          responseModalities: [Modality.AUDIO],
          systemInstruction: { parts: [{ text: systemInstruction }] },
        },
        callbacks: {
          onopen: () => {
            if (clientWs.readyState === WebSocket.OPEN) {
              clientWs.send(JSON.stringify({ type: "ready" }));
            }
          },
          onmessage: (msg: any) => {
            if (clientWs.readyState !== WebSocket.OPEN) return;
            const parts = msg?.serverContent?.modelTurn?.parts || [];
            for (const part of parts) {
              if (part.inlineData?.data) {
                clientWs.send(JSON.stringify({ type: "audio", data: part.inlineData.data }));
              }
            }
            if (msg?.serverContent?.turnComplete) {
              clientWs.send(JSON.stringify({ type: "turnComplete" }));
            }
          },
          onerror: (err: any) => {
            if (clientWs.readyState === WebSocket.OPEN) {
              clientWs.send(JSON.stringify({ type: "error", message: err?.message || "Live Voice error" }));
            }
          },
          onclose: () => {
            if (clientWs.readyState === WebSocket.OPEN) clientWs.close();
          },
        },
      });

      // Kick off warm greeting grounded in the YouTube lecture
      session.sendClientContent({
        turns: [
          {
            role: "user",
            parts: [
              {
                text: `I just paused the YouTube lecture "${videoTitle}" at ${timestampLabel}. Greet me briefly in Hinglish and ask what doubt I have at ${timestampLabel}.`,
              },
            ],
          },
        ],
        turnComplete: true,
      });

      clientWs.on("message", (raw: Buffer) => {
        try {
          const parsed = JSON.parse(raw.toString());
          if (parsed.type === "audio" && parsed.data && session) {
            session.sendRealtimeInput({
              media: { mimeType: "audio/pcm;rate=16000", data: parsed.data },
            });
          } else if (parsed.type === "frame" && parsed.data && session) {
            const cleanBase64 = String(parsed.data).replace(/^data:image\/\w+;base64,/, "");
            session.sendClientContent({
              turns: [
                {
                  role: "user",
                  parts: [
                    { inlineData: { mimeType: "image/jpeg", data: cleanBase64 } },
                    { text: `Here is the screenshot of the video at ${timestampLabel}. Please look at what is written/drawn on the board.` },
                  ],
                },
              ],
              turnComplete: false,
            });
          }
        } catch {}
      });

      clientWs.on("close", () => {
        try {
          session?.close?.();
        } catch {}
      });
    } catch (err: any) {
      if (clientWs.readyState === WebSocket.OPEN) {
        clientWs.send(JSON.stringify({ type: "error", message: err?.message || "Failed to start YouTube Live Voice" }));
        clientWs.close();
      }
    }
  });
}
