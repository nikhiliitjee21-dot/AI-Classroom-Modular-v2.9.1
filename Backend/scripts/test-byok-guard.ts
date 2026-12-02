/**
 * scripts/test-byok-guard.ts
 * Verifies Pure BYOK placeholder protection, header precedence, 401 missing-key responses,
 * and offline local fallbacks without any server-side Gemini API key.
 */
import { isValidGeminiKey, resolveApiKey, sendApiError } from "../src/backend/config/gemini";
import { parsePhysicsNumericalProblem } from "../src/backend/services/numericalParserService";
import { classifyAcademicDiscipline } from "../src/backend/services/subjectClassifierService";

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
  console.log("=== SUITE 13: Pure BYOK Guard & Offline Fallback Tests ===");

  assert(!isValidGeminiKey(""), "Empty string is rejected");
  assert(!isValidGeminiKey("MY_GEMINI_API_KEY"), "Placeholder MY_GEMINI_API_KEY is rejected");
  assert(!isValidGeminiKey("YOUR_GEMINI_API_KEY"), "Placeholder YOUR_GEMINI_API_KEY is rejected");
  assert(!isValidGeminiKey("short"), "Short invalid string is rejected");
  assert(isValidGeminiKey("AIzaSyTestStudentKey12345"), "Valid-format key is accepted");

  const headerResolved = resolveApiKey({
    headers: { "x-gemini-api-key": "AIzaSyHeaderStudentKey123" },
    body: { apiKey: "AIzaSyBodyStudentKey456" },
  });
  assert(headerResolved === "AIzaSyHeaderStudentKey123", "Header x-gemini-api-key takes precedence");

  const placeholderReq = resolveApiKey({
    headers: { "x-gemini-api-key": "MY_GEMINI_API_KEY" },
    body: { apiKey: "AIzaSyBodyFallbackKey789" },
  });
  assert(placeholderReq === "AIzaSyBodyFallbackKey789", "Placeholder header falls back cleanly to valid body key");

  let capturedStatus = 0;
  let capturedBody: any = null;
  const mockRes = {
    status(code: number) {
      capturedStatus = code;
      return {
        json(payload: any) {
          capturedBody = payload;
          return payload;
        },
      };
    },
  };
  const missingErr = Object.assign(new Error("GEMINI_API_KEY is not configured."), {
    status: 401,
    needsApiKey: true,
  });
  sendApiError(mockRes, "Study generation failed", missingErr);
  assert(capturedStatus === 401 && capturedBody?.needsApiKey === true, "Missing key returns HTTP 401 with needsApiKey: true");

  const numRes = await parsePhysicsNumericalProblem(
    "A projectile is thrown at 20 m/s at 30 deg",
    "Class 11",
    "physics",
    ""
  );
  assert(numRes.success === true && Boolean(numRes.data?.detectedScenario), "Numerical parser works offline without any API key");

  const subj = await classifyAcademicDiscipline(
    "Balanced chemical equations, acids, bases, salts, and periodic table trends.",
    "Chemistry_Notes.md",
    ""
  );
  assert(subj === "Chemistry", `Offline subject classifier resolves Chemistry accurately (got ${subj})`);

  console.log(`\n========================================`);
  console.log(`BYOK GUARD TESTS: ${passed + failed} | PASSED: ${passed} | FAILED: ${failed}`);
  console.log(`========================================`);

  if (failed > 0) process.exit(1);
}

main();
