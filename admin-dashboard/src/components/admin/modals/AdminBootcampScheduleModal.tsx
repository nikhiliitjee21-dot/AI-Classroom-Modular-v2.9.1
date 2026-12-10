import React, { useState, useEffect } from "react";
import { X, Calendar, Save, RotateCcw } from "lucide-react";
import { BOOTCAMP_DAYS_DATA } from "../../../data/bootcampDaysData";
import { BootcampDayPlan } from "../../../types/bootcampTypes";
import {
  getBootcampDaysConfig,
  saveBootcampDaysConfig,
  STORAGE_KEY_DAYS_CONFIG,
} from "../../../services/bootcampFirestoreSyncService";

interface AdminBootcampScheduleModalProps {
  isOpen: boolean;
  onClose: () => void;
  onToast?: (msg: string, type?: "success" | "error" | "info" | "warning") => void;
}

export const AdminBootcampScheduleModal: React.FC<AdminBootcampScheduleModalProps> = ({
  isOpen,
  onClose,
  onToast,
}) => {
  const [days, setDays] = useState<BootcampDayPlan[]>([]);

  useEffect(() => {
    if (isOpen) {
      setDays(getBootcampDaysConfig<BootcampDayPlan[]>(BOOTCAMP_DAYS_DATA));
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const updateDay = (idx: number, field: keyof BootcampDayPlan, value: string | number) => {
    setDays((prev) =>
      prev.map((d, i) => (i === idx ? { ...d, [field]: value } : d))
    );
  };

  const handleSave = () => {
    saveBootcampDaysConfig(days);
    onToast?.("5-Day Schedule saved locally! Click 'Publish to Cloud' to sync to students.", "success");
    onClose();
  };

  const handleReset = () => {
    localStorage.removeItem(STORAGE_KEY_DAYS_CONFIG);
    setDays(BOOTCAMP_DAYS_DATA);
    onToast?.("5-Day Schedule reset to factory defaults.", "info");
  };

  return (
    <div className="fixed inset-0 z-[99999] bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 font-sans">
      <div className="w-full max-w-2xl bg-white rounded-3xl border border-slate-200 shadow-2xl overflow-hidden flex flex-col max-h-[88vh]">
        <div className="px-4 py-3.5 bg-gradient-to-r from-indigo-700 via-[#796AEF] to-indigo-600 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4" />
            <h3 className="text-sm font-bold">Edit Bootcamp 5-Day Schedule</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 hover:bg-white/20 rounded-full cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {days.map((d, idx) => (
            <div key={d.day} className="p-3 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-[#796AEF] uppercase">
                  Day {d.day}
                </span>
                <div className="flex items-center gap-2 text-[11px] text-slate-600">
                  <label className="flex items-center gap-1">
                    <span>Marks:</span>
                    <input
                      type="number"
                      value={d.targetMarks}
                      onChange={(e) => updateDay(idx, "targetMarks", Number(e.target.value) || 0)}
                      className="w-14 px-2 py-0.5 rounded-lg border border-slate-200 bg-white text-xs font-bold"
                    />
                  </label>
                  <label className="flex items-center gap-1">
                    <span>Mins:</span>
                    <input
                      type="number"
                      value={d.durationMins}
                      onChange={(e) => updateDay(idx, "durationMins", Number(e.target.value) || 0)}
                      className="w-14 px-2 py-0.5 rounded-lg border border-slate-200 bg-white text-xs font-bold"
                    />
                  </label>
                </div>
              </div>

              <input
                type="text"
                value={d.title}
                onChange={(e) => updateDay(idx, "title", e.target.value)}
                placeholder="Day Title"
                className="w-full px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-900"
              />
              <input
                type="text"
                value={d.subtitle}
                onChange={(e) => updateDay(idx, "subtitle", e.target.value)}
                placeholder="Day Subtitle / Chapters"
                className="w-full px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs text-slate-700"
              />
            </div>
          ))}
        </div>

        <div className="px-4 py-3 border-t border-slate-200 bg-slate-50 flex items-center justify-between gap-2 shrink-0">
          <button
            type="button"
            onClick={handleReset}
            className="px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-xs font-bold text-slate-600 flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Defaults</span>
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="px-4 py-2 rounded-xl bg-[#796AEF] hover:bg-indigo-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-xs"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Save Schedule</span>
          </button>
        </div>
      </div>
    </div>
  );
};
