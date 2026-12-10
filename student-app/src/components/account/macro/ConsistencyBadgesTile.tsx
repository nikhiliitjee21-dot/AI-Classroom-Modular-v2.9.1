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
    <div className="bg-white ring-1 ring-slate-200/70 rounded-2xl p-3.5 sm:p-4 flex flex-col justify-between space-y-2.5 text-left">
      {/* Header with Inline Stamina Pill */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <span className="text-sm">🏆</span>
          <h4 className="text-xs sm:text-sm font-black text-slate-900 tracking-tight">
            Consistency
          </h4>
        </div>
        <span className="text-[11px] font-mono font-black text-[#796AEF] bg-indigo-50 px-2.5 py-0.5 rounded-full">
          Stamina {dashboardStats.socraticStamina}%
        </span>
      </div>

      {/* Single-Row 4-Column Stat Strip */}
      <div className="grid grid-cols-4 gap-1.5">
        <div className="bg-slate-50/80 rounded-xl py-2 px-1 text-center">
          <span className="text-sm font-black text-slate-900 font-mono block">
            {pastSessions?.length || 0}
          </span>
          <span className="text-[9.5px] text-slate-400 font-bold uppercase block truncate">
            Classes
          </span>
        </div>
        <div className="bg-slate-50/80 rounded-xl py-2 px-1 text-center">
          <span className="text-sm font-black text-slate-900 font-mono block">
            {snapshots?.length || 0}
          </span>
          <span className="text-[9.5px] text-slate-400 font-bold uppercase block truncate">
            Notes
          </span>
        </div>
        <div className="bg-slate-50/80 rounded-xl py-2 px-1 text-center">
          <span className="text-sm font-black text-slate-900 font-mono block">
            {quizAttempts?.length || 0}
          </span>
          <span className="text-[9.5px] text-slate-400 font-bold uppercase block truncate">
            Quizzes
          </span>
        </div>
        <div className="bg-slate-50/80 rounded-xl py-2 px-1 text-center">
          <span className="text-sm font-black text-slate-900 font-mono block">
            {masteredCount}
          </span>
          <span className="text-[9.5px] text-slate-400 font-bold uppercase block truncate">
            Cards
          </span>
        </div>
      </div>

      {/* Compact Horizontal Snap Badges Row */}
      {(pastSessions?.length > 0 || snapshots?.length > 0 || quizAttempts?.length > 0) && (
        <div className="flex gap-1.5 overflow-x-auto snap-x pb-0.5 scrollbar-none pt-0.5">
          {pastSessions?.length > 0 && (
            <span className="bg-emerald-50 text-emerald-700 rounded-full px-2.5 py-0.5 text-[10px] font-bold shrink-0 snap-start">
              🌿 Pioneer
            </span>
          )}
          {snapshots?.length > 0 && (
            <span className="bg-indigo-50 text-[#796AEF] rounded-full px-2.5 py-0.5 text-[10px] font-bold shrink-0 snap-start">
              📸 Archivist
            </span>
          )}
          {quizAttempts?.length > 0 && (
            <span className="bg-amber-50 text-amber-700 rounded-full px-2.5 py-0.5 text-[10px] font-bold shrink-0 snap-start">
              📝 Conqueror
            </span>
          )}
        </div>
      )}
    </div>
  );
};
