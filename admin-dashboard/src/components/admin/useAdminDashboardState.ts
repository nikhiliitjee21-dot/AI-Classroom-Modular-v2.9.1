import React, { useState, useEffect, useCallback, useRef } from "react";
import { signOut } from "firebase/auth";
import { auth } from "../../lib/firebase";
import {
  getAllAdminEmails,
  addAdminEmail,
  removeAdminEmail,
  syncAdminEmailsFromCloud,
} from "../../utils/adminConfig";
import {
  syncSubscriptionSettingsFromCloud,
  syncStudentSubscriptionsFromCloud,
} from "../../utils/subscriptionStore";
import { AdminTabType } from "./types";
import {
  isLocalDevAdminSession,
  isFirestorePermissionError,
  formatFirestoreErrorToast,
} from "../../utils/cloudAuthStatus";
import { useAdminPricingState } from "./hooks/useAdminPricingState";
import { useAdminStudentsState } from "./hooks/useAdminStudentsState";
import { useAdminReferralsState } from "./hooks/useAdminReferralsState";
import { useAdminSuspensionActions } from "./hooks/useAdminSuspensionActions";
import { useAdminDirectMessageActions } from "./hooks/useAdminDirectMessageActions";
import { useAdminRemoteResetActions } from "./hooks/useAdminRemoteResetActions";
import { useAdminBonusGrantActions } from "./hooks/useAdminBonusGrantActions";

function readLocalAdminFallback() {
  try {
    const raw = localStorage.getItem("local_admin_user");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

interface UseAdminDashboardStateProps {
  initialTab?: AdminTabType;
  externalUser?: any;
  onSignOut?: () => Promise<void> | void;
  studentDetails?: {
    name: string;
    grade: string;
    subject: string;
    board?: string;
    mediumOfLearning?: string;
  };
  onToast?: (message: string, type?: "success" | "error" | "info" | "warning") => void;
  onSwitchToStudentView?: (preset?: any) => void;
}

export function useAdminDashboardState({
  initialTab = "overview",
  externalUser,
  onSignOut,
  studentDetails,
  onToast,
}: UseAdminDashboardStateProps) {
  const [activeTab, setActiveTab] = useState<AdminTabType>(initialTab);
  const [currentUser, setCurrentUser] = useState<any>(
    () => externalUser || auth.currentUser || readLocalAdminFallback()
  );
  const [adminList, setAdminList] = useState<string[]>([]);
  const [newAdminEmail, setNewAdminEmail] = useState("");
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [showManualOnboardModal, setShowManualOnboardModal] = useState(false);

  // Cloud Sync Status
  const [isSyncingCloud, setIsSyncingCloud] = useState(false);
  const [cloudSyncStatus, setCloudSyncStatus] = useState<string>("Firestore Real-Time Sync Active");

  useEffect(() => {
    if (externalUser) {
      setCurrentUser(externalUser);
    }
  }, [externalUser]);

  useEffect(() => {
    const unsub = auth.onAuthStateChanged((u) => {
      setCurrentUser(u || externalUser || readLocalAdminFallback());
    });
    return () => unsub();
  }, [externalUser]);

  // Pricing State Hook
  const pricingState = useAdminPricingState(onToast);

  // Students & CRM State Hook
  const studentsState = useAdminStudentsState({
    currentUser,
    studentDetails,
    plans: pricingState.plans,
    onToast,
  });

  // Referrals & Payouts State Hook
  const referralsState = useAdminReferralsState({
    mergedStudents: studentsState.mergedStudents,
    currentUser,
    onToast,
  });

  // Suspension Actions Hook
  const suspensionState = useAdminSuspensionActions(
    currentUser,
    onToast,
    () => studentsState.fetchStudents(false)
  );

  // Direct Message Actions Hook
  const directMessageState = useAdminDirectMessageActions(onToast);

  // Remote Reset Actions Hook
  const remoteResetState = useAdminRemoteResetActions(currentUser, onToast);

  // Bonus Pro Grant Actions Hook
  const bonusGrantState = useAdminBonusGrantActions(onToast, () =>
    studentsState.fetchStudents(false)
  );

  const refreshAdmins = useCallback(() => {
    setAdminList(getAllAdminEmails());
  }, []);

  const {
    setPlans,
    setUpiConfig,
    setUpiReceiverInput,
    setMerchantNameInput,
  } = pricingState;
  const { setStudentSubscriptions, fetchStudents } = studentsState;

  const handleSyncWithCloud = useCallback(async (notify = true) => {
    setIsSyncingCloud(true);
    if (isLocalDevAdminSession(currentUser)) {
      setCloudSyncStatus("Local Dev Mode (Sign in with Google for Cloud Sync)");
      if (notify) {
        onToast?.(
          "Local Dev Mode has no Firebase Auth token — sign in with Google for live Firestore Cloud Sync.",
          "warning"
        );
      }
      setIsSyncingCloud(false);
      return;
    }
    try {
      const [syncedSettings, syncedSubs, syncedAdmins] = await Promise.all([
        syncSubscriptionSettingsFromCloud(),
        syncStudentSubscriptionsFromCloud(),
        syncAdminEmailsFromCloud(),
      ]);
      if (syncedSettings) {
        setPlans(syncedSettings.plans);
        setUpiConfig(syncedSettings.upiConfig);
        setUpiReceiverInput(syncedSettings.upiConfig.receiverUpiId);
        setMerchantNameInput(syncedSettings.upiConfig.merchantName);
      }
      if (syncedSubs) setStudentSubscriptions(syncedSubs);
      if (syncedAdmins?.length) setAdminList(syncedAdmins);
      await fetchStudents(false);
      setCloudSyncStatus("Synced: " + new Date().toLocaleTimeString());
      if (notify) onToast?.("Synchronized plans & subscriptions with Firestore Cloud! ☁️✨", "success");
    } catch (err) {
      console.warn("Cloud sync error:", err);
      setCloudSyncStatus(
        isFirestorePermissionError(err) ? "Blocked: Permission Denied" : "Cloud Sync Failed"
      );
      if (notify) onToast?.(formatFirestoreErrorToast(err, "sync"), "error");
    } finally {
      setIsSyncingCloud(false);
    }
  }, [
    currentUser,
    setPlans,
    setUpiConfig,
    setUpiReceiverInput,
    setMerchantNameInput,
    setStudentSubscriptions,
    fetchStudents,
    onToast,
  ]);

  const didInitRef = useRef(false);
  useEffect(() => {
    if (didInitRef.current) return;
    didInitRef.current = true;
    refreshAdmins();
    fetchStudents(false);
    handleSyncWithCloud(false);
  }, [refreshAdmins, fetchStudents, handleSyncWithCloud]);

  const handleAddAdmin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAdminEmail.trim()) return;
    const res = addAdminEmail(newAdminEmail.trim());
    if (res.success) {
      if (isLocalDevAdminSession(currentUser)) {
        onToast?.(`${res.message} (Saved locally — sign in with Google to sync to Cloud)`, "warning");
      } else {
        onToast?.(res.message, "success");
      }
      setNewAdminEmail("");
      refreshAdmins();
    } else {
      onToast?.(res.message, "error");
    }
  };

  const handleRemoveAdmin = (email: string) => {
    const res = removeAdminEmail(email);
    if (res.success) {
      if (isLocalDevAdminSession(currentUser)) {
        onToast?.(`${res.message} (Saved locally — sign in with Google to sync to Cloud)`, "warning");
      } else {
        onToast?.(res.message, "info");
      }
      refreshAdmins();
    } else {
      onToast?.(res.message, "error");
    }
  };

  const handleManualRefresh = () => {
    setIsRefreshing(true);
    refreshAdmins();
    studentsState.fetchStudents(true);
    setTimeout(() => setIsRefreshing(false), 450);
  };

  const handleLogout = async () => {
    try {
      try {
        localStorage.removeItem("local_admin_user");
      } catch (_) {}
      if (onSignOut) {
        await onSignOut();
      } else {
        await signOut(auth);
        onToast?.("Admin logged out successfully 👋", "info");
      }
    } catch (err) {
      console.error("Logout error:", err);
    }
  };

  return {
    activeTab,
    setActiveTab,
    currentUser,
    adminList,
    newAdminEmail,
    setNewAdminEmail,
    isRefreshing,
    showManualOnboardModal,
    setShowManualOnboardModal,
    pricing: {
      ...pricingState,
      isSyncingCloud,
      cloudSyncStatus,
      handleSyncWithCloud,
    },
    students: studentsState,
    referrals: referralsState,
    suspension: suspensionState,
    directMessage: directMessageState,
    remoteReset: remoteResetState,
    bonusGrant: bonusGrantState,
    refreshAdmins,
    handleAddAdmin,
    handleRemoveAdmin,
    handleManualRefresh,
    handleLogout,
  };
}

export type AdminDashboardState = ReturnType<typeof useAdminDashboardState>;
