/**
 * AdminPricingTab.tsx
 * Admin Monetization, Pricing & Commission Domain (<250 LOC)
 */
import React from "react";
import { CreditCard, RotateCcw, Save, Eye, EyeOff } from "lucide-react";
import { AdminPricingTabProps } from "./types";
import { AdminUnifiedPlanManager } from "../../../components/AdminUnifiedPlanManager";
import { AdminUpiSettingsCard } from "./AdminUpiSettingsCard";

export const AdminPricingTab: React.FC<AdminPricingTabProps> = ({
  plans,
  setPlans,
  hasPlanChanges,
  setHasPlanChanges,
  isSavingPlans,
  upiReceiverInput,
  setUpiReceiverInput,
  merchantNameInput,
  setMerchantNameInput,
  hasUpiChanges,
  setHasUpiChanges,
  isSavingUpi,
  testQrDataUrl,
  testPlanId,
  setTestPlanId,
  copiedUpi,
  onCopyUpi,
  onSaveAllPlans,
  onResetPlans,
  onSaveUpiConfig,
  onResetUpiConfig,
  isBootcampHidden = false,
  onToggleBootcampHidden,
  onToast,
}) => {
  return (
    <div className="space-y-4">
      {/* Control Header & Instructions */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-indigo-50 text-[#796AEF] flex items-center justify-center shrink-0 mt-0.5">
              <CreditCard className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 leading-tight">
                Subscription Pricing & Validity Manager
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Set custom plan amounts (₹), validity duration (months), and discounts. Updates apply instantly to student checkout screens.
              </p>
            </div>
          </div>

          {/* Top Action Buttons */}
          <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
            <button
              type="button"
              onClick={onResetPlans}
              className="h-9 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 font-semibold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
              title="Reset all plans back to factory default amounts and validity"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>

            <button
              type="button"
              onClick={() => onSaveAllPlans()}
              disabled={isSavingPlans}
              className={`h-9 px-4 rounded-xl font-bold text-xs flex items-center gap-1.5 transition-all shadow-sm cursor-pointer ${
                hasPlanChanges
                  ? "bg-[#796AEF] hover:bg-indigo-700 active:scale-95 text-white ring-2 ring-indigo-300 ring-offset-1 animate-pulse"
                  : "bg-[#796AEF] text-white hover:bg-indigo-700"
              }`}
            >
              <Save className="w-3.5 h-3.5" />
              <span>{isSavingPlans ? "Saving..." : "Save Changes"}</span>
            </button>
          </div>
        </div>

        {/* Unsaved Changes Banner */}
        {hasPlanChanges && (
          <div className="p-2.5 bg-amber-50 rounded-xl border border-amber-200 flex items-center justify-between gap-2 text-xs text-amber-800">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-amber-500 shrink-0" />
              <span className="font-semibold">Unsaved Changes: You have modified plan pricing or validity.</span>
            </div>
            <button
              type="button"
              onClick={() => onSaveAllPlans()}
              className="text-[11px] font-bold text-[#796AEF] hover:underline shrink-0"
            >
              Save Now
            </button>
          </div>
        )}
      </div>

      {/* Direct UPI Receiver & Payment QR Settings Card */}
      <AdminUpiSettingsCard
        upiReceiverInput={upiReceiverInput}
        setUpiReceiverInput={setUpiReceiverInput}
        merchantNameInput={merchantNameInput}
        setMerchantNameInput={setMerchantNameInput}
        hasUpiChanges={hasUpiChanges}
        setHasUpiChanges={setHasUpiChanges}
        isSavingUpi={isSavingUpi}
        testQrDataUrl={testQrDataUrl}
        testPlanId={testPlanId}
        setTestPlanId={setTestPlanId}
        plans={plans}
        copiedUpi={copiedUpi}
        onCopyUpi={onCopyUpi}
        onSaveUpiConfig={onSaveUpiConfig}
        onResetUpiConfig={onResetUpiConfig}
      />

      {/* Unified Plan Manager */}
      <AdminUnifiedPlanManager
        plans={plans}
        onPlansChange={(newPlans) => {
          setPlans(newPlans);
          setHasPlanChanges(true);
        }}
        onSaveAllPlans={onSaveAllPlans}
        onResetPlans={onResetPlans}
        isSaving={isSavingPlans}
        hasChanges={hasPlanChanges}
        onToast={onToast}
      />

      {/* Class 10 Board Bootcamp Global Visibility Control */}
      {onToggleBootcampHidden && (
        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${
                isBootcampHidden
                  ? "bg-slate-100 text-slate-600"
                  : "bg-indigo-50 text-[#796AEF]"
              }`}
            >
              {isBootcampHidden ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </div>
            <div>
              <h4 className="text-sm font-bold text-slate-900 leading-tight flex items-center gap-2">
                <span>Class 10 Board Bootcamp</span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                    isBootcampHidden
                      ? "bg-slate-200 text-slate-700"
                      : "bg-emerald-50 text-emerald-700 border border-emerald-200"
                  }`}
                >
                  {isBootcampHidden ? "Hidden" : "Visible"}
                </span>
              </h4>
              <p className="text-xs text-slate-500 mt-0.5">
                Hide or show the Class 10 Board Exam Bootcamp across the Student App when exams finish.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onToggleBootcampHidden}
            className={`h-9 px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer shrink-0 active:scale-95 ${
              isBootcampHidden
                ? "bg-[#796AEF] hover:bg-[#6858E0] text-white shadow-xs"
                : "bg-slate-900 hover:bg-slate-800 text-white shadow-xs"
            }`}
          >
            {isBootcampHidden ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
            <span>{isBootcampHidden ? "Unhide Bootcamp" : "Hide Bootcamp"}</span>
          </button>
        </div>
      )}
    </div>
  );
};

export default AdminPricingTab;
