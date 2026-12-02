import React from "react";

interface ConsistencyBadgesTileProps {
  dashboardStats: any;
  pastSessions?: any[];
  snapshots?: any[];
  quizAttempts?: any[];
  masteredCards?: Record<string, boolean>;
}

export const ConsistencyBadgesTile: React.FC<ConsistencyBadgesTileProps> = ({
  dashboardStats,
  pastSessions = [],
  snapshots = [],
  quizAttempts = [],
  masteredCards = {},
}) => {
  const masteredCount = Object.keys(masteredCards).filter((k) => masteredCards[k]).length;

  return (
    <div className="bg-white border border-slate-200/80 rounded-2xl p-4 sm:p-5 shadow-2xs flex flex-col justify-between space-y-4 text-left">
      <div className="space-y-3.5">
        {/* Minimal Header + Circular Gauge */}
        <div className="flex items-center justify-between pb-2.5 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <span className="text-base">🏆</span>
            <h4 className="text-sm font-black text-slate-900 tracking-tight">
              Consistency
            </h4>
          </div>
          <span className="text-xs font-mono font-black text-[#796AEF] bg-indigo-50 px-2.5 py-0.5 rounded-full">
            {dashboardStats.socraticStamina}%
          </span>
        </div>

        {/* Circular Stamina Gauge */}
        <div className="flex items-center gap-3.5 bg-slate-50/80 rounded-2xl p-3">
          <div className="relative w-14 h-14 shrink-0 flex items-center justify-center">
            <svg className="w-full h-full transform -rotate-90">
              <circle
                cx="28"
                cy="28"
                r="24"
                className="stroke-slate-200/70"
                strokeWidth="4"
                fill="transparent"
              />
              <circle
                cx="28"
                cy="28"
                r="24"
                className="stroke-[#796AEF] transition-all duration-500"
                strokeWidth="4"
                fill="transparent"
                strokeDasharray="150.8"
                strokeDashoffset={
                  150.8 - (150.8 * dashboardStats.socraticStamina) / 100
                }
                strokeLinecap="round"
              />
            </svg>
            <span className="absolute text-xs font-black text-slate-900 font-mono">
              {dashboardStats.socraticStamina}%
            </span>
          </div>
          <span className="text-xs font-bold text-slate-800">
            Socratic Stamina
          </span>
        </div>

        {/* 4-Stat Strip */}
        <div className="grid grid-cols-2 gap-2">
          <div className="bg-slate-50/70 rounded-xl p-2.5 text-center">
            <span className="text-sm font-black text-slate-900 font-mono block">
              {pastSessions?.length || 0}
            </span>
            <span className="text-[10px] text-slate-400 font-bold uppercase block">
              Classes
            </span>
          </div>
          <div className="bg-slate-50/70 rounded-xl p-2.5 text-center">
            <span className="text-sm font-black text-slate-900 font-mono block">
              {snapshots?.length || 0}
            </span>
            <span className="text-[10px] text-slate-400 font-bold uppercase block">
              Notes
            </span>
          </div>
          <div className="bg-slate-50/70 rounded-xl p-2.5 text-center">
            <span className="text-sm font-black text-slate-900 font-mono block">
              {quizAttempts?.length || 0}
            </span>
            <span className="text-[10px] text-slate-400 font-bold uppercase block">
              Quizzes
            </span>
          </div>
          <div className="bg-slate-50/70 rounded-xl p-2.5 text-center">
            <span className="text-sm font-black text-slate-900 font-mono block">
              {masteredCount}
            </span>
            <span className="text-[10px] text-slate-400 font-bold uppercase block">
              Mastered
            </span>
          </div>
        </div>
      </div>

      {/* Badges Row */}
      <div className="pt-2.5 border-t border-slate-100 flex gap-1.5 flex-wrap">
        {pastSessions?.length > 0 && (
          <span className="bg-emerald-50 text-emerald-700 rounded-full px-2.5 py-0.5 text-[10px] font-bold">
            🌿 Pioneer
          </span>
        )}
        {snapshots?.length > 0 && (
          <span className="bg-indigo-50 text-[#796AEF] rounded-full px-2.5 py-0.5 text-[10px] font-bold">
            📸 Archivist
          </span>
        )}
        {quizAttempts?.length > 0 && (
          <span className="bg-amber-50 text-amber-700 rounded-full px-2.5 py-0.5 text-[10px] font-bold">
            📝 Conqueror
          </span>
        )}
        {!pastSessions?.length && !snapshots?.length && !quizAttempts?.length && (
          <span className="text-[11px] text-slate-400 font-medium">
            No badges yet
          </span>
        )}
      </div>
    </div>
  );
};
