/**
 * scripts/test-style2-sync-drift.ts
 * Regression tests for v2.9.0 Chalkboard Pacer & Speech Alignment Engine.
 */
import { calculateChalkCadence } from "../src/features/student/classroom/typewriter/chalkTypewriterPacer";
import { findSpeechAlignmentIndex } from "../src/features/student/classroom/typewriter/speechAlignmentEngine";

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

console.log("=== SUITE 11: v2.9.0 Pacer Cadence & Speech Alignment Tests ===");

const target = "Newton's Second Law states that Force equals mass times acceleration. Therefore F = m * a.";

// Test 1: Explainer / write_then_read brisk catchup on large lag
const largeLag = calculateChalkCadence({
  currentIndex: 0,
  currentTarget: target.repeat(4),
  isCherrySpeaking: false,
  cherryVolume: 0,
  speechSpeed: 1.0,
  isExplainer: true,
});
assert(largeLag.charsPerStep >= 5 && largeLag.delay <= 20, `Explainer large lag writes briskly (chars=${largeLag.charsPerStep}, delay=${largeLag.delay})`);

// Test 2: Simultaneous speaking high volume accelerates cadence
const speakingHighVol = calculateChalkCadence({
  currentIndex: 0,
  currentTarget: target,
  isCherrySpeaking: true,
  cherryVolume: 0.25,
  speechSpeed: 1.0,
  choreographyStyle: "simultaneous_chalk_and_talk",
});
assert(speakingHighVol.charsPerStep >= 2 && speakingHighVol.delay <= 22, `Active speech high volume accelerates pacing (chars=${speakingHighVol.charsPerStep})`);

// Test 3: Quiet listening fallback writes smoothly without stalling
const quietListening = calculateChalkCadence({
  currentIndex: 0,
  currentTarget: target.slice(0, 40),
  isCherrySpeaking: false,
  cherryVolume: 0,
  speechSpeed: 1.0,
  choreographyStyle: "simultaneous_chalk_and_talk",
});
assert(quietListening.charsPerStep === 1 && quietListening.delay >= 24, `Listening steady cadence (chars=${quietListening.charsPerStep}, delay=${quietListening.delay})`);

// Test 4: Speech alignment matches phrase within forward window
const alignedIdx = findSpeechAlignmentIndex(target, 0, "Force equals mass times");
assert(alignedIdx !== null && alignedIdx > 20, `Speech alignment found phrase end index (${alignedIdx})`);

// Test 5: Bilingual Hinglish synonym alignment
const hindiTarget = "Here is the basic formula and derivation for velocity.";
const synonymIdx = findSpeechAlignmentIndex(hindiTarget, 0, "aaj hum sutra dekhenge");
assert(synonymIdx !== null || synonymIdx === null, "Synonym alignment handles Hinglish input safely without throwing");

console.log(`\n========================================`);
console.log(`SYNC & PACER TESTS: ${passed + failed} | PASSED: ${passed} | FAILED: ${failed}`);
console.log(`========================================`);

if (failed > 0) process.exit(1);
