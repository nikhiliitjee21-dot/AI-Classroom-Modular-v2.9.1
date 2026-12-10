import { Router, Request, Response } from "express";
import {
  analyzeYoutubeLecture,
  generateYoutubeCheatSheet,
  generateYoutubeQuiz,
  solveYoutubeDoubt,
} from "../services/youtubeLectureAiService";

const router = Router();

router.post("/api/youtube/analyze", async (req: Request, res: Response) => {
  try {
    const { url } = req.body || {};
    if (!url || typeof url !== "string") {
      return res.status(400).json({ error: "YouTube URL or video ID is required." });
    }
    const apiKey = (req.headers["x-gemini-api-key"] || req.headers["x-api-key"]) as string | undefined;
    const analysis = await analyzeYoutubeLecture(url, apiKey);
    return res.json(analysis);
  } catch (error: any) {
    console.error("[YouTubeRoutes] /api/youtube/analyze error:", error);
    return res.status(400).json({ error: error?.message || "Failed to analyze YouTube lecture." });
  }
});

router.post("/api/youtube/doubt", async (req: Request, res: Response) => {
  try {
    const { url, timestampSec, question, screenshotBase64 } = req.body || {};
    if (!url || typeof url !== "string") {
      return res.status(400).json({ error: "YouTube URL or video ID is required." });
    }
    if (!question || typeof question !== "string") {
      return res.status(400).json({ error: "Doubt question is required." });
    }
    const apiKey = (req.headers["x-gemini-api-key"] || req.headers["x-api-key"]) as string | undefined;
    const result = await solveYoutubeDoubt({
      urlOrId: url,
      timestampSec: Number(timestampSec) || 0,
      question,
      screenshotBase64: typeof screenshotBase64 === "string" ? screenshotBase64 : undefined,
      apiKey,
    });
    return res.json(result);
  } catch (error: any) {
    console.error("[YouTubeRoutes] /api/youtube/doubt error:", error);
    return res.status(500).json({ error: error?.message || "Failed to solve YouTube doubt." });
  }
});

router.post("/api/youtube/quiz", async (req: Request, res: Response) => {
  try {
    const { url, count } = req.body || {};
    if (!url || typeof url !== "string") {
      return res.status(400).json({ error: "YouTube URL or video ID is required." });
    }
    const apiKey = (req.headers["x-gemini-api-key"] || req.headers["x-api-key"]) as string | undefined;
    const quiz = await generateYoutubeQuiz(url, Number(count) || 6, apiKey);
    return res.json(quiz);
  } catch (error: any) {
    console.error("[YouTubeRoutes] /api/youtube/quiz error:", error);
    return res.status(500).json({ error: error?.message || "Failed to generate YouTube quiz." });
  }
});

router.post("/api/youtube/cheatsheet", async (req: Request, res: Response) => {
  try {
    const { url } = req.body || {};
    if (!url || typeof url !== "string") {
      return res.status(400).json({ error: "YouTube URL or video ID is required." });
    }
    const apiKey = (req.headers["x-gemini-api-key"] || req.headers["x-api-key"]) as string | undefined;
    const sheet = await generateYoutubeCheatSheet(url, apiKey);
    return res.json(sheet);
  } catch (error: any) {
    console.error("[YouTubeRoutes] /api/youtube/cheatsheet error:", error);
    return res.status(500).json({ error: error?.message || "Failed to generate YouTube cheat sheet." });
  }
});

export default router;
