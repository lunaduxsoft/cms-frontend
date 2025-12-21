import { useCallback, useState } from "react";
import { useDebounce } from "use-debounce";
import { PaginationState } from "@tanstack/react-table";
import {
  useGetRolesQuery,
  useToggleRolesStatusMutation,
} from "@/store/workspace_settings/team/rolesApiSlice";
import { DEBOUNCE_DELAY } from "@/data/constants/shared.constants";
import { Role } from "../types/roles.types";
import { toastApi } from "@/components/toast/ToastProvider";

export const useRoles = () => {
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch] = useDebounce(searchInput, DEBOUNCE_DELAY);
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });

  const {
    data: rolesResponse,
    isLoading: isLoadingRoles,
    refetch,
  } = useGetRolesQuery({
    page: pagination.pageIndex + 1,
    limit: pagination.pageSize,
    search: debouncedSearch || undefined,
  });

  const [toggleRole] = useToggleRolesStatusMutation();

  const roles: Role[] = rolesResponse?.data ?? [];
  const pageCount = rolesResponse?.pagination?.totalPages ?? -1;
  const totalRecords = rolesResponse?.pagination?.totalRecords ?? 0;

  const handleSearchInputChange = useCallback((query: string) => {
    setSearchInput(query);
  }, []);

  const toggleRoleStatus = useCallback(
    async (roleId: string) => {
      try {
        await toggleRole({ ids: [roleId] }).unwrap();
        toastApi.success("Status updated successfully");
        return true;
      } catch (err: any) {
        toastApi.error(err?.message || "Failed to update status");
        return false;
      }
    },
    [toggleRole]
  );

  return {
    roles,
    isLoadingRoles,
    searchInput,
    pagination,
    setPagination,
    pageCount,
    totalRecords,
    handleSearchInputChange,
    toggleRoleStatus,
    refetch,
  };
};
