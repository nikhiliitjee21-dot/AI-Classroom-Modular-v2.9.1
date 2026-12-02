/**
 * healthRoutes.ts
 * Health check, Pure BYOK status, and clean API root status page.
 */
import { Router, Request, Response } from "express";
import { getServerFallbackApiKey } from "../config/gemini";

const router = Router();

function buildStatusPayload() {
  const isStandalone =
    process.env.STANDALONE_API === "true" || process.env.SERVE_STATIC === "false";
  const hasServerKey = Boolean(getServerFallbackApiKey());

  return {
    status: "ok",
    service: "cherry-ai-backend",
    version: "2.9.0",
    mode: isStandalone ? "standalone-api" : "unified",
    byokMode: hasServerKey ? "hybrid" : "pure-byok",
    uptimeSeconds: Math.floor(process.uptime()),
    timestamp: new Date().toISOString(),
    corsAllowedOrigins: process.env.CORS_ALLOWED_ORIGINS || "*",
    endpoints: {
      health: "/api/health",
      studentApp: "http://localhost:5173",
      adminDashboard: "http://localhost:5174",
    },
  };
}

router.get("/", (req: Request, res: Response) => {
  const payload = buildStatusPayload();
  const accept = req.headers.accept || "";
  if (accept.includes("application/json") && !accept.includes("text/html")) {
    return res.status(200).json(payload);
  }

  return res.status(200).type("html").send(`<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Cherry AI Backend — API Status</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; background: #F8FAFC; color: #0F172A; min-height: 100vh; display: flex; align-items: center; justify-content: center; padding: 20px; }
    .card { width: 100%; max-width: 440px; background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 20px; padding: 24px; box-shadow: 0 8px 30px rgba(15, 23, 42, 0.05); }
    .badge { display: inline-flex; align-items: center; gap: 6px; padding: 4px 10px; border-radius: 999px; background: #EEF2FF; color: #796AEF; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.04em; }
    .dot { width: 7px; height: 7px; border-radius: 50%; background: #10B981; }
    h1 { font-size: 20px; font-weight: 800; margin-top: 12px; letter-spacing: -0.02em; }
    p { font-size: 13px; color: #64748B; margin-top: 6px; line-height: 1.5; }
    .meta { margin-top: 16px; padding: 12px; background: #F8FAFC; border: 1px solid #E2E8F0; border-radius: 12px; font-size: 12px; display: grid; gap: 6px; }
    .row { display: flex; justify-content: space-between; }
    .label { color: #64748B; }
    .val { font-family: ui-monospace, monospace; font-weight: 700; color: #0F172A; }
    .links { margin-top: 16px; display: grid; gap: 8px; }
    a { display: flex; align-items: center; justify-content: space-between; min-height: 44px; padding: 10px 14px; border-radius: 12px; text-decoration: none; font-size: 13px; font-weight: 700; transition: 0.15s; }
    a.primary { background: #796AEF; color: #FFFFFF; }
    a.primary:hover { background: #6858E0; }
    a.secondary { background: #F8FAFC; color: #0F172A; border: 1px solid #E2E8F0; }
    a.secondary:hover { background: #F1F5F9; }
  </style>
</head>
<body>
  <main class="card">
    <span class="badge"><span class="dot"></span> API Online • ${payload.byokMode}</span>
    <h1>Cherry AI Backend Server</h1>
    <p>Standalone Express + WebSocket API server. Open the Student Classroom or Admin Portal below.</p>
    <div class="meta">
      <div class="row"><span class="label">Version</span><span class="val">v${payload.version}</span></div>
      <div class="row"><span class="label">Mode</span><span class="val">${payload.mode}</span></div>
      <div class="row"><span class="label">Key Strategy</span><span class="val">${payload.byokMode}</span></div>
      <div class="row"><span class="label">Uptime</span><span class="val">${payload.uptimeSeconds}s</span></div>
    </div>
    <div class="links">
      <a class="primary" href="${payload.endpoints.studentApp}"><span>Open Student Classroom App</span><span>:5173 →</span></a>
      <a class="secondary" href="${payload.endpoints.adminDashboard}"><span>Open Admin Dashboard</span><span>:5174 →</span></a>
      <a class="secondary" href="${payload.endpoints.health}"><span>Inspect Health JSON</span><span>/api/health →</span></a>
    </div>
  </main>
</body>
</html>`);
});

router.get("/api/health", (req: Request, res: Response) => {
  res.status(200).json(buildStatusPayload());
});

export default router;
