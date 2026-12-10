/**
 * StepApiKeySetup.tsx
 * Step 4: Pure BYOK Personal Gemini API Key setup & Offline Explore option.
 */
import React, { useState } from "react";
import { motion } from "motion/react";
import {
  Key,
  Eye,
  EyeOff,
  ExternalLink,
  ShieldCheck,
  ArrowRight,
  Compass,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import {
  addStoredApiKey,
  validateGeminiApiKey,
  getActiveApiKey,
} from "../../utils/geminiKeyStorage";

interface StepApiKeySetupProps {
  onSuccess: () => void;
  onSkipForOffline?: () => void;
  onUseCloudEngine?: () => void;
  onToast?: (message: string, type?: "info" | "success" | "warning" | "error") => void;
}

const SETUP_STEPS = [
  { step: "1", label: "Open AI Studio" },
  { step: "2", label: "Create Free Key" },
  { step: "3", label: "Paste & Verify" },
];

export const StepApiKeySetup: React.FC<StepApiKeySetupProps> = ({
  onSuccess,
  onSkipForOffline,
  onUseCloudEngine,
  onToast,
}) => {
  const [apiKeyInput, setApiKeyInput] = useState(() => getActiveApiKey());
  const [showApiKey, setShowApiKey] = useState(false);
  const [isValidatingKey, setIsValidatingKey] = useState(false);
  const [apiKeyMessage, setApiKeyMessage] = useState<{
    text: string;
    type: "success" | "error" | "info";
  } | null>(null);

  const handleTestAndSaveApiKey = async () => {
    const cleanKey = apiKeyInput.trim();
    if (!cleanKey) {
      setApiKeyMessage({
        text: "Please paste your personal Gemini API key above.",
        type: "error",
      });
      return;
    }

    setIsValidatingKey(true);
    setApiKeyMessage({ text: "Verifying your Gemini API key...", type: "info" });

    try {
      const res = await validateGeminiApiKey(cleanKey);
      if (res.valid) {
        addStoredApiKey(cleanKey, "Personal Key");
        setApiKeyMessage({
          text: "Personal Gemini key verified and saved to this device.",
          type: "success",
        });
        onToast?.("Personal Gemini API key connected!", "success");
        setTimeout(() => {
          onSuccess();
        }, 500);
      } else {
        setApiKeyMessage({
          text: res.message || "Invalid key. Please copy a fresh key from Google AI Studio.",
          type: "error",
        });
      }
    } catch (err: any) {
      setApiKeyMessage({
        text: err?.message || "Could not verify right now. Check your connection and retry.",
        type: "error",
      });
    } finally {
      setIsValidatingKey(false);
    }
  };

  const handleSkip = () => {
    (onSkipForOffline || onUseCloudEngine)?.();
  };

  return (
    <motion.div
      key="step-api-key-setup"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.2 }}
      className="space-y-4 text-left"
    >
      <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-xs space-y-4">
        {/* Step Pill */}
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#EEF2FF] border border-indigo-100 text-[#796AEF] text-[10.5px] font-semibold tracking-wide uppercase">
            <Key className="w-3 h-3" />
            <span>Step 4 of 5 • Free Personal AI Key</span>
          </span>
          <span className="inline-flex items-center gap-1 text-[10.5px] font-medium text-emerald-700 bg-emerald-50 border border-emerald-200/70 px-2 py-0.5 rounded-full">
            <ShieldCheck className="w-3 h-3" />
            <span>On-Device</span>
          </span>
        </div>

        {/* Title & Subtitle */}
        <div className="space-y-1">
          <h3 className="text-base font-bold text-slate-900 tracking-tight">
            Connect Your Free Gemini Key
          </h3>
          <p className="text-xs text-slate-500 leading-relaxed">
            Cherry AI runs on your own free Google AI Studio key so you get private, unlimited-style
            daily quota with zero extra markup.
          </p>
        </div>

        {/* Clean 3-Step Guide */}
        <div className="grid grid-cols-3 gap-1.5 bg-slate-50 border border-slate-200/70 rounded-xl p-2">
          {SETUP_STEPS.map((item) => (
            <div
              key={item.step}
              className="flex items-center gap-1.5 px-2 py-1.5 rounded-lg bg-white border border-slate-100"
            >
              <span className="w-4 h-4 rounded-full bg-[#EEF2FF] text-[#796AEF] text-[10px] font-bold flex items-center justify-center shrink-0">
                {item.step}
              </span>
              <span className="text-[10.5px] font-medium text-slate-700 leading-tight truncate">
                {item.label}
              </span>
            </div>
          ))}
        </div>

        {/* Input Group */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label
              htmlFor="enrollment-gemini-key"
              className="text-[11px] font-semibold text-slate-700"
            >
              Gemini API Key
            </label>
            <a
              href="https://aistudio.google.com/app/apikey"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[11px] font-semibold text-[#796AEF] hover:text-indigo-700 inline-flex items-center gap-1"
            >
              <span>Get free key</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>

          <div className="relative">
            <Key className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="enrollment-gemini-key"
              type={showApiKey ? "text" : "password"}
              value={apiKeyInput}
              onChange={(e) => {
                setApiKeyInput(e.target.value);
                if (apiKeyMessage) setApiKeyMessage(null);
              }}
              placeholder="AIzaSy..."
              autoComplete="off"
              spellCheck={false}
              className="w-full min-h-[44px] pl-10 pr-11 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl font-mono text-slate-800 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#796AEF] focus:ring-2 focus:ring-[#796AEF]/15 transition-all"
            />
            <button
              type="button"
              onClick={() => setShowApiKey(!showApiKey)}
              aria-label={showApiKey ? "Hide API key" : "Show API key"}
              className="w-9 h-9 flex items-center justify-center rounded-lg absolute right-1.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 hover:bg-slate-200/50 cursor-pointer transition-colors"
            >
              {showApiKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>

          {apiKeyMessage && (
            <div
              className={`flex items-start gap-2 px-3 py-2 rounded-xl text-[11px] font-medium border ${
                apiKeyMessage.type === "success"
                  ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                  : apiKeyMessage.type === "error"
                  ? "bg-rose-50 border-rose-200 text-rose-700"
                  : "bg-slate-50 border-slate-200 text-slate-600"
              }`}
            >
              {apiKeyMessage.type === "success" ? (
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5" />
              ) : apiKeyMessage.type === "error" ? (
                <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
              ) : (
                <Key className="w-3.5 h-3.5 shrink-0 mt-0.5" />
              )}
              <span className="leading-snug">{apiKeyMessage.text}</span>
            </div>
          )}
        </div>

        {/* Primary CTA */}
        <button
          type="button"
          onClick={handleTestAndSaveApiKey}
          disabled={isValidatingKey || !apiKeyInput.trim()}
          className="w-full min-h-[46px] py-3 px-4 rounded-xl bg-[#796AEF] hover:bg-[#6858e0] text-white font-bold text-xs tracking-wide transition-all duration-150 active:scale-[0.99] cursor-pointer shadow-sm shadow-indigo-500/20 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <span>{isValidatingKey ? "Verifying Key..." : "Verify & Connect Key"}</span>
          <ArrowRight className="w-4 h-4" />
        </button>

        {/* Subtle Secondary Offline Option */}
        <div className="pt-1 border-t border-slate-100 space-y-2">
          <button
            type="button"
            onClick={handleSkip}
            className="w-full min-h-[44px] py-2.5 px-4 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200/80 text-slate-700 font-semibold text-xs transition-colors cursor-pointer flex items-center justify-center gap-2"
          >
            <Compass className="w-3.5 h-3.5 text-slate-500" />
            <span>Explore Offline Mode (Add Key Later)</span>
          </button>
          <p className="text-[10.5px] text-slate-400 text-center leading-relaxed px-1">
            Curated PYQs, syllabus &amp; numerical solver work offline. Live AI Tutor &amp; Voice
            require a free personal key in Settings.
          </p>
        </div>
      </div>
    </motion.div>
  );
};
