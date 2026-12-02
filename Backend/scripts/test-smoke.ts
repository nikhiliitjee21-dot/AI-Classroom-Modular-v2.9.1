/**
 * scripts/test-smoke.ts
 * Live Full-Stack Smoke Test for Backend (3001), Student App (5173), and Admin Dashboard (5174).
 */
import WebSocket from "ws";

let passed = 0;
let failed = 0;

function assert(condition: boolean, desc: string) {
  if (condition) {
    console.log(`  ✅ PASS: ${desc}`);
    passed++;
  } else {
    console.error(`  ❌ FAIL: ${desc}`);
    failed++;
  }
}

async function main() {
  console.log("=== FULL-STACK LIVE SMOKE TEST ===");

  const beRes = await fetch("http://localhost:3001/api/health", {
    headers: { Origin: "http://localhost:5173" },
  });
  const beJson: any = await beRes.json();
  assert(beRes.status === 200 && beJson.mode === "standalone-api", `Backend :3001 health OK (${beJson.mode})`);
  assert(beRes.headers.get("access-control-allow-origin") === "http://localhost:5173", "Backend CORS allows Student App");

  const saHtml = await fetch("http://localhost:5173/");
  assert(saHtml.status === 200, "Student App :5173 serves index.html (200)");

  const saProxy: any = await (await fetch("http://localhost:5173/api/health")).json();
  assert(saProxy.mode === "standalone-api", "Student App /api proxy routes to standalone backend :3001");

  const adHtml = await fetch("http://localhost:5174/");
  const adManifest = await fetch("http://localhost:5174/manifest.webmanifest");
  const adProxy: any = await (await fetch("http://localhost:5174/api/health")).json();
  assert(adHtml.status === 200 && adManifest.status === 200, "Admin Dashboard :5174 serves app & manifest (200)");
  assert(adProxy.mode === "standalone-api", "Admin Dashboard /api proxy routes to standalone backend :3001");

  const refHealth: any = await (await fetch("http://localhost:3001/api/referrals/health")).json();
  const refCalcRes = await fetch("http://localhost:3001/api/referrals/calculate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ planPriceINR: 500, level1Percent: 30, level5Percent: 3, discountPercent: 10 }),
  });
  const refCalc: any = await refCalcRes.json();
  assert(
    refHealth.status === "ok" && refCalcRes.status === 200 && refCalc.payableAmountINR === 450 && refCalc.level1Reward === 135,
    "Backend :3001 /api/referrals health & calculate endpoints OK"
  );

  await new Promise<void>((resolve) => {
    const ws = new WebSocket("ws://localhost:5173/api/concierge");
    const timer = setTimeout(() => {
      assert(false, "WebSocket proxy /api/concierge handshake timed out");
      ws.terminate();
      resolve();
    }, 4000);
    ws.on("open", () => {
      clearTimeout(timer);
      assert(true, "WebSocket proxy ws://localhost:5173/api/concierge handshake OK");
      ws.terminate();
      resolve();
    });
    ws.on("error", (err) => {
      clearTimeout(timer);
      assert(false, `WebSocket proxy error: ${err.message}`);
      resolve();
    });
  });

  console.log(`\n========================================`);
  console.log(`SMOKE TESTS: ${passed + failed} | PASSED: ${passed} | FAILED: ${failed}`);
  console.log(`========================================`);
  if (failed > 0) process.exit(1);
}

main();
