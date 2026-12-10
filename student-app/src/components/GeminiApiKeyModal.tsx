import React, { useState, useEffect } from "react";
import { Key, X, Plus } from "lucide-react";
import {
  getAllStoredApiKeys,
  addStoredApiKey,
  removeStoredApiKey,
  setActiveApiKey,
  validateGeminiApiKey,
  clearAllStoredApiKeys,
  StoredApiKey,
  resetKeyStatus,
} from "../utils/geminiKeyStorage";
import { ApiKeyPoolList } from "./key-modal/ApiKeyPoolList";
import { ApiKeyAddForm } from "./key-modal/ApiKeyAddForm";
import { ApiKeyHelpGuide } from "./key-modal/ApiKeyHelpGuide";
import { ApiKeyFailoverBanner } from "./key-modal/ApiKeyFailoverBanner";

interface GeminiApiKeyModalProps {
  isOpen: boolean;
  onClose: () => void;
  onToast?: (msg: string, type?: "info" | "success" | "error") => void;
  onKeySaved?: () => void;
}

export const GeminiApiKeyModal: React.FC<GeminiApiKeyModalProps> = ({
  isOpen,
  onClose,
  onToast,
  onKeySaved,
}) => {
  const [keys, setKeys] = useState<StoredApiKey[]>([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newKeyInput, setNewKeyInput] = useState("");
  const [newKeyLabel, setNewKeyLabel] = useState("");
  const [showNewKey, setShowNewKey] = useState(false);
  const [revealedKeys, setRevealedKeys] = useState<Record<string, boolean>>({});

  const [isValidating, setIsValidating] = useState(false);
  const [testingKeyId, setTestingKeyId] = useState<string | null>(null);
  const [confirmClearAll, setConfirmClearAll] = useState(false);
  const [now, setNow] = useState(Date.now());
  const [validationResult, setValidationResult] = useState<{
    valid?: boolean;
    message?: string;
    model?: string;
  } | null>(null);

  const refreshKeys = () => {
    const list = getAllStoredApiKeys();
    setKeys(list);
    if (list.length === 0) {
      setShowAddForm(true);
    }
  };

  useEffect(() => {
    if (isOpen) {
      refreshKeys();
      setNewKeyInput("");
      setNewKeyLabel("");
      setConfirmClearAll(false);
      setValidationResult(null);

      const timer = setInterval(() => {
        setNow(Date.now());
        const list = getAllStoredApiKeys();
        setKeys(list);
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleAddKey = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const cleanKey = newKeyInput.trim();
    if (!cleanKey) {
      setValidationResult({
        valid: false,
        message: "Kripya valid Gemini API Key enter karein.",
      });
      return;
    }

    if (keys.some((k) => k.key.trim() === cleanKey)) {
      setValidationResult({
        valid: false,
        message: "Yeh API Key pehle se aapke pool me added hai!",
      });
      return;
    }

    setIsValidating(true);
    setValidationResult(null);

    try {
      const res = await validateGeminiApiKey(cleanKey);
      setValidationResult(res);

      if (res.valid) {
        const assignedLabel =
          newKeyLabel.trim() ||
          (keys.length === 0 ? "Primary Key" : `Backup Key ${keys.length}`);

        addStoredApiKey(cleanKey, assignedLabel);
        refreshKeys();
        setNewKeyInput("");
        setNewKeyLabel("");
        setShowAddForm(false);

        if (onToast) {
          onToast(`API Key "${assignedLabel}" verified & added to pool! 🎉`, "success");
        }
        if (onKeySaved) onKeySaved();
      } else {
        if (onToast) onToast(res.message || "API Key verification failed.", "error");
      }
    } catch (err: any) {
      setValidationResult({
        valid: false,
        message: err?.message || "Verification failed. Please check network connection.",
      });
    } finally {
      setIsValidating(false);
    }
  };

  const handleSwitchActive = (id: string, label: string) => {
    setActiveApiKey(id);
    refreshKeys();
    if (onToast) onToast(`Switched active key to "${label}"! ⚡`, "info");
  };

  const handleRemoveKey = (id: string, label: string) => {
    removeStoredApiKey(id);
    refreshKeys();
    if (onToast) onToast(`Removed "${label}" from key pool.`, "info");
  };

  const handleTestExistingKey = async (keyItem: StoredApiKey) => {
    setTestingKeyId(keyItem.id);
    try {
      const res = await validateGeminiApiKey(keyItem.key);
      if (res.valid) {
        resetKeyStatus(keyItem.id, keyItem.status === "active" ? "active" : "standby");
        refreshKeys();
        if (onToast) onToast(`"${keyItem.label}" is working perfectly! 🟢`, "success");
      } else {
        if (onToast) onToast(`"${keyItem.label}" validation failed: ${res.message}`, "error");
      }
    } finally {
      setTestingKeyId(null);
    }
  };

  const handleClearAll = () => {
    setConfirmClearAll(true);
  };

  const executeClearAll = () => {
    clearAllStoredApiKeys();
    refreshKeys();
    setConfirmClearAll(false);
    setShowAddForm(true);
    if (onToast) onToast("Saari personal API keys remove kar di gayi hain.", "info");
  };

  const toggleReveal = (id: string) => {
    setRevealedKeys((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="fixed inset-0 z-[99999] bg-slate-900/60 backdrop-blur-xs flex justify-center animate-fade-in select-none">
      <div className="relative w-full h-[100dvh] h-screen sm:max-w-lg bg-white text-slate-800 sm:border-x sm:border-slate-200/90 shadow-2xl overflow-hidden flex flex-col">
        {/* Full-Screen Header */}
        <div className="flex items-center justify-between p-4 sm:p-5 border-b border-slate-100 bg-gradient-to-r from-slate-50 via-[#EEF2FF]/60 to-slate-50 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-[#796AEF] text-white flex items-center justify-center shadow-sm shadow-indigo-500/20 shrink-0">
              <Key className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <h3 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
                  Personal Gemini Key Pool
                </h3>
                <span className="px-2 py-0.5 rounded-full bg-[#EEF2FF] text-[#796AEF] border border-indigo-200/80 text-[9px] font-mono font-bold">
                  Pure BYOK
                </span>
              </div>
              <p className="text-[11px] text-slate-500 font-medium leading-tight">
                Keys stay on your device with auto-failover across backups
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Close"
            className="w-10 h-10 rounded-2xl bg-slate-100 hover:bg-slate-200 active:scale-95 text-slate-600 hover:text-slate-900 flex items-center justify-center transition-all cursor-pointer shrink-0 ml-2"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 p-4 sm:p-5 space-y-4 overflow-y-auto text-xs pb-[max(5rem,calc(env(safe-area-inset-bottom)+3.5rem))]">
          {/* Failover Status Banner */}
          <ApiKeyFailoverBanner keys={keys} />

          {/* Keys Pool List */}
          <ApiKeyPoolList
            keys={keys}
            revealedKeys={revealedKeys}
            testingKeyId={testingKeyId}
            now={now}
            onClearAll={handleClearAll}
            onToggleReveal={toggleReveal}
            onSwitchActive={handleSwitchActive}
            onTestExistingKey={handleTestExistingKey}
            onRemoveKey={handleRemoveKey}
          />

          {/* Inline Clear-All Confirmation */}
          {confirmClearAll && (
            <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 space-y-2.5">
              <p className="text-[11.5px] font-semibold text-rose-900 leading-snug">
                Saari personal API keys remove karein? Live AI Tutor &amp; Voice tab tak pause rahenge jab tak aap nayi key add na karein.
              </p>
              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmClearAll(false)}
                  className="min-h-[36px] px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-slate-700 font-semibold text-[11px] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={executeClearAll}
                  className="min-h-[36px] px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-[11px] cursor-pointer"
                >
                  Remove All Keys
                </button>
              </div>
            </div>
          )}

          {/* Toggle Add Key Form Button */}
          {!showAddForm && keys.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setShowAddForm(true);
                setNewKeyLabel(`Backup Key ${keys.length}`);
              }}
              className="w-full min-h-[44px] py-2.5 px-3 rounded-2xl border-2 border-dashed border-indigo-200 hover:border-[#796AEF] bg-[#EEF2FF]/50 hover:bg-[#EEF2FF] text-[#796AEF] font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Backup Gemini API Key</span>
            </button>
          )}

          {/* Add Key Form */}
          {showAddForm && (
            <ApiKeyAddForm
              keysCount={keys.length}
              newKeyLabel={newKeyLabel}
              setNewKeyLabel={setNewKeyLabel}
              newKeyInput={newKeyInput}
              setNewKeyInput={setNewKeyInput}
              showNewKey={showNewKey}
              setShowNewKey={setShowNewKey}
              isValidating={isValidating}
              validationResult={validationResult}
              setValidationResult={setValidationResult}
              onCloseForm={() => setShowAddForm(false)}
              onSubmit={handleAddKey}
            />
          )}

          {/* Help Guide & Privacy */}
          <ApiKeyHelpGuide />
        </div>
      </div>
    </div>
  );
};
