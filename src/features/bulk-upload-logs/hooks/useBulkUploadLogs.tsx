import { useState, useCallback } from "react";
import { useDebounce } from "use-debounce";
import { PaginationState } from "@tanstack/react-table";
import {
  useGetBulkUploadLogsQuery,
  useGetBulkUploadLogDetailQuery,
} from "@/store/general/bulkUploadLogsApiSlice";

export const useBulkUploadLogs = (
  entityType: string,
  formId: string,
  shouldFetch: boolean
) => {
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch] = useDebounce(searchInput, 300);
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });
  const [selectedLogId, setSelectedLogId] = useState<string | null>(null);

  const { data, isLoading, refetch } = useGetBulkUploadLogsQuery(
    {
      entityType,
      formId,
      page: pagination.pageIndex + 1,
      pageSize: pagination.pageSize,
      search: debouncedSearch,
    },
    { skip: !shouldFetch || !entityType }
  );

  const paginationInfo = data?.pagination;
  const { data: logDetail, isLoading: logDetailLoading } =
    useGetBulkUploadLogDetailQuery(selectedLogId!, {
      skip: !selectedLogId,
    });

  const handleSearchInputChange = useCallback((query: string) => {
    setSearchInput(query);
    setPagination((prev) => ({ ...prev, pageIndex: 0 }));
  }, []);

  return {
    logs: data?.data || [],
    logDetail,
    isLoading,
    logDetailLoading,
    pagination,
    paginationInfo,
    setPagination,
    selectedLogId,
    setSelectedLogId,
    searchInput,
    handleSearchInputChange,
    refetch,
  };
};
