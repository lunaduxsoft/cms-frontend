import { useState, useMemo } from "react";
import { useDebounce } from "use-debounce";
import { PaginationState } from "@tanstack/react-table";
import {
  useGetEmailLogsQuery,
  useGetEmailLogQuery,
} from "@/store/workspace_settings/email/emailTemplatesApiSlice";
import { usePermissions } from "@/routes/context/PermissionContext";
import { actionPermissions } from "@/routes/constants/permissionRouteMapping";

const DEBOUNCE_DELAY = 500;

export const useEmailLogs = () => {
  const { hasPermission } = usePermissions();

  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [selectedLogId, setSelectedLogId] = useState<string | null>(null);
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch] = useDebounce(searchInput, DEBOUNCE_DELAY);
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });

  const {
    data: emailLogsResponse,
    isLoading: isLogsLoading,
    error: logsError,
  } = useGetEmailLogsQuery({
    page: pagination.pageIndex + 1,
    limit: pagination.pageSize,
    search: debouncedSearch || undefined,
  });

  const canWrite = hasPermission(actionPermissions.VIEW_EMAIL_LOGS);
  const { data: emailLogDetailResponse, isLoading: isDetailLoading } =
    useGetEmailLogQuery(selectedLogId!, {
      skip: !selectedLogId,
    });

  const emailLogs = useMemo(
    () => emailLogsResponse?.data ?? [],
    [emailLogsResponse]
  );
  const totalRecords = emailLogsResponse?.pagination?.totalRecords ?? 0;
  const pageCount = emailLogsResponse?.pagination?.totalPages ?? -1;
  const selectedLogDetail = emailLogDetailResponse?.data;

  const handleSearchChange = (value: string) => {
    setSearchInput(value);
    setPagination((prev) => ({ ...prev, pageIndex: 0 }));
  };

  const handleViewLog = (logId: string) => {
    setSelectedLogId(logId);
    setIsSheetOpen(true);
  };

  const handleCloseSheet = () => {
    setIsSheetOpen(false);
    setSelectedLogId(null);
  };

  return {
    isSheetOpen,
    selectedLogId,
    searchInput,
    pagination,
    emailLogs,
    totalRecords,
    pageCount,
    selectedLogDetail,
    isLogsLoading,
    isDetailLoading,
    logsError,
    canWrite,

    setPagination,
    handleSearchChange,
    handleViewLog,
    handleCloseSheet,
  };
};
