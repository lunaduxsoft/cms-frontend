import { useCallback, useState } from "react";
import { useDebounce } from "use-debounce";
import {
  useGetDepartmentGroupsQuery,
  useToggleDepartmentGroupStatusMutation,
} from "@/store/workspace_settings/team/departmentGroupSlice";
import { handleError } from "@/utils/shared.utils";
import type { PaginationState } from "@tanstack/react-table";
import { DEBOUNCE_DELAY } from "@/data/constants/shared.constants";
import { toastApi } from "@/components/toast/ToastProvider";

export const useDepartmentGroups = () => {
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
  } = useGetDepartmentGroupsQuery({
    page: pagination.pageIndex + 1,
    limit: pagination.pageSize,
    search: debouncedSearch,
  });

  const [toggleStatusMutation, { isLoading: isMutationLoading }] =
    useToggleDepartmentGroupStatusMutation();

  const handleSearchInputChange = useCallback((query: string) => {
    setSearchInput(query);
    setPagination((prev) => ({ ...prev, pageIndex: 0 }));
  }, []);

  const toggleGroupStatus = useCallback(
    async (groupId: string) => {
      try {
        await toggleStatusMutation({ ids: [groupId] }).unwrap();
        toastApi.success("Status updated successfully");
        return true;
      } catch (err) {
        handleError(err);
        return false;
      }
    },
    [toggleStatusMutation]
  );

  const departmentGroups = data?.data ?? [];
  const paginationInfo = data?.pagination;
  const isLoading = isQueryLoading || isFetching || isMutationLoading;

  return {
    departmentGroups,
    isLoading,
    error,
    refetch,
    searchInput,
    pagination,
    setPagination,
    paginationInfo,
    handleSearchInputChange,
    toggleGroupStatus,
  };
};
