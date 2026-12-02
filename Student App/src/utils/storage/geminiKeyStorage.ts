import { safeGetItem, safeSetItem, safeRemoveItem } from "./safeStorage";

export interface StoredApiKey {
  id: string;
  key: string;
  label: string;
  status: "active" | "standby" | "rate_limited" | "invalid" | "exhausted";
  addedAt: number;
  lastUsed?: number;
  cooldownUntil?: number;
  requestCountInWindow?: number;
  [key: string]: any;
}

const GEMINI_API_KEY_STORAGE = "cherry_custom_gemini_api_key";
const GEMINI_API_KEYS_POOL_STORAGE = "cherry_gemini_api_keys_pool";

export function getAllStoredApiKeys(): StoredApiKey[] {
  try {
    const raw = safeGetItem(GEMINI_API_KEYS_POOL_STORAGE, "[]");
    const list: StoredApiKey[] = JSON.parse(raw);
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

export function saveAllStoredApiKeys(keys: StoredApiKey[]): void {
  safeSetItem(GEMINI_API_KEYS_POOL_STORAGE, JSON.stringify(keys));
}

export function getActiveApiKey(): string {
  // 1. Check active key from pool
  const pool = getAllStoredApiKeys();
  const activeFromPool = pool.find((k) => k.status === "active");
  if (activeFromPool?.key) {
    return activeFromPool.key.trim();
  }

  // 2. Check legacy single key storage
  const custom = safeGetItem(GEMINI_API_KEY_STORAGE, "");
  if (custom && custom.trim().length > 10) {
    return custom.trim();
  }

  return "";
}

export function addStoredApiKey(key: string, label: string): StoredApiKey {
  const cleanKey = key.trim();
  const pool = getAllStoredApiKeys();
  const id = `key_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
  const isFirst = pool.length === 0;

  const newKeyItem: StoredApiKey = {
    id,
    key: cleanKey,
    label: label || `Key ${pool.length + 1}`,
    status: isFirst ? "active" : "standby",
    addedAt: Date.now(),
  };

  const updated = isFirst
    ? [newKeyItem]
    : pool.map((k) => (k.status === "active" ? k : k)).concat(newKeyItem);

  saveAllStoredApiKeys(updated);

  if (isFirst) {
    safeSetItem(GEMINI_API_KEY_STORAGE, cleanKey);
  }

  return newKeyItem;
}

export function removeStoredApiKey(id: string): void {
  const pool = getAllStoredApiKeys();
  const target = pool.find((k) => k.id === id);
  const remaining = pool.filter((k) => k.id !== id);

  if (target?.status === "active" && remaining.length > 0) {
    remaining[0].status = "active";
    safeSetItem(GEMINI_API_KEY_STORAGE, remaining[0].key);
  } else if (remaining.length === 0) {
    safeRemoveItem(GEMINI_API_KEY_STORAGE);
  }

  saveAllStoredApiKeys(remaining);
}

export function setActiveApiKey(idOrKey: string): void {
  const pool = getAllStoredApiKeys();
  const matchedById = pool.find((k) => k.id === idOrKey);

  if (matchedById) {
    const updated = pool.map((k) => ({
      ...k,
      status: (k.id === idOrKey ? "active" : "standby") as StoredApiKey["status"],
    }));
    saveAllStoredApiKeys(updated);
    safeSetItem(GEMINI_API_KEY_STORAGE, matchedById.key);
    return;
  }

  // Handle direct key passed
  if (!idOrKey || !idOrKey.trim()) {
    safeRemoveItem(GEMINI_API_KEY_STORAGE);
  } else {
    safeSetItem(GEMINI_API_KEY_STORAGE, idOrKey.trim());
  }
}

export function removeActiveApiKey(): void {
  safeRemoveItem(GEMINI_API_KEY_STORAGE);
}

export function clearAllStoredApiKeys(): void {
  safeRemoveItem(GEMINI_API_KEYS_POOL_STORAGE);
  safeRemoveItem(GEMINI_API_KEY_STORAGE);
}

export function resetKeyStatus(id: string, newStatus: StoredApiKey["status"]): void {
  const pool = getAllStoredApiKeys();
  const updated = pool.map((k) => (k.id === id ? { ...k, status: newStatus } : k));
  saveAllStoredApiKeys(updated);
}

export function markApiKeyInvalid(keyValue: string): void {
  const cleanKey = keyValue.trim();
  if (!cleanKey) return;
  const pool = getAllStoredApiKeys();
  const updated = pool.map((k) =>
    k.key.trim() === cleanKey ? { ...k, status: "invalid" as const } : k
  );
  saveAllStoredApiKeys(updated);
}

export function handleUnauthorizedApiResponse(res: Response, usedKey?: string): void {
  if (res.status !== 401 || typeof window === "undefined") return;
  res
    .clone()
    .json()
    .then((body) => {
      if (body?.invalidApiKey && usedKey) {
        markApiKeyInvalid(usedKey);
      }
      if (
        body?.needsApiKey ||
        body?.invalidApiKey ||
        String(body?.error || "").includes("GEMINI_API_KEY")
      ) {
        window.dispatchEvent(new CustomEvent("cherry_missing_api_key"));
      }
    })
    .catch(() => {});
}

export function failoverFromRateLimitedKey(
  failedKey: string,
  cooldownMs = 60_000
): string | null {
  const cleanFailed = failedKey.trim();
  if (!cleanFailed) return null;

  const now = Date.now();
  const pool = getAllStoredApiKeys().map((k) => {
    if (k.status === "rate_limited" && k.cooldownUntil && k.cooldownUntil <= now) {
      return { ...k, status: "standby" as const, cooldownUntil: undefined };
    }
    return k;
  });

  const standby = pool.find(
    (k) => k.status === "standby" && k.key.trim() !== cleanFailed
  );
  if (!standby) {
    saveAllStoredApiKeys(pool);
    return null;
  }

  const updated = pool.map((k) => {
    if (k.key.trim() === cleanFailed) {
      return {
        ...k,
        status: "rate_limited" as const,
        cooldownUntil: now + cooldownMs,
      };
    }
    if (k.id === standby.id) {
      return {
        ...k,
        status: "active" as const,
        cooldownUntil: undefined,
        lastUsed: now,
      };
    }
    return k;
  });

  saveAllStoredApiKeys(updated);
  safeSetItem(GEMINI_API_KEY_STORAGE, standby.key.trim());
  return standby.key.trim();
}

export function maskApiKey(key: string): string {
  if (!key || key.length < 8) return "••••••••";
  return `${key.slice(0, 4)}••••••••${key.slice(-4)}`;
}

export async function validateGeminiApiKey(key: string): Promise<{
  valid: boolean;
  message?: string;
  model?: string;
}> {
  const cleanKey = key.trim();
  if (!cleanKey || cleanKey.length < 15) {
    return { valid: false, message: "Invalid API Key format." };
  }

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models?key=${cleanKey}`
    );
    if (res.ok) {
      return { valid: true, model: "gemini-2.5-flash" };
    } else {
      const errData = await res.json().catch(() => ({}));
      return {
        valid: false,
        message: errData?.error?.message || "Verification rejected by Google API.",
      };
    }
  } catch {
    // Direct Google API fetch failed (CORS/network); fall back to backend validator
    try {
      const envBase = (import.meta.env.VITE_API_URL || "").trim().replace(/\/+$/, "");
      const validateUrl = envBase
        ? `${envBase}/api/validate-gemini-key`
        : "/api/validate-gemini-key";
      const backendRes = await fetch(validateUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-gemini-api-key": cleanKey,
        },
        ...(envBase ? { credentials: "include" as RequestCredentials } : {}),
      });
      const backendData = await backendRes.json().catch(() => ({}));
      if (backendRes.ok && backendData?.valid) {
        return {
          valid: true,
          message: backendData.message,
          model: backendData.model || "gemini-3.8-flash",
        };
      }
      if (backendRes.status >= 400 && backendRes.status < 500) {
        return {
          valid: false,
          message: backendData?.error || "Verification rejected by backend validator.",
        };
      }
    } catch {}
    return {
      valid: true,
      message: "Key saved locally (validation deferred).",
      model: "gemini-2.5-flash",
    };
  }
}

export function hasCustomGeminiApiKey(): boolean {
  const key = getActiveApiKey();
  return Boolean(key && key.length > 10);
}

export const isCustomApiKeyConfigured = hasCustomGeminiApiKey;

export async function fetchWithKeyFailover(
  url: string,
  options: RequestInit = {}
): Promise<Response> {
  const envBase = (import.meta.env.VITE_API_URL || "").trim().replace(/\/+$/, "");
  const targetUrl = url.startsWith("/") && envBase ? `${envBase}${url}` : url;
  const activeKey = getActiveApiKey();
  const headers = new Headers(options.headers || {});
  if (activeKey && !headers.has("x-gemini-api-key")) {
    headers.set("x-gemini-api-key", activeKey);
  }

  const enhancedOptions: RequestInit = {
    ...(envBase ? { credentials: "include" as RequestCredentials } : {}),
    ...options,
    headers,
  };

  try {
    const res = await fetch(targetUrl, enhancedOptions);

    // If rate limit hit (429) and multiple keys exist, mark cooldown & switch key once
    if (res.status === 429 && activeKey) {
      const standbyKey = failoverFromRateLimitedKey(activeKey);
      if (standbyKey) {
        headers.set("x-gemini-api-key", standbyKey);
        return fetch(targetUrl, { ...enhancedOptions, headers });
      }
    }

    handleUnauthorizedApiResponse(res, activeKey);
    return res;
  } catch (err) {
    throw err;
  }
}
