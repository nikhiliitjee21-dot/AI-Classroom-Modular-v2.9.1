/**
 * PYQUploadStudio.tsx
 * Student Practice & Exam Arena Feature Domain
 */
import React, { useRef } from "react";
import { Upload, RefreshCw, Flame, CheckCircle2 } from "lucide-react";
import { PYQUploadStudioProps } from "./types";

export type { PYQUploadStudioProps };

export const PYQUploadStudio: React.FC<PYQUploadStudioProps> = ({
  studentDetails,
  uploadedPYQName,
  isUploading,
  onUploadFile,
  onOpenReportsHub,
  addToast
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  return (
    <div className="bg-white border border-slate-200/90 rounded-2xl sm:rounded-3xl p-4 shadow-xs text-left space-y-3.5 animate-fadeIn">
      {/* Studio Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
        <h4 className="text-xs font-sans font-bold uppercase text-slate-800 tracking-wider flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[#796AEF]" />
          <span>PYQ Intelligence Studio</span>
        </h4>

        <div className="flex items-center gap-1.5">
          <span className="text-[10.5px] bg-indigo-50 text-[#796AEF] font-bold px-2.5 py-0.5 rounded-lg border border-indigo-100">
            {studentDetails.grade} • {studentDetails.board || "CBSE"}
          </span>
          <span className="hidden sm:inline-block text-[10.5px] bg-slate-100 text-slate-600 font-semibold px-2 py-0.5 rounded-lg border border-slate-200">
            {studentDetails.subject}
          </span>
        </div>
      </div>

      {uploadedPYQName && (
        <div className="px-3 py-2 rounded-xl bg-emerald-50 border border-emerald-200/80 flex items-center gap-2 text-xs font-semibold text-emerald-900">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span className="truncate">Loaded: {uploadedPYQName}</span>
        </div>
      )}

      {/* Hidden File Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,.png,.jpg,.jpeg,.webp,.txt"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) onUploadFile(file);
          e.target.value = "";
        }}
      />

      {/* Upload Drop Container */}
      <div className="space-y-3">
        <div
          onDragOver={(e) => {
            e.preventDefault();
            e.stopPropagation();
          }}
          onDrop={(e) => {
            e.preventDefault();
            e.stopPropagation();
            if (e.dataTransfer.files && e.dataTransfer.files[0]) {
              onUploadFile(e.dataTransfer.files[0]);
            }
          }}
          onClick={() => {
            if (!isUploading) fileInputRef.current?.click();
          }}
          className="border-2 border-dashed border-slate-200/90 hover:border-[#796AEF] bg-slate-50/60 hover:bg-indigo-50/20 rounded-2xl flex flex-col items-center justify-center text-center p-5 sm:p-6 space-y-2.5 transition-all duration-300 cursor-pointer group min-h-[145px] active:scale-[0.99] relative overflow-hidden shadow-2xs"
        >
          {isUploading ? (
            <div className="space-y-2 flex flex-col items-center z-10 py-1">
              <RefreshCw className="w-6 h-6 text-[#796AEF] animate-spin" />
              <p className="text-xs font-sans font-bold text-[#796AEF] animate-pulse leading-none">
                Analyzing Question Paper...
              </p>
              <p className="text-[11px] text-slate-500 leading-normal max-w-[260px]">
                Extracting questions, weightage patterns &amp; preparing Reports Hub...
              </p>
            </div>
          ) : (
            <>
              <div className="p-3 rounded-2xl bg-white border border-slate-200/80 group-hover:scale-105 group-hover:border-indigo-200 transition-all shadow-2xs text-[#796AEF]">
                <Upload className="w-5 h-5" />
              </div>
              <div className="space-y-1 z-10">
                <p className="text-xs sm:text-sm font-bold text-slate-900 leading-snug">
                  Upload Question Paper or 10-Yr PYQ PDF
                </p>
                <p className="text-[11px] text-slate-500 max-w-[270px] mx-auto leading-normal">
                  Tap or drag PDF, PNG, JPG to generate 80/20 &amp; 2026 Predictions.
                </p>
              </div>
            </>
          )}
        </div>

        {/* Open Reports Hub CTA */}
        {onOpenReportsHub && (
          <button
            type="button"
            onClick={onOpenReportsHub}
            className="w-full min-h-[44px] py-2.5 px-4 rounded-xl bg-[#796AEF] hover:bg-[#6858e0] text-white text-xs sm:text-sm font-bold flex items-center justify-center gap-2 shadow-xs transition-all active:scale-[0.98] cursor-pointer"
          >
            <Flame className="w-4 h-4 text-amber-300" />
            <span>Open PYQ Reports Hub</span>
          </button>
        )}
      </div>
    </div>
  );
};

export default PYQUploadStudio;
