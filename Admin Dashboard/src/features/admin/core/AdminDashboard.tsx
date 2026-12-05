/**
 * AdminDashboard.tsx
 * Ultra-Lean Orchestrator for Admin Portal (<250 LOC)
 * Domain: Admin Core
 */
import React, { Suspense, lazy } from "react";
import { useAdminDashboardState } from "../../../components/admin/useAdminDashboardState";
import { AdminHeaderBar } from "./AdminHeaderBar";
import { AdminCalloutBanner } from "./AdminCalloutBanner";
import { AdminTabsNav } from "./AdminTabsNav";
import { AdminOverviewTab } from "../../../components/admin/tabs/AdminOverviewTab";
import { AdminTabErrorBoundary } from "./AdminTabErrorBoundary";
import { AdminDashboardModals } from "./AdminDashboardModals";
import { AdminDashboardProps, AdminTabType } from "./types";
import { isLocalDevAdminSession } from "../../../utils/cloudAuthStatus";
import { computeAdminAnalyticsSummary } from "../analytics-system/adminAnalyticsAggregator";

const AdminStudentsTab = lazy(() =>
  import("../../../components/admin/tabs/AdminStudentsTab").then((m) => ({
    default: m.AdminStudentsTab,
  }))
);
const AdminReferralsTab = lazy(() =>
  import("../../../components/admin/tabs/AdminReferralsTab").then((m) => ({
    default: m.AdminReferralsTab,
  }))
);
const AdminPricingTab = lazy(() =>
  import("../../../components/admin/tabs/AdminPricingTab").then((m) => ({
    default: m.AdminPricingTab,
  }))
);
const AdminAuditTab = lazy(() =>
  import("../../../components/admin/tabs/AdminAuditTab").then((m) => ({
    default: m.AdminAuditTab,
  }))
);
const AdminAnalyticsTab = lazy(() =>
  import("../../../components/admin/tabs/AdminAnalyticsTab").then((m) => ({
    default: m.AdminAnalyticsTab,
  }))
);
const AdminAccessTab = lazy(() =>
  import("../../../components/admin/tabs/AdminAccessTab").then((m) => ({
    default: m.AdminAccessTab,
  }))
);
const AdminSpecsTab = lazy(() =>
  import("../../../components/admin/tabs/AdminSpecsTab").then((m) => ({
    default: m.AdminSpecsTab,
  }))
);
const AdminQuestionBankTab = lazy(() =>
  import("../../../components/admin/tabs/AdminQuestionBankTab").then((m) => ({
    default: m.AdminQuestionBankTab,
  }))
);

export type { AdminDashboardProps, AdminTabType };

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  currentUser,
  onBack,
  onSignOut,
  onGoogleSignIn,
  onSwitchToStudentView,
  onToast,
  initialTab = "overview",
}) => {
  const state = useAdminDashboardState({
    initialTab: initialTab as AdminTabType,
    externalUser: currentUser,
    onSignOut,
    onToast,
    onSwitchToStudentView,
  });
  const isLocalDev = isLocalDevAdminSession(state.currentUser);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-16 font-sans">
      <AdminHeaderBar
        currentUser={state.currentUser}
        isSyncingCloud={state.pricing.isSyncingCloud}
        onBack={onBack}
        onSwitchToStudentView={onSwitchToStudentView}
        onSyncCloud={state.pricing.handleSyncWithCloud}
        onLogout={state.handleLogout}
        onGoogleSignIn={onGoogleSignIn}
      />

      {isLocalDev && (
        <div className="bg-amber-50 border-b border-amber-200/80 px-4 py-2 text-amber-900 text-xs">
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
            <span>
              <strong>Local Dev Mode active:</strong> 1-Click Dev Admin has no Firebase Auth token, so protected Firestore writes & live student reads are restricted.
            </span>
            {onGoogleSignIn && (
              <button
                type="button"
                onClick={onGoogleSignIn}
                className="px-2.5 py-1 rounded-md bg-amber-600 hover:bg-amber-700 text-white font-bold text-[11px] cursor-pointer transition-colors"
              >
                Sign in with Google for Cloud Sync
              </button>
            )}
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 space-y-4">
        <AdminCalloutBanner onSwitchToStudentView={onSwitchToStudentView} onToast={onToast} />

        <AdminTabsNav
          activeTab={state.activeTab}
          setActiveTab={state.setActiveTab}
          pendingUtrCount={state.students.pendingUtrCount}
          pendingWithdrawalCount={state.referrals.pendingWithdrawalCount}
          activeProCount={state.students.activeProCount}
          studentsCount={state.students.mergedStudents.length}
        />

        <AdminTabErrorBoundary
          key={state.activeTab}
          tabName={state.activeTab}
          onGoToOverview={() => state.setActiveTab("overview")}
        >
          <Suspense
            fallback={
              <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-xs font-semibold text-slate-500">
                Loading workspace tab...
              </div>
            }
          >
            {/* Tab 1: Overview */}
          {state.activeTab === "overview" && (
          <AdminOverviewTab
            adminEmail={state.currentUser?.email || "admin@cherryai.com"}
            currentUser={state.currentUser}
            studentsCount={state.students.mergedStudents.length}
            analyticsSummary={computeAdminAnalyticsSummary(
              state.students.mergedStudents
            )}
            totalVerifiedRevenue={state.students.totalVerifiedRevenue}
            pendingRevenue={state.students.pendingRevenue}
            activeProCount={state.students.activeProCount}
            mergedStudentsLength={state.students.mergedStudents.length}
            totalCommissionsEarned={state.referrals.referralMetrics.totalCommissionsEarned}
            pendingWithdrawalCount={state.referrals.pendingWithdrawalCount}
            cloudSyncStatus={state.pricing.cloudSyncStatus}
            plans={state.pricing.plans}
            setActiveTab={state.setActiveTab}
            onShowManualOnboardModal={() => state.setShowManualOnboardModal(true)}
            onSwitchToStudentView={onSwitchToStudentView}
          />
        )}

        {/* Tab 2: Students Directory CRM */}
        {state.activeTab === "students" && (
          <AdminStudentsTab
            mergedStudents={state.students.mergedStudents}
            pendingUtrCount={state.students.pendingUtrCount}
            activeProCount={state.students.activeProCount}
            isLoadingStudents={state.students.isLoadingStudents}
            searchQuery={state.students.searchQuery}
            setSearchQuery={state.students.setSearchQuery}
            gradeFilter={state.students.gradeFilter}
            setGradeFilter={state.students.setGradeFilter}
            boardFilter={state.students.boardFilter}
            setBoardFilter={state.students.setBoardFilter}
            statusFilter={state.students.statusFilter}
            setStatusFilter={state.students.setStatusFilter}
            plans={state.pricing.plans}
            studentSubscriptions={state.students.studentSubscriptions}
            isProcessingAction={state.students.isProcessingAction}
            copiedUtrId={state.students.copiedUtrId}
            onCopyUtr={state.students.handleCopyUtr}
            onQuickApprove={state.students.handleQuickApprove}
            onExtend={state.students.handleExtend}
            onOpenManageSub={(student) => {
              state.students.setManagingSubStudent(student);
              if (student.subscriptionStatus === "pending_verification") {
                state.students.setSelectedPlanForApproval(student.planId || state.pricing.plans[0]?.id || "semiannual_149");
                state.students.setApprovalNotesInput(`Approved UTR: ${student.utrNumber || "Verified"}`);
              }
            }}
            onOpenReceipt={(sub) => state.students.setReceiptModalSub(sub)}
            onSelectStudentForModal={(student) => state.students.setSelectedStudentForModal(student)}
            onSwitchToStudentView={onSwitchToStudentView}
            onFetchStudents={state.students.fetchStudents}
            onShowManualOnboardModal={() => state.setShowManualOnboardModal(true)}
          />
        )}

        {/* Tab 3: Referrals & Commissions Hub */}
        {state.activeTab === "referrals" && (
          <AdminReferralsTab
            referralSubTab={state.referrals.referralSubTab}
            setReferralSubTab={state.referrals.setReferralSubTab}
            referralSummaries={state.referrals.referralSummaries}
            referralMetrics={state.referrals.referralMetrics}
            allWithdrawals={state.referrals.allWithdrawals}
            pendingWithdrawalCount={state.referrals.pendingWithdrawalCount}
            activeCommissionConfig={state.referrals.activeCommissionConfig}
            activeCommissionPlanTiers={state.referrals.activeCommissionPlanTiers}
            referralSearchQuery={state.referrals.referralSearchQuery}
            setReferralSearchQuery={state.referrals.setReferralSearchQuery}
            referralFilter={state.referrals.referralFilter}
            setReferralFilter={state.referrals.setReferralFilter}
            referralSortBy={state.referrals.referralSortBy}
            setReferralSortBy={state.referrals.setReferralSortBy}
            onOpenTierLedgerModal={() => state.referrals.setShowTierLedgerModal(true)}
            onTriggerRefresh={() => state.referrals.setReferralUpdateCounter((c: number) => c + 1)}
            onApprovePayoutClick={(record) => {
              state.referrals.setPayoutModalRecord(record);
              state.referrals.setPayoutModalMode("approve");
            }}
            onRejectPayoutClick={(record) => {
              state.referrals.setPayoutModalRecord(record);
              state.referrals.setPayoutModalMode("reject");
            }}
            onInspectStudent={(summary) => state.referrals.setInspectingReferralStudent(summary)}
            onToggleReferralStatus={state.referrals.handleToggleReferralStatus}
            onToast={onToast}
          />
        )}

        {/* Tab 4: Plans, Pricing & UPI Payment Gateway Config */}
        {state.activeTab === "pricing" && (
          <AdminPricingTab
            plans={state.pricing.plans}
            setPlans={state.pricing.setPlans}
            hasPlanChanges={state.pricing.hasPlanChanges}
            setHasPlanChanges={state.pricing.setHasPlanChanges}
            isSavingPlans={state.pricing.isSavingPlans}
            upiReceiverInput={state.pricing.upiReceiverInput}
            setUpiReceiverInput={state.pricing.setUpiReceiverInput}
            merchantNameInput={state.pricing.merchantNameInput}
            setMerchantNameInput={state.pricing.setMerchantNameInput}
            hasUpiChanges={state.pricing.hasUpiChanges}
            setHasUpiChanges={state.pricing.setHasUpiChanges}
            isSavingUpi={state.pricing.isSavingUpi}
            testQrDataUrl={state.pricing.testQrDataUrl}
            testPlanId={state.pricing.testPlanId}
            setTestPlanId={state.pricing.setTestPlanId}
            copiedUpi={state.pricing.copiedUpi}
            onCopyUpi={state.pricing.handleCopyUpi}
            onSaveAllPlans={state.pricing.handleSaveAllPlans}
            onResetPlans={state.pricing.handleResetPlans}
            onSaveUpiConfig={state.pricing.handleSaveUpiConfig}
            onResetUpiConfig={state.pricing.handleResetUpiConfig}
            isBootcampHidden={Boolean(state.pricing.upiConfig?.isBootcampHidden)}
            onToggleBootcampHidden={state.pricing.handleToggleBootcampHidden}
            onToast={onToast}
          />
        )}

        {/* Tab 5: Financial Ledger & Audit */}
        {state.activeTab === "audit" && (
          <AdminAuditTab
            totalVerifiedRevenue={state.students.totalVerifiedRevenue}
            pendingRevenue={state.students.pendingRevenue}
            activeProCount={state.students.activeProCount}
            mergedStudents={state.students.mergedStudents}
            averageOrderValue={state.students.averageOrderValue}
            pendingUtrCount={state.students.pendingUtrCount}
            isSyncingCloud={state.pricing.isSyncingCloud}
            cloudSyncStatus={state.pricing.cloudSyncStatus}
            studentSubscriptions={state.students.studentSubscriptions}
            onSyncWithCloud={state.pricing.handleSyncWithCloud}
            onExportAudit={state.students.handleExportAudit}
            onCopyUtr={state.students.handleCopyUtr}
            onOpenReceipt={(sub) => state.students.setReceiptModalSub(sub)}
            onQuickApprove={state.students.handleQuickApprove}
          />
        )}

        {/* Tab 6: Analytics & Insights */}
        {state.activeTab === "analytics" && (
          <AdminAnalyticsTab students={state.students.mergedStudents} />
        )}

        {/* Tab 7: Multi-Admin Access Control */}
        {state.activeTab === "access" && (
          <AdminAccessTab
            adminList={state.adminList}
            newAdminEmail={state.newAdminEmail}
            setNewAdminEmail={state.setNewAdminEmail}
            onAddAdmin={state.handleAddAdmin}
            onRemoveAdmin={state.handleRemoveAdmin}
          />
        )}

        {/* Tab 8: Engine & Infrastructure Specs */}
        {state.activeTab === "specs" && <AdminSpecsTab />}

        {/* Tab 9: Question & Diagram Studio */}
        {state.activeTab === "questions" && (
          <AdminQuestionBankTab
            onToast={onToast}
          />
        )}
          </Suspense>
        </AdminTabErrorBoundary>
      </div>

      {/* MODALS */}
      <AdminDashboardModals
        state={state}
        onSwitchToStudentView={onSwitchToStudentView}
        onToast={onToast}
      />
    </div>
  );
};

export default AdminDashboard;
