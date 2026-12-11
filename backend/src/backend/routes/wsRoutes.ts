import type * as http from "http";
import { WebSocketServer } from "ws";
import { attachConciergeSocket } from "../websocket/conciergeSocket";
import { attachKiaraSocket } from "../websocket/kiaraSocket";
import { attachGuideSocket } from "../websocket/guideSocket";
import { attachCherrySocket } from "../websocket/cherrySocket";

export interface WebSocketServers {
  wss: WebSocketServer;
  wssConcierge: WebSocketServer;
  wssKiaraLive: WebSocketServer;
  wssGuideLive: WebSocketServer;
  wssYoutubeLive: WebSocketServer;
}

/**
 * Registers HTTP 'upgrade' event routing to delegate WebSocket connections
 * to the appropriate WebSocketServer based on pathname:
 * - `/api/live`       : Cherry Live Classroom (active in `liveWebSocketClient.ts`)
 * - `/api/guide-live` : Tara Ma'am Numerical Guide (active in `useTaraGuideLiveSession.ts`)
 * - `/api/concierge`  : Aditi Concierge Voice Assistant (reserved/smoke-tested in `test-smoke.ts`)
 * - `/api/kiara-live` : Kiara Live Academic Counselor (reserved optional cloud upgrade;
 *                       `useKiaraLiveSession.ts` currently uses browser Web Speech APIs)
 */
export function registerWebSocketUpgrade(server: http.Server, servers: WebSocketServers): void {
  const routeMap: Record<string, WebSocketServer> = {
    "/api/live": servers.wss,
    "/api/concierge": servers.wssConcierge,
    "/api/kiara-live": servers.wssKiaraLive,
    "/api/guide-live": servers.wssGuideLive,
    "/api/youtube-live": servers.wssYoutubeLive,
  };

  server.on("upgrade", (request, socket, head) => {
    const host = request.headers.host || "localhost";
    const pathname = request.url ? new URL(request.url, `http://${host}`).pathname : "";
    const targetServer = routeMap[pathname];

    if (!targetServer) {
      socket.destroy();
      return;
    }

    targetServer.handleUpgrade(request, socket, head, (ws) => {
      targetServer.emit("connection", ws, request);
    });
  });
}

/**
 * Attaches all WebSocket connection handlers (Concierge, Kiara, Guide, and Cherry Classroom)
 * to their respective WebSocketServer instances.
 */
export function registerWebSocketHandlers(servers: WebSocketServers): void {
  attachConciergeSocket(servers.wssConcierge);
  attachKiaraSocket(servers.wssKiaraLive);
  attachGuideSocket(servers.wssGuideLive);
  attachCherrySocket(servers.wss);
}
