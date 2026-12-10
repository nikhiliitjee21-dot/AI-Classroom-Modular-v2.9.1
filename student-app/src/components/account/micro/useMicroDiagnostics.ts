/**
 * useMicroDiagnostics.ts
 * Custom Hook isolating state management for Granular Micro-Diagnostics.
 */
import { useState, useMemo } from "react";
import {
  ProcessedSubtopic,
  MicroDiagnosticsData,
  MistakeArchetype,
} from "./microTypes";
import { buildMicroDiagnosticsData } from "./microDiagnosticsCalculator";

export function useMicroDiagnostics(
  quizAttempts: any[] = [],
  subject: string,
  dashboardStats: any,
) {
  const [microSubjectFilter, setMicroSubjectFilter] = useState<string>("all");
  const [microMasteryFilter, setMicroMasteryFilter] = useState<
    "all" | "critical" | "gaps" | "practicing" | "mastered"
  >("all");
  const [microMistakeFilter, setMicroMistakeFilter] = useState<
    "all" | MistakeArchetype
  >("all");
  const [microSearchQuery, setMicroSearchQuery] = useState<string>("");
  const [microViewMode, setMicroViewMode] = useState<"carousel" | "list">("carousel");
  const [selectedDrillSubtopic, setSelectedDrillSubtopic] =
    useState<ProcessedSubtopic | null>(null);

  const microDiagnosticsData: MicroDiagnosticsData = useMemo(
    () =>
      buildMicroDiagnosticsData(quizAttempts, subject, dashboardStats, {
        microSubjectFilter,
        microMasteryFilter,
        microMistakeFilter,
        microSearchQuery,
      }),
    [
      quizAttempts,
      subject,
      dashboardStats,
      microSubjectFilter,
      microMasteryFilter,
      microMistakeFilter,
      microSearchQuery,
    ],
  );

  return {
    microDiagnosticsData,
    microSubjectFilter,
    setMicroSubjectFilter,
    microMasteryFilter,
    setMicroMasteryFilter,
    microMistakeFilter,
    setMicroMistakeFilter,
    microSearchQuery,
    setMicroSearchQuery,
    microViewMode,
    setMicroViewMode,
    selectedDrillSubtopic,
    setSelectedDrillSubtopic,
  };
}
