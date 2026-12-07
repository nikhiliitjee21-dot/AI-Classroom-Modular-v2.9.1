/**
 * geminiModelDiscovery.ts
 * Hybrid Gemini Model Auto-Discovery + .env Override.
 * Queries Gemini's models.list endpoint (cached 6h) to automatically detect
 * active Text/Vision (generateContent) and Live Voice (bidiGenerateContent) models.
 */

interface DiscoveredModelsCache {
  textModel: string | null;
  liveModel: string | null;
  fetchedAt: number;
}

const CACHE_TTL_MS = 6 * 60 * 60 * 1000;
let cache: DiscoveredModelsCache = { textModel: null, liveModel: null, fetchedAt: 0 };

function normalizeModelName(rawName: string): string {
  return rawName.replace(/^models\//i, "").trim();
}

export async function discoverActiveGeminiModels(apiKey?: string): Promise<{
  textModel: string | null;
  liveModel: string | null;
}> {
  const envText = process.env.GEMINI_TEXT_MODEL?.trim() || null;
  const envLive = process.env.GEMINI_LIVE_MODEL?.trim() || null;

  if (envText && envLive) {
    return { textModel: envText, liveModel: envLive };
  }

  const now = Date.now();
  if (now - cache.fetchedAt < CACHE_TTL_MS && (cache.textModel || cache.liveModel)) {
    return {
      textModel: envText || cache.textModel,
      liveModel: envLive || cache.liveModel,
    };
  }

  const key = apiKey || process.env.GEMINI_API_KEY || "";
  if (!key) {
    return { textModel: envText, liveModel: envLive };
  }

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(key)}`
    );
    if (!res.ok) {
      return { textModel: envText || cache.textModel, liveModel: envLive || cache.liveModel };
    }
    const data = (await res.json()) as {
      models?: Array<{ name?: string; supportedGenerationMethods?: string[] }>;
    };
    const models = Array.isArray(data?.models) ? data.models : [];

    const liveCandidates = models
      .filter(
        (m) =>
          m.name &&
          m.supportedGenerationMethods?.includes("bidiGenerateContent") &&
          /flash|live/i.test(m.name)
      )
      .map((m) => normalizeModelName(m.name!));

    const textCandidates = models
      .filter(
        (m) =>
          m.name &&
          m.supportedGenerationMethods?.includes("generateContent") &&
          /flash/i.test(m.name) &&
          !/live|tts|image|thinking/i.test(m.name)
      )
      .map((m) => normalizeModelName(m.name!));

    const discoveredLive = liveCandidates[liveCandidates.length - 1] || null;
    const discoveredText = textCandidates[textCandidates.length - 1] || null;

    cache = {
      textModel: discoveredText,
      liveModel: discoveredLive,
      fetchedAt: now,
    };

    return {
      textModel: envText || discoveredText,
      liveModel: envLive || discoveredLive,
    };
  } catch {
    return { textModel: envText || cache.textModel, liveModel: envLive || cache.liveModel };
  }
}
