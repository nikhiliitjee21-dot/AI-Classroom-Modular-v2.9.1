import { WebSocket } from "ws";

export const MISSING_WS_API_KEY_MESSAGE =
  "GEMINI_API_KEY is not configured. Please enter your Gemini API Key in Settings.";

export function ensureSocketApiKey(
  clientWs: { readyState: number; send: (data: string) => void; close: (code?: number, reason?: string) => void },
  effectiveApiKey: string,
  label = "Live AI"
): boolean {
  if (effectiveApiKey && effectiveApiKey.trim().length > 10) {
    return true;
  }
  console.warn(`[${label}] Missing Gemini API Key for WebSocket session.`);
  try {
    if (clientWs.readyState === WebSocket.OPEN) {
      clientWs.send(
        JSON.stringify({
          type: "error",
          needsApiKey: true,
          error: MISSING_WS_API_KEY_MESSAGE,
          message: MISSING_WS_API_KEY_MESSAGE,
        })
      );
    }
  } catch {}
  try {
    clientWs.close(1008, "Missing Gemini API Key");
  } catch {}
  return false;
}
