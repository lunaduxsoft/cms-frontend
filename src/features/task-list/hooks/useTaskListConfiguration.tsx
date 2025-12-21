import { useCallback, useState } from "react";
import { useDebounce } from "use-debounce";
import { PaginationState } from "@tanstack/react-table";
import {
  useGetTaskListConfigsQuery,
  useToggleTaskListConfigStatusMutation,
} from "@/store/workspace_settings/modules/taskListModuleApiSlice";
import { handleError } from "@/utils/shared.utils";
import { DEBOUNCE_DELAY } from "@/data/constants/shared.constants";
import { toastApi } from "@/components/toast/ToastProvider";

export const useTaskListConfig = () => {
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch] = useDebounce(searchInput, DEBOUNCE_DELAY);

  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });

  const {
    data,
    error,
    isLoading: isQueryLoading,
    isFetching,
    refetch,
  } = useGetTaskListConfigsQuery({
    page: pagination.pageIndex + 1,
    limit: pagination.pageSize,
    search: debouncedSearch,
  });

  const [toggleStatusMutation, { isLoading: isMutationLoading }] =
    useToggleTaskListConfigStatusMutation();

  const handleSearchInputChange = useCallback((query: string) => {
    setSearchInput(query);
    setPagination((prev) => ({ ...prev, pageIndex: 0 }));
  }, []);

  const toggleTaskListConfigStatus = useCallback(
    async (configId: string) => {
      try {
        await toggleStatusMutation({ ids: [configId] }).unwrap();
        toastApi.success("Status updated successfully");
        return true;
      } catch (err) {
        handleError(err);
        return false;
      }
    },
    [toggleStatusMutation]
  );

  const taskListConfigs = data?.data ?? [];
  const paginationInfo = data?.pagination;
  const isLoading = isQueryLoading || isFetching || isMutationLoading;

  return {
    taskListConfigs,
    isLoading,
    error,
    refetch,
    searchInput,
    pagination,
    setPagination,
    paginationInfo,
    handleSearchInputChange,
    toggleTaskListConfigStatus,
  };
};
