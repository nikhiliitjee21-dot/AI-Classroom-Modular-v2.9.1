import { QuizAnswerHistoryItem } from "../quiz/quizTypes";
import { persistQuizAttempt } from "../quiz/quizAnalytics";

export interface BootcampDrillAttemptParams {
  kind: "sec_a_mcq" | "speed_sprint";
  dayNumber: number;
  dayTitle: string;
  score: number;
  total: number;
  topics?: string[];
}

export function buildBootcampQuizAttemptPayload(params: BootcampDrillAttemptParams) {
  const total = Math.max(1, params.total);
  const clampedScore = Math.max(0, Math.min(total, params.score));
  const accuracy = Math.round((clampedScore / total) * 100);
  const topics = (params.topics && params.topics.length > 0 ? params.topics : [params.dayTitle]).filter(Boolean);
  const kindLabel = params.kind === "speed_sprint" ? "Formula Speed Sprint" : "Section A 20-MCQ Drill";

  const history: QuizAnswerHistoryItem[] = Array.from({ length: total }, (_, idx) => {
    const concept = topics[idx % topics.length] || params.dayTitle;
    return {
      questionIndex: idx,
      selectedOption: idx < clampedScore ? 0 : 1,
      isCorrect: idx < clampedScore,
      conceptTested: concept,
      theoryTested: concept,
      calculationFormula: `${kindLabel} (Day ${params.dayNumber})`,
      cognitiveCategory:
        params.kind === "speed_sprint"
          ? "Calculations & Solving"
          : "Conceptual Application",
      difficulty: "Level_2 (Standard)",
      timeSpentSeconds: 45,
      subject: "Mathematics",
    };
  });

  return {
    timestamp: new Date().toISOString(),
    score: clampedScore,
    total,
    accuracy,
    source: "bootcamp",
    docName: `Bootcamp Day ${params.dayNumber} — ${kindLabel}`,
    subject: "Mathematics",
    grade: "Class 10",
    selectedTopics: topics,
    history,
  };
}

export async function persistBootcampDrillAttempt(
  params: BootcampDrillAttemptParams
): Promise<boolean> {
  if (params.total <= 0) return false;
  const payload = buildBootcampQuizAttemptPayload(params);
  return persistQuizAttempt(payload);
}
