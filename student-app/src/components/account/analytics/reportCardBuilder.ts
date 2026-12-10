import { safeSetItem } from "../../../utils/safeStorage";
import {
  UseStudentAnalyticsProps,
  StudentDashboardStats,
  CognitiveMetric,
  StudentReportCardData,
} from "./analyticsTypes";
import { getAttemptTimestampMs, parseAttemptTimestampMs } from "./timestampUtils";

export function determineLowestMetric(
  dashboardStats: StudentDashboardStats
): CognitiveMetric {
  const metrics: CognitiveMetric[] = [
    {
      name: "Concept Clarity",
      score: dashboardStats.conceptClarity,
      icon: "🎯",
    },
    {
      name: "Theoretical Core",
      score: dashboardStats.theoreticalCore,
      icon: "📖",
    },
    {
      name: "Calculation Precision",
      score: dashboardStats.calculationPrecision,
      icon: "⚡",
    },
    {
      name: "Formula Recall",
      score: dashboardStats.formulaRecall,
      icon: "🧠",
    },
    {
      name: "Socratic Stamina",
      score: dashboardStats.socraticStamina,
      icon: "🔥",
    },
  ];
  return metrics.reduce(
    (min, m) => (m.score < min.score ? m : min),
    metrics[0]
  );
}

export function buildStudentReportCard(
  props: UseStudentAnalyticsProps,
  dashboardStats: StudentDashboardStats
): StudentReportCardData {
  const attempts = Array.isArray(props.quizAttempts) ? props.quizAttempts : [];
  const sortedAttempts = [...attempts].sort(
    (a, b) => getAttemptTimestampMs(b) - getAttemptTimestampMs(a)
  );
  const recentFive = sortedAttempts.slice(0, 5);
  const recentQuizAccuracy =
    recentFive.length > 0
      ? Math.round(
          recentFive.reduce((sum, a) => {
            const acc =
              typeof a.accuracy === "number"
                ? a.accuracy
                : a.total > 0
                ? Math.round((a.score / a.total) * 100)
                : 0;
            return sum + acc;
          }, 0) / recentFive.length
        )
      : 0;

  const activeDaySet = new Set<string>();
  [...attempts, ...(props.pastSessions || []), ...(props.snapshots || [])].forEach((item) => {
    const ms = parseAttemptTimestampMs(item?.createdAt ?? item?.timestamp ?? item?.date);
    if (ms && ms > 0) {
      activeDaySet.add(new Date(ms).toISOString().slice(0, 10));
    }
  });

  const conceptAccuracyMap = new Map<string, { correct: number; total: number }>();
  attempts.forEach((att) => {
    if (Array.isArray(att?.history)) {
      att.history.forEach((h: any) => {
        const key = String(h.conceptTested || h.topic || "").trim();
        if (!key) return;
        const entry = conceptAccuracyMap.get(key) || { correct: 0, total: 0 };
        entry.total += 1;
        if (h.isCorrect) entry.correct += 1;
        conceptAccuracyMap.set(key, entry);
      });
    }
  });
  let retentionCriticalCount = 0;
  conceptAccuracyMap.forEach((v) => {
    if (v.total > 0 && (v.correct / v.total) * 100 < 60) retentionCriticalCount += 1;
  });

  const masteredCardsCount = Object.keys(props.masteredCards || {}).filter(
    (k) => props.masteredCards?.[k]
  ).length;
  const overallMastery =
    dashboardStats.overallMastery ??
    Math.round(
      (dashboardStats.conceptClarity +
        dashboardStats.theoreticalCore +
        dashboardStats.calculationPrecision +
        dashboardStats.formulaRecall +
        dashboardStats.socraticStamina) /
        5
    );

  return {
    studentName: props.studentName || "Student",
    grade: props.grade || "Class 10",
    subject: props.subject || "Science",
    board: props.board || "CBSE",
    mediumOfLearning: props.mediumOfLearning || "English",
    totalSessionsCount: props.totalSessionsCount || props.allBooksLength || 0,
    totalSnapshotsCount: props.allSnapshotsLength || 0,
    totalQuizzesCount: attempts.length,
    masteryScore: overallMastery,
    conceptClarity: dashboardStats.conceptClarity,
    theoreticalCore: dashboardStats.theoreticalCore,
    calculationPrecision: dashboardStats.calculationPrecision,
    formulaRecall: dashboardStats.formulaRecall,
    socraticStamina: dashboardStats.socraticStamina,
    strengths: dashboardStats.strengths || [],
    growths: dashboardStats.growths || [],
    recentQuizAccuracy,
    studyStreakDays: activeDaySet.size,
    retentionCriticalCount,
    retentionMasteredCount: masteredCardsCount + (props.allSnapshotsLength || 0),
  };
}

export function persistStudentAnalyticsToStorage(
  dashboardStats: StudentDashboardStats,
  lowestMetric: CognitiveMetric,
  quizAttemptsLength: number = 0,
  pastSessionsLength: number = 0,
  snapshotsLength: number = 0
): void {
  try {
    const statsPayload = {
      conceptClarity: dashboardStats.conceptClarity,
      theoreticalCore: dashboardStats.theoreticalCore,
      calculationPrecision: dashboardStats.calculationPrecision,
      formulaRecall: dashboardStats.formulaRecall,
      socraticStamina: dashboardStats.socraticStamina,
      strengths: dashboardStats.strengths || [],
      growths: dashboardStats.growths || [],
      totalQuizzes: quizAttemptsLength,
      classesCompleted: pastSessionsLength,
      snapshotsSaved: snapshotsLength,
      lowestMetric: lowestMetric,
    };
    safeSetItem(
      "maestry_student_performance_analytics",
      JSON.stringify(statsPayload)
    );
  } catch (e) {}
}
