import { GoogleGenAI } from "@google/genai";

const PLACEHOLDER_API_KEYS = new Set([
  "MY_GEMINI_API_KEY",
  "YOUR_GEMINI_API_KEY",
  "GEMINI_API_KEY",
  "PLACEHOLDER",
  "REPLACE_ME",
  "TEST_KEY",
  "NONE",
  "NULL",
  "UNDEFINED",
]);

export function isValidGeminiKey(candidate?: unknown): candidate is string {
  if (typeof candidate !== "string") return false;
  const trimmed = candidate.trim();
  if (trimmed.length <= 10) return false;
  if (PLACEHOLDER_API_KEYS.has(trimmed.toUpperCase())) return false;
  return true;
}

export function getServerFallbackApiKey(): string {
  const raw = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || "";
  return isValidGeminiKey(raw) ? raw.trim() : "";
}

// Shared Gemini Client Helper
// We must set the 'User-Agent' header to 'aistudio-build' in httpOptions for telemetry.
export function getAiClient(customApiKey?: string): GoogleGenAI {
  const apiKey = isValidGeminiKey(customApiKey)
    ? customApiKey.trim()
    : getServerFallbackApiKey();
  return new GoogleGenAI({
    apiKey: apiKey || undefined,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
      timeout: 300000, // Explicitly configure 5-minute timeout at the SDK layer
    },
  });
}

export function resolveApiKey(reqOrKey?: any): string {
  if (isValidGeminiKey(reqOrKey)) {
    return reqOrKey.trim();
  }
  if (reqOrKey && typeof reqOrKey === "object") {
    const fromHeader = reqOrKey.headers?.["x-gemini-api-key"] || reqOrKey.headers?.["x-api-key"];
    if (isValidGeminiKey(fromHeader)) {
      return fromHeader.trim();
    }
    const fromBody = reqOrKey.body?.apiKey || reqOrKey.body?.geminiApiKey;
    if (isValidGeminiKey(fromBody)) {
      return fromBody.trim();
    }
    const fromQuery = reqOrKey.query?.apiKey || reqOrKey.query?.geminiApiKey;
    if (isValidGeminiKey(fromQuery)) {
      console.warn("[Security Notice] API key passed via query parameter. Prefer passing via x-gemini-api-key header.");
      return fromQuery.trim();
    }
  }
  return getServerFallbackApiKey();
}

export const ai = getAiClient();

// Key-scoped cooldown tracking for models that hit 429 rate limits (default 25s cooldown)
export const modelQuotaCooldownUntil = new Map<string, number>();

function getCooldownKey(model: string, customApiKey?: string): string {
  const keyTag = customApiKey && customApiKey.length > 8 ? customApiKey.slice(-6) : "env";
  return `${keyTag}:${model}`;
}

export function isModelQuotaExhausted(model: string, customApiKey?: string): boolean {
  const key = getCooldownKey(model, customApiKey);
  const until = modelQuotaCooldownUntil.get(key);
  if (!until) return false;
  if (Date.now() > until) {
    modelQuotaCooldownUntil.delete(key);
    return false;
  }
  return true;
}

export function markModelQuotaExhausted(model: string, cooldownMs = 25 * 1000, customApiKey?: string) {
  const key = getCooldownKey(model, customApiKey);
  modelQuotaCooldownUntil.set(key, Date.now() + cooldownMs);
}

// Robust generateContent helper with retry, backoff, and model fallback to handle 500, 502, 503, 429 quota limits, and high demand errors.
export async function generateContentWithRetry(
  params: { model: string; contents: any; config?: any },
  retries = 5,
  initialDelay = 1500,
  customApiKey?: string,
  customTimeoutMs?: number
) {
  const apiKey = isValidGeminiKey(customApiKey)
    ? customApiKey.trim()
    : getServerFallbackApiKey();
  if (!apiKey) {
    const missingErr = new Error("GEMINI_API_KEY is not configured. Please enter your Gemini API Key in Settings.");
    (missingErr as any).status = 401;
    (missingErr as any).needsApiKey = true;
    throw missingErr;
  }
  let delay = initialDelay;
  const originalModel = params.model;
  const client = getAiClient(apiKey);
  
  // Valid available Gemini models in priority order: gemini-3.5-flash-lite (fastest, reliable), gemini-3.8-flash
  const envTextModel = process.env.GEMINI_TEXT_MODEL?.trim();
  const fullSequence = envTextModel
    ? [envTextModel, "gemini-3.5-flash-lite", "gemini-3.8-flash"].filter((v, i, a) => a.indexOf(v) === i)
    : ["gemini-3.5-flash-lite", "gemini-3.8-flash"];
  const getCandidateModels = () => {
    let unexhausted = fullSequence.filter((m) => !isModelQuotaExhausted(m, apiKey));
    if (unexhausted.length === 0) {
      const now = Date.now();
      for (const m of fullSequence) {
        const k = getCooldownKey(m, apiKey);
        const exp = modelQuotaCooldownUntil.get(k);
        if (exp && now >= exp) modelQuotaCooldownUntil.delete(k);
      }
      unexhausted = fullSequence.filter((m) => !isModelQuotaExhausted(m, apiKey));
      if (unexhausted.length === 0) {
        // Expire the primary fast model so incoming requests can retry with backoff without locking
        modelQuotaCooldownUntil.delete(getCooldownKey("gemini-3.5-flash-lite", apiKey));
        unexhausted = ["gemini-3.5-flash-lite"];
      }
    }
    if (unexhausted.length > 0) {
      if (originalModel && unexhausted.includes(originalModel)) {
        return [originalModel, ...unexhausted.filter((m) => m !== originalModel)];
      }
      return unexhausted;
    }
    return ["gemini-3.5-flash-lite"];
  };

  const initialCandidates = getCandidateModels();
  const maxAttempts = Math.min(retries, Math.max(initialCandidates.length, 2));

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const currentCandidates = getCandidateModels();
    const modelIndex = (attempt - 1) % currentCandidates.length;
    params.model = currentCandidates[modelIndex];
    const timeoutMs = customTimeoutMs && customTimeoutMs > 3000 ? customTimeoutMs : 25000;

    // Sanitize thinkingConfig: lite models (e.g. gemini-3.5-flash-lite) do NOT support thinkingConfig and throw 400
    const requestParams = { ...params };
    const isLite = requestParams.model.includes("lite");
    const isReasoningModel = (requestParams.model.startsWith("gemini-3") || requestParams.model.startsWith("gemini-4")) && !isLite;
    if (requestParams.config?.thinkingConfig && !isReasoningModel) {
      const { thinkingConfig, ...restConfig } = requestParams.config;
      requestParams.config = restConfig;
    }

    try {
      let timeoutHandle: any;
      const generatePromise = client.models.generateContent(requestParams);
      const timeoutPromise = new Promise((_, reject) => {
        timeoutHandle = setTimeout(() => reject(new Error(`Model ${params.model} generation timed out after ${timeoutMs}ms`)), timeoutMs);
      });
      const result = await Promise.race([generatePromise, timeoutPromise]) as any;
      clearTimeout(timeoutHandle);

      const firstCandidate = result?.candidates?.[0];
      if (firstCandidate) {
        const finishReason = firstCandidate.finishReason;
        if (finishReason && finishReason !== "STOP") {
          console.warn(`[Gemini] Candidate finishReason: ${finishReason} on model ${params.model}`);
          if (finishReason === "SAFETY" || finishReason === "BLOCKLIST" || finishReason === "PROHIBITED_CONTENT") {
            throw new Error(`Gemini response filtered due to safety constraints (${finishReason}).`);
          }
          if (finishReason === "MAX_TOKENS") {
            (result as any).isTruncated = true;
          }
        }
      }

      return result;
    } catch (err: any) {
      const errMsg = err?.message || "";
      const errStatus = err?.status;
      const errString = (String(err) + " " + JSON.stringify(err)).toLowerCase();

      const isTimeout = errMsg.toLowerCase().includes("timed out") || errMsg.toLowerCase().includes("timeout") || errString.includes("timeout");

      const isQuotaOrStatus429 = errMsg.includes("429") || 
                                 errMsg.toUpperCase().includes("RESOURCE_EXHAUSTED") || 
                                 errMsg.toLowerCase().includes("quota") || 
                                 errStatus === 429 ||
                                 errString.includes("429") ||
                                 errString.includes("resource_exhausted") ||
                                 errString.includes("quota") ||
                                 errString.includes("limit_exceeded");

      const isTransient = errMsg.includes("503") || 
                          errMsg.toLowerCase().includes("unavailable") || 
                          errMsg.toLowerCase().includes("high demand") || 
                          errMsg.toLowerCase().includes("overloaded") || 
                          errStatus === 503 ||
                          errString.includes("503") ||
                          errString.includes("unavailable") ||
                          errString.includes("high demand") ||
                          errString.includes("overloaded") ||
                          errString.includes("service unavailable");

      if (isQuotaOrStatus429) {
        markModelQuotaExhausted(params.model, 25 * 1000, apiKey);
      } else if (isTransient) {
        // High demand 503 spike: cooldown for 15 seconds to allow failover to alternate candidate
        markModelQuotaExhausted(params.model, 15 * 1000, apiKey);
      } else if (isTimeout) {
        // Timed out: cooldown for 30 seconds to failover immediately to faster candidate
        markModelQuotaExhausted(params.model, 30 * 1000, apiKey);
      }

      // Check strictly for authentication errors ONLY (and NOT 429 quota exhaustion)
      const isAuthError = !isQuotaOrStatus429 && (
                          errMsg.includes("403") ||
                          errMsg.includes("401") ||
                          errMsg.includes("insufficient authentication scopes") ||
                          errStatus === 403 ||
                          errStatus === 401 ||
                          errString.includes("permission_denied") ||
                          errString.includes("access_token_scope_insufficient") ||
                          errString.includes("insufficient authentication scopes") ||
                          errString.includes("api_key_invalid") ||
                          errString.includes("unauthenticated")
      );

      if (isAuthError) {
        console.warn(`[REST Server] Gemini API authentication notice (403/401/Scope): ${errMsg || "Check GEMINI_API_KEY in Secrets"}`);
        throw new Error(`Gemini API authentication notice: ${errMsg || "Authentication scope or API key missing"}`);
      }

      const isServerError = errMsg.includes("500") ||
                            errMsg.includes("502") ||
                            errMsg.includes("504") ||
                            errMsg.toLowerCase().includes("internal error") ||
                            errMsg.toLowerCase().includes("internal") ||
                            errStatus === 500 ||
                            errStatus === 502 ||
                            errStatus === 504 ||
                            errString.includes("500") ||
                            errString.includes("internal error") ||
                            errString.includes("bad gateway") ||
                            errString.includes("gateway timeout") ||
                            errString.includes("generation request failed");

      const isNetworkError = errString.includes("fetch failed") ||
                             errString.includes("network") ||
                             errString.includes("disconnect") ||
                             errString.includes("econnreset") ||
                             errString.includes("econnrefused") ||
                             errString.includes("closed") ||
                             errString.includes("socket");

      const isRetryable = isTransient || isServerError || isQuotaOrStatus429 || isNetworkError || isTimeout;

      const remainingCandidates = getCandidateModels();
      if (isQuotaOrStatus429 && attempt >= maxAttempts) {
        console.warn(`[REST Server] Gemini rate limit reached for "${params.model}". Engaging local domain synthesizer.`);
        const quotaErr = new Error("RESOURCE_EXHAUSTED: Gemini API rate limit reached.");
        (quotaErr as any).status = 429;
        (quotaErr as any).isQuota = true;
        throw quotaErr;
      }

      if (isRetryable && attempt < maxAttempts && remainingCandidates.length > 0) {
        const nextModel = remainingCandidates[attempt % remainingCandidates.length];
        const waitTime = isQuotaOrStatus429 ? 50 : (isTransient ? 300 : isTimeout ? 500 : delay);
        
        console.warn(
          `[REST Server] API non-fatal issue on model "${params.model}" (Attempt ${attempt}/${maxAttempts}, ` +
          `${isQuotaOrStatus429 ? "quota" : isTimeout ? "timeout" : isServerError ? "server-internal" : isNetworkError ? "network" : "demand spike"}). ` +
          `Falling back to "${nextModel}" in ${waitTime}ms...`
        );
        
        // Wait before retry (rapid 50ms switch for quota fallback to alternative models, 300ms for demand spikes, exponential backoff for server/network errors)
        await new Promise((resolve) => setTimeout(resolve, waitTime));
        if (!isTransient && !isQuotaOrStatus429 && !isTimeout) delay *= 1.5;
        if (isQuotaOrStatus429) {
          console.warn(`[REST Server] Gemini API quota limit reached on "${params.model}". Failover to "${nextModel}".`);
        } else if (isTimeout) {
          console.warn(`[REST Server] Model "${params.model}" generation timed out after ${timeoutMs}ms. Failing over to "${nextModel}".`);
        } else {
          console.error(`[REST Server] API Call error on model "${params.model}" (Attempt ${attempt}/${maxAttempts}):`, errMsg || err);
        }
        continue;
      }

      // If not retryable or all attempts exhausted, throw error
      throw err;
    }
  }
}

// Standard API error response handler with 429 quota detection
export function sendApiError(res: any, defaultPrefix: string, err: any) {
  const errMsg = err?.message || err?.toString() || "";
  const upperMsg = errMsg.toUpperCase();
  const isMissingKey = Boolean(err?.needsApiKey) || errMsg.includes("GEMINI_API_KEY is not configured");
  const isInvalidKey =
    !isMissingKey &&
    (upperMsg.includes("API_KEY_INVALID") ||
      upperMsg.includes("API KEY NOT VALID") ||
      err?.status === 401 ||
      err?.status === 403 ||
      (errMsg.includes("403") && upperMsg.includes("API KEY")));
  const needsApiKey = isMissingKey || isInvalidKey;
  const isQuota = !needsApiKey && (
                  errMsg.includes("429") || 
                  upperMsg.includes("RESOURCE_EXHAUSTED") || 
                  errMsg.toLowerCase().includes("quota") ||
                  errMsg.toLowerCase().includes("rate limit") ||
                  err?.status === 429);
  const status = needsApiKey ? 401 : (isQuota ? 429 : 500);
  return res.status(status).json({ 
    error: `${defaultPrefix}: ${errMsg}`, 
    isQuota,
    needsApiKey,
    invalidApiKey: isInvalidKey,
    code: status 
  });
}
