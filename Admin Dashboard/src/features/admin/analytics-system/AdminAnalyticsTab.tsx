/**
 * AdminAnalyticsTab.tsx
 * Admin Overview, Analytics & System Specs Domain
 */
import React from "react";
import { BarChart3, AlertTriangle } from "lucide-react";
import { AdminAnalyticsTabProps } from "./types";
import {
  computeGradeDistribution,
  computeTopDoubtTraps,
} from "./adminAnalyticsAggregator";

const GRADE_COLORS = [
  "bg-indigo-600",
  "bg-emerald-600",
  "bg-amber-500",
  "bg-rose-500",
  "bg-sky-600",
  "bg-violet-600",
];

export const AdminAnalyticsTab: React.FC<AdminAnalyticsTabProps> = ({ students = [] }) => {
  const safeStudents = Array.isArray(students) ? students : [];
  const gradeDistribution = computeGradeDistribution(safeStudents);
  const doubtTraps = computeTopDoubtTraps(safeStudents, 6);

  return (
    <div className="space-y-3.5">
      {/* Grade Distribution Breakdown */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-[#796AEF]" />
            <h3 className="text-xs font-bold text-slate-900">Grade Distribution</h3>
          </div>
          <span className="text-[10px] text-slate-500 font-semibold">{safeStudents.length} Total</span>
        </div>

        <div className="space-y-2">
          {gradeDistribution.length === 0 ? (
            <p className="text-[11px] text-slate-500 py-2">
              No enrolled student records available yet.
            </p>
          ) : (
            gradeDistribution.map((item, idx) => (
              <div key={item.grade} className="space-y-1">
                <div className="flex items-center justify-between text-[11px] font-semibold">
                  <span className="text-slate-700">{item.grade}</span>
                  <span className="text-slate-500">
                    {item.count} students ({item.percentage}%)
                  </span>
                </div>
                <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full ${GRADE_COLORS[idx % GRADE_COLORS.length]} rounded-full transition-all duration-500`}
                    style={{ width: `${item.percentage}%` }}
                  />
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Subject Popularity & Socratic Traps */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs space-y-3">
        <div className="flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-amber-500" />
          <h3 className="text-xs font-bold text-slate-900">Most Frequent Doubt Traps (Live Telemetry)</h3>
        </div>
        <p className="text-[11px] text-slate-500 leading-normal">
          Concepts where enrolled students currently show recurring weak-topic flags:
        </p>

        <div className="space-y-2 pt-1">
          {doubtTraps.length === 0 ? (
            <p className="text-[11px] text-slate-500 py-2">
              No recurring weak-topic traps recorded yet.
            </p>
          ) : (
            doubtTraps.map((trap) => (
              <div
                key={trap.topic}
                className="p-2.5 bg-slate-50 rounded-xl border border-slate-100 flex items-start justify-between gap-2"
              >
                <div className="space-y-0.5 min-w-0">
                  <p className="text-xs font-bold text-slate-800 truncate">{trap.topic}</p>
                  <p className="text-[10px] text-slate-500">
                    {trap.count} {trap.count === 1 ? "student" : "students"} flagged
                  </p>
                </div>
                <span className="text-[10px] font-bold text-rose-600 bg-rose-50 px-2 py-0.5 rounded-md shrink-0 border border-rose-100">
                  {trap.percentage}% of cohort
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminAnalyticsTab;
