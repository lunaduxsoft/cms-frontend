import { useCallback, useEffect, useRef, useState } from "react";
import { PaginationState } from "@tanstack/react-table";
import {
  Notification,
  useGetNotificationsQuery,
  useMarkNotificationsAsReadMutation,
} from "@/store/general/notificationsApiSlice";
import { useLocation } from "react-router-dom";

export const useNotifications = () => {
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });
  const processedRecipientIds = useRef(new Set<string>());
  const location = useLocation();
  const hasVisited = useRef(false);

  const {
    data: notificationsResponse,
    isLoading: isLoadingNotifications,
    isError,
    isFetching,
    refetch,
  } = useGetNotificationsQuery({
    page: pagination.pageIndex + 1,
    limit: pagination.pageSize,
  });

  const [markNotifications] = useMarkNotificationsAsReadMutation();

  const notifications: Notification[] = notificationsResponse?.data ?? [];
  const pageCount = notificationsResponse?.pagination?.totalPages ?? 0;
  const totalRecords = notificationsResponse?.pagination?.totalRecords ?? 0;

  const markAsRead = useCallback(
    async (recepientIds: string[]) => {
      if (recepientIds.length === 0) return;
      try {
        await markNotifications({ recepientIds }).unwrap();
        return true;
      } catch (err: any) {
        console.error("Failed to mark notifications as read:", err);
        return false;
      }
    },
    [markNotifications]
  );

  useEffect(() => {
    processedRecipientIds.current.clear();
  }, [pagination.pageIndex]);

  useEffect(() => {
    if (!hasVisited.current) {
      hasVisited.current = true;
      return;
    }

    if (notificationsResponse?.data && !isFetching) {
      const unreadIds = notificationsResponse.data
        .map((n) => n.system_notification_recepient?.[0])
        .filter((r) => r && !r.read_at)
        .map((r) => r!.id);

      const idsToMark = unreadIds.filter(
        (id) => !processedRecipientIds.current.has(id)
      );

      if (idsToMark.length > 0) {
        idsToMark.forEach((id) => processedRecipientIds.current.add(id));
        markAsRead(idsToMark);
      }
    }
  }, [location, notificationsResponse, isFetching, markAsRead]);
  return {
    notifications,
    isLoadingNotifications,
    isError,
    isFetching,
    pagination,
    setPagination,
    pageCount,
    totalRecords,
    refetch,
  };
};
