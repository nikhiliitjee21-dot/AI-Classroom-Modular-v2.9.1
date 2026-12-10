import { generateContentWithRetry } from "../config/gemini";
import {
  getTranscriptWindow,
  getYoutubeLectureData,
  YoutubeLectureMetadata,
} from "./youtubeTranscriptService";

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

export interface YoutubeDoubtResponse {
  answer: string;
  timestampLabel: string;
  usedCaptions: boolean;
  whiteboardPrompt: string;
}

function formatTimestampLabel(sec: number): string {
  const safe = Math.max(0, Math.floor(sec));
  const mins = Math.floor(safe / 60);
  const rem = safe % 60;
  return `${mins}:${String(rem).padStart(2, "0")}`;
}

function parseJsonSafe<T>(raw: string, fallback: T): T {
  try {
    const cleaned = raw.replace(/```json\s*/gi, "").replace(/```/g, "").trim();
    return JSON.parse(cleaned) as T;
  } catch {
    return fallback;
  }
}

export async function analyzeYoutubeLecture(urlOrId: string, apiKey?: string): Promise<YoutubeLectureAnalysis> {
  const meta: YoutubeLectureMetadata = await getYoutubeLectureData(urlOrId);

  const fallback: YoutubeLectureAnalysis = {
    videoId: meta.videoId,
    title: meta.title,
    authorName: meta.authorName,
    thumbnailUrl: meta.thumbnailUrl,
    hasCaptions: meta.hasCaptions,
    summary: meta.hasCaptions
      ? `Lecture overview for "${meta.title}".`
      : `Captions are not available for "${meta.title}". You can still watch the lecture and ask Cherry Ma'am doubts at any timestamp or upload a frame screenshot.`,
    keyTakeaways: [
      "Watch the lecture and pause at any confusing step to ask Cherry Ma'am.",
      "Use the Quiz & Cheat Sheet tabs after watching to test your understanding.",
    ],
    chapters: [{ title: "Start of Lecture", startSec: 0, timestampLabel: "0:00", summary: meta.title }],
  };

  const sampledTranscript = meta.hasCaptions
    ? meta.segments
        .filter((_, idx) => idx % 2 === 0 || meta.segments.length < 120)
        .slice(0, 180)
        .map((s) => `[${formatTimestampLabel(s.startSec)} | ${Math.floor(s.startSec)}s] ${s.text}`)
        .join("\n")
    : "";

  const prompt = `You are Cherry Ma'am, an expert Indian school teacher.
Watch and listen to this YouTube lecture carefully and return ONLY valid JSON (no markdown fences) with this exact shape:
{
  "summary": "2-3 sentence clear summary in simple Hinglish/English of what is actually taught in this video",
  "keyTakeaways": ["point 1", "point 2", "point 3", "point 4"],
  "chapters": [
    { "title": "Short Chapter Title", "startSec": 0, "summary": "1-line what is taught here" }
  ]
}

Video Title: ${meta.title}
Channel: ${meta.authorName || "Unknown"}
${sampledTranscript ? `Timestamped Transcript:\n${sampledTranscript}` : ""}`;

  try {
    const youtubeUrl = `https://www.youtube.com/watch?v=${meta.videoId}`;
    const response = await generateContentWithRetry(
      {
        model: "gemini-2.5-flash",
        contents: [
          {
            role: "user",
            parts: [
              { fileData: { fileUri: youtubeUrl } },
              { text: prompt },
            ],
          },
        ],
      },
      5,
      1500,
      apiKey,
      90000
    );
    const text = response?.text || "";
    const parsed = parseJsonSafe<{
      summary?: string;
      keyTakeaways?: string[];
      chapters?: Array<{ title?: string; startSec?: number; summary?: string }>;
    }>(text, {});

    const chapters: YoutubeChapter[] =
      Array.isArray(parsed.chapters) && parsed.chapters.length > 0
        ? parsed.chapters.map((ch) => {
            const startSec = Math.max(0, Number(ch.startSec) || 0);
            return {
              title: ch.title || "Topic",
              startSec,
              timestampLabel: formatTimestampLabel(startSec),
              summary: ch.summary || "",
            };
          })
        : fallback.chapters;

    return {
      videoId: meta.videoId,
      title: meta.title,
      authorName: meta.authorName,
      thumbnailUrl: meta.thumbnailUrl,
      hasCaptions: true,
      summary: parsed.summary || fallback.summary,
      keyTakeaways:
        Array.isArray(parsed.keyTakeaways) && parsed.keyTakeaways.length > 0
          ? parsed.keyTakeaways
          : fallback.keyTakeaways,
      chapters,
    };
  } catch (err) {
    console.warn("[YouTubeAI] analyzeYoutubeLecture fallback:", err);
    return fallback;
  }
}

export async function solveYoutubeDoubt(params: {
  urlOrId: string;
  timestampSec: number;
  question: string;
  screenshotBase64?: string;
  apiKey?: string;
}): Promise<YoutubeDoubtResponse> {
  const { urlOrId, timestampSec, question, screenshotBase64, apiKey } = params;
  const timestampLabel = formatTimestampLabel(timestampSec);
  const meta = await getYoutubeLectureData(urlOrId);
  const windowText = meta.hasCaptions ? getTranscriptWindow(meta.segments, timestampSec, 60) : "";

  const prompt = `You are Cherry Ma'am, a warm, crystal-clear Indian teacher helping a student who paused a YouTube lecture at ${timestampLabel}.
Video Title: ${meta.title}
${windowText ? `Transcript around ${timestampLabel} (+/- 60s):\n${windowText}` : "Note: Captions were unavailable for this video; rely on the student's question and any attached frame."}

Student's Doubt at ${timestampLabel}: "${question}"

Explain the exact concept clearly in simple Hinglish/English, step-by-step, so the student's doubt is 100% cleared. Keep it concise and encouraging.`;

  const youtubeUrl = `https://www.youtube.com/watch?v=${meta.videoId}`;
  const parts: any[] = [
    { fileData: { fileUri: youtubeUrl } },
    { text: prompt },
  ];
  if (screenshotBase64) {
    const cleanBase64 = screenshotBase64.replace(/^data:image\/\w+;base64,/, "");
    parts.push({
      inlineData: {
        mimeType: "image/jpeg",
        data: cleanBase64,
      },
    });
  }

  const response = await generateContentWithRetry(
    {
      model: "gemini-2.5-flash",
      contents: [{ role: "user", parts }],
    },
    5,
    1500,
    apiKey,
    90000
  );

  const answer =
    response?.text?.trim() ||
    `At ${timestampLabel}, let's break down "${question}" step by step. Please try again if you need more detail.`;

  return {
    answer,
    timestampLabel,
    usedCaptions: Boolean(windowText),
    whiteboardPrompt: `Explain this YouTube lecture doubt from "${meta.title}" at ${timestampLabel}: ${question}. Context: ${windowText.slice(0, 400)}`,
  };
}

export interface YoutubeQuizQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface YoutubeCheatSheet {
  title: string;
  formulasAndDefinitions: string[];
  quickRevisionPoints: string[];
  commonMistakesToAvoid: string[];
  diagramSvg?: string;
  diagramCaption?: string;
}

export async function generateYoutubeQuiz(
  urlOrId: string,
  count = 6,
  apiKey?: string
): Promise<{ videoId: string; title: string; questions: YoutubeQuizQuestion[] }> {
  const meta = await getYoutubeLectureData(urlOrId);
  const safeCount = Math.min(10, Math.max(3, count));
  const transcriptSnippet = meta.transcriptText
    ? meta.transcriptText.slice(0, 8000)
    : `Lecture Title: ${meta.title}`;

  const prompt = `You are Cherry Ma'am. Create ${safeCount} high-quality MCQ practice questions based on this YouTube lecture.
Return ONLY valid JSON (no markdown fences) with this exact shape:
{
  "questions": [
    {
      "question": "Question text",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correctIndex": 0,
      "explanation": "1-2 line explanation in simple Hinglish/English"
    }
  ]
}

Video Title: ${meta.title}
Lecture Content:
${transcriptSnippet}`;

  const youtubeUrl = `https://www.youtube.com/watch?v=${meta.videoId}`;
  const response = await generateContentWithRetry(
    {
      model: "gemini-2.5-flash",
      contents: [
        {
          role: "user",
          parts: [
            { fileData: { fileUri: youtubeUrl } },
            { text: prompt },
          ],
        },
      ],
    },
    5,
    1500,
    apiKey,
    90000
  );

  const parsed = parseJsonSafe<{ questions?: YoutubeQuizQuestion[] }>(response?.text || "", {});
  const questions = Array.isArray(parsed.questions) ? parsed.questions : [];
  return { videoId: meta.videoId, title: meta.title, questions };
}

export async function generateYoutubeCheatSheet(urlOrId: string, apiKey?: string): Promise<YoutubeCheatSheet> {
  const meta = await getYoutubeLectureData(urlOrId);
  const transcriptSnippet = meta.transcriptText
    ? meta.transcriptText.slice(0, 8000)
    : `Lecture Title: ${meta.title}`;

  const prompt = `You are Cherry Ma'am. Create a crisp, exam-ready Cheat Sheet from this YouTube lecture, including 1 clean, colorful educational SVG diagram/flowchart.
Return ONLY valid JSON (no markdown fences) with this exact shape:
{
  "title": "${meta.title}",
  "formulasAndDefinitions": ["Formula or definition 1", "Formula or definition 2"],
  "quickRevisionPoints": ["Key point 1", "Key point 2", "Key point 3"],
  "commonMistakesToAvoid": ["Mistake 1", "Mistake 2"],
  "diagramCaption": "Short 1-line title for the diagram",
  "diagramSvg": "<svg viewBox='0 0 520 220' xmlns='http://www.w3.org/2000/svg'>...clean colorful boxes, arrows, labels...</svg>"
}

Lecture Content:
${transcriptSnippet}`;

  const youtubeUrl = `https://www.youtube.com/watch?v=${meta.videoId}`;
  const response = await generateContentWithRetry(
    {
      model: "gemini-2.5-flash",
      contents: [
        {
          role: "user",
          parts: [
            { fileData: { fileUri: youtubeUrl } },
            { text: prompt },
          ],
        },
      ],
    },
    5,
    1500,
    apiKey,
    90000
  );

  const parsed = parseJsonSafe<Partial<YoutubeCheatSheet>>(response?.text || "", {});
  return {
    title: parsed.title || meta.title,
    formulasAndDefinitions: Array.isArray(parsed.formulasAndDefinitions) ? parsed.formulasAndDefinitions : [],
    quickRevisionPoints: Array.isArray(parsed.quickRevisionPoints) ? parsed.quickRevisionPoints : [],
    commonMistakesToAvoid: Array.isArray(parsed.commonMistakesToAvoid) ? parsed.commonMistakesToAvoid : [],
    diagramSvg: typeof parsed.diagramSvg === "string" && parsed.diagramSvg.includes("<svg") ? parsed.diagramSvg : undefined,
    diagramCaption: typeof parsed.diagramCaption === "string" ? parsed.diagramCaption : undefined,
  };
}
