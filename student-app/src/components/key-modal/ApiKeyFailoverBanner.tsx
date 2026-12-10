import React from "react";
import { CheckCircle2, AlertCircle } from "lucide-react";
import { StoredApiKey } from "../../utils/geminiKeyStorage";

export interface ApiKeyFailoverBannerProps {
  keys: StoredApiKey[];
}

export const ApiKeyFailoverBanner: React.FC<ApiKeyFailoverBannerProps> = ({ keys }) => {
  return (
    <div
      className={`p-3.5 rounded-2xl border flex items-start gap-3 transition-all ${
        keys.length > 0
          ? "bg-emerald-50/80 border-emerald-200 text-emerald-950"
          : "bg-amber-50/80 border-amber-200 text-amber-950"
      }`}
    >
      {keys.length > 0 ? (
        <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
      ) : (
        <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
      )}
      <div className="space-y-0.5 flex-1">
        <div className="flex items-center justify-between gap-2">
          <span className="font-bold text-xs">
            {keys.length > 0
              ? `${keys.length} Personal Key${keys.length > 1 ? "s" : ""} Active`
              : "Personal Gemini Key Required"}
          </span>
          <span
            className={`text-[9.5px] font-mono font-bold px-2 py-0.5 rounded-full shrink-0 ${
              keys.length > 1
                ? "bg-emerald-100 text-emerald-800 border border-emerald-300"
                : keys.length === 1
                ? "bg-[#EEF2FF] text-[#796AEF] border border-indigo-200"
                : "bg-amber-100 text-amber-800 border border-amber-200"
            }`}
          >
            {keys.length > 1
              ? "Auto-Failover Ready"
              : keys.length === 1
              ? "Single Key Active"
              : "Offline Mode"}
          </span>
        </div>
        <p className="text-[11px] opacity-90 leading-relaxed">
          {keys.length > 1
            ? "Zero-Interruption Guarantee: Har key ka safe budget 10 requests/min hai. Quota hit hone se pehle system backup key par shift kar dega."
            : keys.length === 1
            ? "Aapki personal key active hai. Bina ruke Live AI chalane ke liye 1-2 backup keys bhi add kar sakte hain."
            : "Google AI Studio se 100% Free personal Gemini API key banakar yahan add karein — Live AI Tutor, Voice aur PDF Notes unlock ho jayenge."}
        </p>
      </div>
    </div>
  );
};
