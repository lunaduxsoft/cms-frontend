import React, {
  createContext,
  useContext,
  useCallback,
  ReactNode,
  useEffect,
} from "react";
import { useGetCaseCountQuery } from "@/store/case-management/caseManagementApiSlice";
import { useGetNotificationsCountQuery as useGetNotificationsCountQueryGeneral } from "@/store/general/notificationsApiSlice";
import { useGetRequestCountQuery } from "@/store/request-management/requestManagementApiSlice";
import { usePermissions } from "@/routes/context/PermissionContext";
import { actionPermissions } from "@/routes/constants/permissionRouteMapping";

interface CountContextType {
  caseCount: any;
  notificationsCount: number;
  requestCount: Record<string, number>;
  refreshCaseCount: () => void;
  refreshNotificationsCount: () => void;
  refreshAllCounts: () => void;
  refreshRequestCount: () => void;
  isLoadingCaseCount: boolean;
  isLoadingNotificationsCount: boolean;
  isLoadingRequestCount: boolean;
}

const CountContext = createContext<CountContextType | undefined>(undefined);

interface CountProviderProps {
  children: ReactNode;
}

export const CountProvider: React.FC<CountProviderProps> = ({ children }) => {
  const { hasPermission } = usePermissions();
  const canFetchReqeust = hasPermission([
    actionPermissions.VIEW_SUBMISSIONS,
    actionPermissions.VIEW_ALL_APPROVALS,
    actionPermissions.VIEW_MY_APPROVALS,
    actionPermissions.VIEW_ALL_REQUESTS,
  ]);

  // Use refetch instead of polling for better control
  const {
    data: caseCountResponse,
    refetch: refetchCaseCount,
    isLoading: isLoadingCaseCount,
  } = useGetCaseCountQuery(undefined, {
    pollingInterval: 0, // Disable polling
  });

  const {
    data: notificationCountResponse,
    refetch: refetchNotificationsCount,
    isLoading: isLoadingNotificationsCount,
  } = useGetNotificationsCountQueryGeneral(undefined, {
    pollingInterval: 0, // Disable polling
  });

  const {
    data: requestCountResponse,
    refetch: refetchRequestCount,
    isLoading: isLoadingRequestCount,
  } = useGetRequestCountQuery(undefined, {
    pollingInterval: 0,
    skip: !canFetchReqeust,
  });

  const caseCount = caseCountResponse?.data;
  const notificationsCount = notificationCountResponse?.data?.notReadCount || 0;
  const requestCount = (requestCountResponse?.data ?? {}) as Record<
    string,
    number
  >;

  const refreshCaseCount = useCallback(() => {
    refetchCaseCount();
  }, [refetchCaseCount]);

  const refreshNotificationsCount = useCallback(() => {
    refetchNotificationsCount();
  }, [refetchNotificationsCount]);

  const refreshRequestCount = useCallback(() => {
    if (canFetchReqeust) {
      refetchRequestCount();
    }
  }, [canFetchReqeust, refetchRequestCount]);

  const refreshAllCounts = useCallback(() => {
    refetchCaseCount();
    refetchNotificationsCount();
    if (canFetchReqeust) {
      refetchRequestCount();
    }
  }, [
    refetchCaseCount,
    refetchNotificationsCount,
    refetchRequestCount,
    canFetchReqeust,
  ]);

  useEffect(() => {
    const interval = setInterval(() => {
      refreshAllCounts();
      if (canFetchReqeust) refreshRequestCount();
    }, 60000);

    return () => clearInterval(interval);
  }, [refreshAllCounts, refreshRequestCount, canFetchReqeust]);

  const value: CountContextType = {
    caseCount,
    notificationsCount,
    requestCount,
    refreshCaseCount,
    refreshNotificationsCount,
    refreshRequestCount,
    refreshAllCounts,
    isLoadingCaseCount,
    isLoadingNotificationsCount,
    isLoadingRequestCount,
  };

  return (
    <CountContext.Provider value={value}>{children}</CountContext.Provider>
  );
};

export const useCountContext = (): CountContextType => {
  const context = useContext(CountContext);
  if (context === undefined) {
    throw new Error("useCountContext must be used within a CountProvider");
  }
  return context;
};
