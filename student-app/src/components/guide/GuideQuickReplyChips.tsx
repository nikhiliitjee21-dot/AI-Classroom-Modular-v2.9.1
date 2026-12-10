import React from "react";
import { Sparkles } from "lucide-react";
import { ChatMessage } from "./types";

interface GuideQuickReplyChipsProps {
  lastMessage: ChatMessage | null;
  isLoading: boolean;
  onSelectPrompt: (promptText: string, options?: { resetPersistedImage?: boolean }) => void;
  onPrefillInput?: (text: string) => void;
  onOpenRoughWork?: () => void;
  onClearChat?: () => void;
}

interface QuickChip {
  label: string;
  actionText: string;
  icon?: string;
  isAction?: "roughWork" | "clearChat";
  prefill?: boolean;
  resetPersistedImage?: boolean;
}

export const GuideQuickReplyChips: React.FC<GuideQuickReplyChipsProps> = ({
  lastMessage,
  isLoading,
  onSelectPrompt,
  onPrefillInput,
  onOpenRoughWork,
  onClearChat,
}) => {
  if (isLoading || !lastMessage || lastMessage.sender !== "ai") {
    return null;
  }

  const text = lastMessage.text.toLowerCase();

  const getContextualChips = (): QuickChip[] => {
    // 1. If Initial Greeting
    if (
      lastMessage.id.startsWith("init-guide") ||
      (text.includes("namaste") && text.includes("welcome to **problem guide"))
    ) {
      return [
        { label: "Optics / Lens Numerical", actionText: "Let's guide a Lens / Mirror numerical problem with focal length and magnification.", icon: "📐", resetPersistedImage: true },
        { label: "Electricity / Circuits", actionText: "Let's solve an Electricity numerical with Ohm's law and equivalent resistance.", icon: "⚡", resetPersistedImage: true },
        { label: "Chemical Equation / Moles", actionText: "Please guide me to balance a chemical equation and calculate mass.", icon: "🧪", resetPersistedImage: true },
        { label: "Rough Work Pad", actionText: "", icon: "✍️", isAction: "roughWork" },
      ];
    }

    // 2. If Problem is Solved / Congratulations
    if (
      text.includes("boxed{") ||
      text.includes("congratulat") ||
      text.includes("badhai") ||
      text.includes("shabash") ||
      text.includes("solved") ||
      text.includes("final answer")
    ) {
      return [
        { label: "Next Question 🎯", actionText: "Awesome! Let's solve another numerical from this chapter.", icon: "🎯", resetPersistedImage: true },
        { label: "Exam Pro-Tips 🏆", actionText: "What are the common mistakes to avoid in this topic for board exams?", icon: "🏆" },
        { label: "Practice Similar 📝", actionText: "Can you give me a similar numerical to test my understanding?", icon: "📝", resetPersistedImage: true },
      ];
    }

    // 3. If Step 2 / 3 Scaffolding (Calculation Ongoing)
    if (
      text.includes("step 2") ||
      text.includes("step 3") ||
      text.includes("calculation") ||
      text.includes("values put") ||
      text.includes("retry")
    ) {
      return [
        { label: "Got the answer!", actionText: "I calculated the answer! Here is what I got: ", icon: "🎉", prefill: true },
        { label: "Next step kya hoga?", actionText: "I've substituted the values. What should I do in the next step?", icon: "👣" },
        { label: "Stuck on calculation", actionText: "I'm having difficulty solving this calculation. Can you give a micro-hint?", icon: "💡" },
        { label: "Rough Work Pad", actionText: "", icon: "✍️", isAction: "roughWork" },
      ];
    }

    // 4. If Problem Breakdown CTA / Step 1 / Formula Hint Given
    if (
      text.includes("step 1") ||
      text.includes("formula") ||
      text.includes("core concept") ||
      text.includes("खुद से हल") ||
      text.includes("प्रयास करें")
    ) {
      return [
        { label: "हाँ, Solve हो गया!", actionText: "हाँ, मैंने प्रश्न को हल कर लिया है! मेरा final answer hai: ", icon: "✅", prefill: true },
        { label: "नहीं, Stuck / Step 1 Hint", actionText: "नहीं, मुझसे हल नहीं हो पाया। कृपया Step 1 का hint दीजिए।", icon: "💡" },
        { label: "Check my formula", actionText: "Is this the correct formula to use for this question?", icon: "🔍" },
        { label: "Rough Work", actionText: "", icon: "✍️", isAction: "roughWork" },
      ];
    }

    // 5. Default / Problem Breakdown Given
    return [
      { label: "हाँ, Solve हो गया!", actionText: "हाँ, मैंने प्रश्न को हल कर लिया है! मेरा final answer hai: ", icon: "✅", prefill: true },
      { label: "Ready for Step 1", actionText: "I understand the given and to-find values! Let's proceed to Step 1.", icon: "🚀" },
      { label: "Formula hint do", actionText: "Which formula applies to these given parameters?", icon: "💡" },
      { label: "Rough Work", actionText: "", icon: "✍️", isAction: "roughWork" },
    ];
  };

  const chips = getContextualChips();

  return (
    <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1 text-xs select-none">
      <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider shrink-0 flex items-center gap-1 pl-1">
        <Sparkles className="w-3 h-3 text-[#796AEF]" />
        Quick:
      </span>

      {chips.map((chip, cIdx) => (
        <button
          key={`quick-chip-${cIdx}`}
          type="button"
          onClick={() => {
            if (chip.isAction === "roughWork") {
              onOpenRoughWork?.();
            } else if (chip.isAction === "clearChat") {
              onClearChat?.();
            } else if (chip.prefill && onPrefillInput) {
              onPrefillInput(chip.actionText);
            } else if (chip.actionText) {
              onSelectPrompt(chip.actionText, { resetPersistedImage: chip.resetPersistedImage });
            }
          }}
          className="px-2.5 py-1 bg-white hover:bg-indigo-50 hover:text-indigo-700 active:scale-95 text-slate-700 border border-slate-200/90 rounded-full text-[11px] font-semibold shrink-0 cursor-pointer flex items-center gap-1.5 shadow-2xs transition-all"
        >
          {chip.icon && <span>{chip.icon}</span>}
          <span>{chip.label}</span>
        </button>
      ))}
    </div>
  );
};
