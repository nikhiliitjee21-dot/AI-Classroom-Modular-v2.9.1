import { QuizAnswerHistoryItem } from "../quiz/quizTypes";
import { persistQuizAttempt } from "../quiz/quizAnalytics";
import { ExamPacingProfile, SpeedQuestion } from "./sprintTypes";

export function buildSprintHistoryItem(params: {
  question: SpeedQuestion;
  questionIndex: number;
  profile: ExamPacingProfile;
  selectedOptionIndex: number;
  elapsedSeconds: number;
}): QuizAnswerHistoryItem {
  const { question, questionIndex, profile, selectedOptionIndex, elapsedSeconds } = params;
  const isCorrect = selectedOptionIndex === question.correctIndex;
  return {
    questionIndex,
    selectedOption: selectedOptionIndex,
    isCorrect,
    conceptTested: question.topic,
    theoryTested: question.topic,
    calculationFormula: question.formulaOrContext || question.shortcutTip || "Speed pacing drill",
    cognitiveCategory:
      profile.paceBand === "step_by_step_numerical"
        ? "Calculations & Solving"
        : "Conceptual Application",
    difficulty: "Level_2 (Standard)",
    timeSpentSeconds: elapsedSeconds,
    idealTimeSeconds: question.idealSeconds,
    trapTag: question.speedTrap,
    question: question.questionText,
    userAnswerText: question.options[selectedOptionIndex]?.text || "",
    correctAnswerText: question.options[question.correctIndex]?.text || "",
    explanation: question.explanation,
    subject: question.subject || profile.subject,
  };
}

export function buildSprintQuizAttemptPayload(params: {
  profile: ExamPacingProfile;
  history: QuizAnswerHistoryItem[];
  studentGrade?: string | number;
}) {
  const { profile, history, studentGrade } = params;
  const total = history.length || 1;
  const score = history.filter((item) => item.isCorrect).length;
  const accuracy = Math.round((score / total) * 100);
  const selectedTopics = Array.from(
    new Set(history.map((item) => item.conceptTested || "").filter(Boolean))
  );
  const formattedGrade =
    typeof studentGrade === "number"
      ? `Class ${studentGrade}`
      : studentGrade || "Class 10";

  return {
    timestamp: new Date().toISOString(),
    score,
    total,
    accuracy,
    source: "sprint",
    docName: profile.examName,
    subject: profile.subject,
    grade: formattedGrade,
    selectedTopics,
    history,
  };
}

export async function persistCompletedSprintAttempt(params: {
  profile: ExamPacingProfile;
  history: QuizAnswerHistoryItem[];
  studentGrade?: string | number;
}): Promise<boolean> {
  if (!params.history.length) return false;
  const payload = buildSprintQuizAttemptPayload(params);
  return persistQuizAttempt(payload);
}
