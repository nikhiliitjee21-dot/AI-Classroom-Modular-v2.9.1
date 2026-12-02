import { StudentCRMRecord } from "../../../components/admin/types";

export interface AdminAnalyticsSummary {
  avgAccuracy: number;
  totalQuizzes: number;
  totalSessions: number;
}

export interface GradeDistributionItem {
  grade: string;
  count: number;
  percentage: number;
}

export interface DoubtTrapItem {
  topic: string;
  count: number;
  percentage: number;
}

export function computeAdminAnalyticsSummary(
  students: StudentCRMRecord[] = []
): AdminAnalyticsSummary {
  if (!students.length) {
    return { avgAccuracy: 0, totalQuizzes: 0, totalSessions: 0 };
  }

  const totalQuizzes = students.reduce((sum, s) => sum + (Number(s.totalQuizzes) || 0), 0);
  const totalSessions = students.reduce((sum, s) => sum + (Number(s.totalSessions) || 0), 0);

  const accuracyPool = students.filter(
    (s) => (Number(s.totalQuizzes) || 0) > 0 || (Number(s.quizAccuracy) || 0) > 0
  );
  const avgAccuracy = accuracyPool.length
    ? Math.round(
        accuracyPool.reduce((sum, s) => sum + (Number(s.quizAccuracy) || 0), 0) /
          accuracyPool.length
      )
    : 0;

  return { avgAccuracy, totalQuizzes, totalSessions };
}

export function computeGradeDistribution(
  students: StudentCRMRecord[] = []
): GradeDistributionItem[] {
  const total = students.length;
  if (!total) return [];

  const counts = new Map<string, number>();
  students.forEach((s) => {
    const grade = (s.grade || "Unspecified").trim() || "Unspecified";
    counts.set(grade, (counts.get(grade) || 0) + 1);
  });

  return Array.from(counts.entries())
    .map(([grade, count]) => ({
      grade,
      count,
      percentage: Math.round((count / total) * 100),
    }))
    .sort((a, b) => b.count - a.count || a.grade.localeCompare(b.grade));
}

export function computeTopDoubtTraps(
  students: StudentCRMRecord[] = [],
  limit = 6
): DoubtTrapItem[] {
  const total = students.length;
  if (!total) return [];

  const topicCounts = new Map<string, number>();
  students.forEach((s) => {
    const seenForStudent = new Set<string>();
    (Array.isArray(s.weakTopics) ? s.weakTopics : []).forEach((raw) => {
      const topic = String(raw || "").trim();
      if (!topic || seenForStudent.has(topic.toLowerCase())) return;
      seenForStudent.add(topic.toLowerCase());
      topicCounts.set(topic, (topicCounts.get(topic) || 0) + 1);
    });
  });

  return Array.from(topicCounts.entries())
    .map(([topic, count]) => ({
      topic,
      count,
      percentage: Math.round((count / total) * 100),
    }))
    .sort((a, b) => b.count - a.count || a.topic.localeCompare(b.topic))
    .slice(0, limit);
}
