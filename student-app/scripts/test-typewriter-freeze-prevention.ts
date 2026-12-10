/**
 * scripts/test-typewriter-freeze-prevention.ts
 * Regression tests for v2.9.0 Section Gating & Typewriter Freeze Prevention.
 */
import { checkSectionGate } from "../src/features/student/classroom/typewriter/sectionGatingEngine";
import { calculateChalkCadence } from "../src/features/student/classroom/typewriter/chalkTypewriterPacer";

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

console.log("=== SUITE 12: Typewriter Section Gate & Freeze Prevention Tests ===");

const sampleBoundaries = [
  { index: 0, headerText: "# Heading", requiredPhaseRank: 1, keywords: ["intro"] },
  { index: 45, headerText: "## Example", requiredPhaseRank: 3, keywords: ["example", "numerical"] },
];

// Test 1: Index 0 opening slide NEVER freezes
const openingCheck = checkSectionGate({
  currentTarget: "# Heading\nSome intro notes.\n\n## Example\nSolve F=ma.",
  currentIndex: 0,
  boundaries: sampleBoundaries,
  unlockedIndex: 0,
  currentPhaseRank: 1,
  speech: "",
  isAcademicNotes: false,
});
assert(openingCheck.pauseAtIndex === undefined && openingCheck.nextUnlockedIndex >= 1, "Opening section at index 0 is never locked");

// Test 2: Explainer mode unlocks all boundaries immediately
const explainerCheck = checkSectionGate({
  currentTarget: "# Heading\nSome intro notes.\n\n## Example\nSolve F=ma.",
  currentIndex: 46,
  boundaries: sampleBoundaries,
  unlockedIndex: 1,
  currentPhaseRank: 1,
  speech: "",
  isAcademicNotes: false,
  isExplainer: true,
});
assert(explainerCheck.nextUnlockedIndex === sampleBoundaries.length && explainerCheck.pauseAtIndex === undefined, "Explainer mode unlocks all section boundaries");

// Test 3: Spoken keyword unlocks gated section
const keywordUnlock = checkSectionGate({
  currentTarget: "# Heading\nSome intro notes.\n\n## Example\nSolve F=ma.",
  currentIndex: 46,
  boundaries: sampleBoundaries,
  unlockedIndex: 1,
  currentPhaseRank: 1,
  speech: "ab ek example solve karte hain",
  isAcademicNotes: false,
});
assert(keywordUnlock.nextUnlockedIndex === 2 && keywordUnlock.pauseAtIndex === undefined, "Spoken keyword unlocks target section without freeze");

// Test 4: High speechSpeed scales delay cleanly with floor >= 6ms
const fastCadence = calculateChalkCadence({
  currentIndex: 5,
  currentTarget: "Fast calculation step",
  isCherrySpeaking: true,
  cherryVolume: 0.3,
  speechSpeed: 2.0,
});
assert(fastCadence.delay >= 6 && fastCadence.charsPerStep >= 2, `Fast speechSpeed respects 6ms floor (delay=${fastCadence.delay}, chars=${fastCadence.charsPerStep})`);

console.log(`\n========================================`);
console.log(`FREEZE PREVENTION TESTS: ${passed + failed} | PASSED: ${passed} | FAILED: ${failed}`);
console.log(`========================================`);

if (failed > 0) process.exit(1);
