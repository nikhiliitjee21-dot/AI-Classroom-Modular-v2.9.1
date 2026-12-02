import React from "react";
import { Swords } from "lucide-react";

export interface BattleArenaBannerProps {
  currentGrade?: string;
  currentSubject?: string;
}

export const BattleArenaBanner: React.FC<BattleArenaBannerProps> = ({
  currentGrade = "Class 10",
  currentSubject = "Mathematics",
}) => {
  return (
    <div className="bg-gradient-to-r from-[#796AEF] to-[#5545D6] text-white px-4 py-3 rounded-2xl shadow-2xs flex items-center justify-between gap-2 text-left">
      <div className="flex items-center gap-2 min-w-0">
        <Swords className="w-4 h-4 text-white shrink-0" />
        <h3 className="text-sm sm:text-base font-black tracking-tight truncate">
          Peer Battle
        </h3>
      </div>
      <span className="text-[11px] font-mono font-bold bg-white/15 px-2.5 py-1 rounded-full shrink-0">
        {currentGrade} · {currentSubject}
      </span>
    </div>
  );
};
