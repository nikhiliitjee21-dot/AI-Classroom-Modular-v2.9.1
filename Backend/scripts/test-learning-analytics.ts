import assert from "node:assert";

const memoryStorage: Record<string, string> = {};
const dispatchedEvents: string[] = [];

(globalThis as any).window = globalThis;
(globalThis as any).localStorage = {
  getItem: (key: string) => memoryStorage[key] ?? null,
  setItem: (key: string, value: string) => {
    memoryStorage[key] = value;
  },
  removeItem: (key: string) => {
    delete memoryStorage[key];
  },
};
(globalThis as any).CustomEvent = class {
  constructor(public type: string, public init?: any) {}
};
(globalThis as any).dispatchEvent = (event: any) => {
  dispatchedEvents.push(event?.type || "");
  return true;
};

async function run() {
  // Phase 1: Timestamp normalization
  const { parseAttemptTimestampMs, getAttemptTimestampMs } = await import(
    "../../student-app/src/components/account/analytics/timestampUtils.ts"
  );
  assert.strictEqual(parseAttemptTimestampMs({ seconds: 1700000000, nanoseconds: 500_000_000 }), 1700000000500);
  assert.strictEqual(parseAttemptTimestampMs({ toMillis: () => 1700000123000 }), 1700000123000);
  assert.strictEqual(getAttemptTimestampMs({ createdAt: "2024-01-02T00:00:00Z" }), Date.parse("2024-01-02T00:00:00Z"));
  assert.strictEqual(parseAttemptTimestampMs("invalid-date"), null);

  // Phase 2: Deterministic Micro-Diagnostics & dynamic concept synthesis
  const { buildMicroDiagnosticsData } = await import(
    "../../student-app/src/components/account/micro/microDiagnosticsCalculator.ts"
  );
  const micro = buildMicroDiagnosticsData(
    [
      {
        subject: "Physics",
        createdAt: { seconds: 1700000000, nanoseconds: 0 },
        history: [
          {
            question: "What is Snell's Law?",
            userAnswerText: "n1 + n2",
            correctAnswerText: "n1 sin i = n2 sin r",
            explanation: "Ratio of sines equals refractive index ratio.",
            isCorrect: false,
            conceptTested: "Custom Uncatalogued Optics Principle",
            subject: "Physics",
          },
        ],
      },
    ],
    "Physics"
  );
  const customSubtopic = micro.subtopics.find(
    (s) => s.name === "Custom Uncatalogued Optics Principle"
  );
  assert.ok(customSubtopic);
  assert.strictEqual(customSubtopic.recentQuestions[0].userAnswer, "n1 + n2");
  assert.strictEqual(
    customSubtopic.recentQuestions[0].correctAnswer,
    "n1 sin i = n2 sin r"
  );
  assert.strictEqual(customSubtopic.avgLatencySec, 45);

  // Phase 3: Subject-filter clarity & real report card calculations
  const { resolveSubjectAttempts, computeDashboardStats, calculateSocraticStamina } = await import(
    "../../student-app/src/components/account/analytics/cognitiveStatsCalculator.ts"
  );
  const { buildStudentReportCard } = await import(
    "../../student-app/src/components/account/analytics/reportCardBuilder.ts"
  );
  const fallback = resolveSubjectAttempts([{ subject: "Mathematics", accuracy: 75 }], "Physics");
  assert.strictEqual(fallback.isCrossSubjectFallback, true);
  assert.strictEqual(fallback.attempts.length, 1);

  const zeroStats = computeDashboardStats([], "Science", [], [], {});
  const zeroReport = buildStudentReportCard(
    {
      studentName: "Aarav",
      grade: "Class 10",
      subject: "Science",
      quizAttempts: [],
      pastSessions: [],
      snapshots: [],
      masteredCards: {},
    } as any,
    zeroStats
  );
  assert.strictEqual(zeroReport.recentQuizAccuracy, 0);
  assert.strictEqual(zeroReport.studyStreakDays, 0);
  assert.strictEqual(zeroReport.retentionCriticalCount, 0);
  assert.strictEqual(zeroReport.retentionMasteredCount, 0);

  // Phase 4: Speed Sprint persistence
  const { EXAM_PACING_DATA } = await import("../../student-app/src/components/sprint/sprintData.ts");
  const { buildSprintHistoryItem, persistCompletedSprintAttempt } = await import(
    "../../student-app/src/components/sprint/sprintAnalyticsHelper.ts"
  );
  const profile = EXAM_PACING_DATA[0];
  const sprintItem = buildSprintHistoryItem({
    question: profile.questions[0],
    questionIndex: 0,
    profile,
    selectedOptionIndex: profile.questions[0].correctIndex,
    elapsedSeconds: 30,
  });
  const sprintSaved = await persistCompletedSprintAttempt({
    profile,
    history: [sprintItem],
    studentGrade: 12,
  });
  assert.strictEqual(sprintSaved, true);

  // Phase 5: Flashcard mastery persistence & stamina boost
  const {
    getMasteredCardsStorageKey,
    loadMasteredCards,
    toggleMasteredCard,
    MASTERED_CARDS_UPDATED_EVENT,
  } = await import("../../student-app/src/components/account/retention/masteredCardsStorage.ts");
  assert.strictEqual(getMasteredCardsStorageKey("uid-abc"), "cherry_mastered_cards_uid-abc");
  const mastered = toggleMasteredCard("card-1", "uid-abc");
  assert.deepStrictEqual(loadMasteredCards("uid-abc"), { "card-1": true });
  assert.ok(dispatchedEvents.includes(MASTERED_CARDS_UPDATED_EVENT));
  assert.strictEqual(
    calculateSocraticStamina([{}], [{}], [{}], mastered) - calculateSocraticStamina([{}], [{}], [{}], {}),
    2
  );

  // Phase 6: Real Firebase UID guard for profile sync
  const { isRealFirebaseUid } = await import("../../student-app/src/utils/profileMetricsSync.ts");
  assert.strictEqual(isRealFirebaseUid("local_guest_student"), false);
  assert.strictEqual(isRealFirebaseUid("local_123"), false);
  assert.strictEqual(isRealFirebaseUid("test_user"), false);
  assert.strictEqual(isRealFirebaseUid(null), false);

  // Phase 7: Bootcamp drill persistence
  const { persistBootcampDrillAttempt } = await import(
    "../../student-app/src/components/bootcamp/bootcampAnalyticsHelper.ts"
  );
  const bootcampSaved = await persistBootcampDrillAttempt({
    kind: "sec_a_mcq",
    dayNumber: 1,
    dayTitle: "Real Numbers & Polynomials",
    score: 18,
    total: 20,
    topics: ["Euclid Division", "Zeroes of Polynomials"],
  });
  assert.strictEqual(bootcampSaved, true);
  assert.ok(dispatchedEvents.includes("cherry_quiz_attempt_saved"));

  // Phase 8: Admin analytics aggregation
  const {
    computeAdminAnalyticsSummary,
    computeGradeDistribution,
    computeTopDoubtTraps,
  } = await import("../../admin-dashboard/src/features/admin/analytics-system/adminAnalyticsAggregator.ts");
  const cohort: any[] = [
    { grade: "Class 10", totalQuizzes: 5, totalSessions: 8, quizAccuracy: 84, weakTopics: ["Optics", "Algebra"] },
    { grade: "Class 8", totalQuizzes: 3, totalSessions: 4, quizAccuracy: 64, weakTopics: ["Optics"] },
  ];
  assert.deepStrictEqual(computeAdminAnalyticsSummary(cohort), {
    avgAccuracy: 74,
    totalQuizzes: 8,
    totalSessions: 12,
  });
  assert.strictEqual(computeGradeDistribution(cohort).length, 2);
  assert.strictEqual(computeTopDoubtTraps(cohort, 3)[0].topic, "Optics");

  // Battle Arena -> Learning Analytics export & 7-layer metadata preservation
  const { enrichBattleQuestions, recordQuizAttempt } = await import(
    "../../student-app/src/components/quiz/quizAnalytics.ts"
  );
  const enrichedBattle = enrichBattleQuestions(
    [
      {
        id: "bq1",
        question: "Find focal length",
        options: ["10 cm", "20 cm", "30 cm", "40 cm"],
        correctAnswer: 1,
        explanation: "Mirror formula",
        conceptTested: "Mirror Formula",
        trapTag: "Sign_Convention_Trap",
        cognitiveSkill: "Calculations_Solving",
        idealTimeSeconds: 45,
        questionType: "mcq",
        metadata: {
          trapTag: "Sign_Convention_Trap",
          idealTimeSeconds: 45,
          optionDistractors: [{ optionIndex: 0, isCorrect: false, logic: "Missed negative sign" }],
        },
      },
    ],
    "Hard"
  );
  assert.strictEqual(enrichedBattle[0].trapTag, "Sign_Convention_Trap");
  assert.strictEqual(enrichedBattle[0].idealTimeSeconds, 45);
  assert.strictEqual(enrichedBattle[0].distractorLogics?.[0].logic, "Missed negative sign");

  const battleExportOk = await recordQuizAttempt({
    finalScore: 4,
    finalHistory: [
      {
        questionIndex: 0,
        selectedOption: 1,
        isCorrect: true,
        conceptTested: "Mirror Formula",
        theoryTested: "Optics",
        calculationFormula: "1/f = 1/v + 1/u",
        cognitiveCategory: "Calculations & Solving",
        difficulty: "Hard",
        subject: "Physics",
      },
    ],
    questionsLength: 5,
    quizSource: "battle",
    docName: "Optics 1v1 Duel",
    selectedSubject: "Physics",
    grade: "Class 12",
    selectedTopics: ["Mirror Formula"],
    battleMeta: {
      battleRoomId: "room_xyz",
      battleTitle: "Optics 1v1 Duel",
      battleScore: 540,
      speedBonusTotal: 140,
    },
  });
  assert.strictEqual(battleExportOk, true);
  const storedBattle = JSON.parse(memoryStorage["guest_quiz_attempts_Physics"] || "[]");
  const battleRecord = storedBattle.find((a: any) => a.battleRoomId === "room_xyz");
  assert.ok(battleRecord);
  assert.strictEqual(battleRecord.source, "battle");
  assert.strictEqual(battleRecord.isBattle, true);
  assert.strictEqual(battleRecord.battleScore, 540);
  assert.strictEqual(battleRecord.grade, "Class 12");

  console.log("ALL LEARNING ANALYTICS REGRESSION CHECKS PASSED");
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
