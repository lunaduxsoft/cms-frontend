import { useCallback, useState } from "react";
import { useDebounce } from "use-debounce";
import { PaginationState } from "@tanstack/react-table";
import {
  useGetProductTypesQuery,
  useToggleProductTypeStatusMutation,
} from "@/store/workspace_settings/customisation/productTypesSlice";
import { handleError } from "@/utils/shared.utils";
import { DEBOUNCE_DELAY } from "@/data/constants/shared.constants";
import { toastApi } from "@/components/toast/ToastProvider";

export const useProductTypes = () => {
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
  } = useGetProductTypesQuery({
    page: pagination.pageIndex + 1,
    limit: pagination.pageSize,
    search: debouncedSearch,
  });

  const [toggleStatusMutation, { isLoading: isMutationLoading }] =
    useToggleProductTypeStatusMutation();

  const handleSearchInputChange = useCallback((query: string) => {
    setSearchInput(query);
    setPagination((prev) => ({ ...prev, pageIndex: 0 }));
  }, []);

  const toggleProductTypeStatus = useCallback(
    async (productTypeId: string) => {
      try {
        await toggleStatusMutation({ ids: [productTypeId] }).unwrap();
        toastApi.success("Status updated successfully");
        return true;
      } catch (err) {
        handleError(err);
        return false;
      }
    },
    [toggleStatusMutation]
  );

  const productTypes = data?.data ?? [];
  const paginationInfo = data?.pagination;
  const isLoading = isQueryLoading || isFetching || isMutationLoading;

  return {
    productTypes,
    isLoading,
    error,
    refetch,
    searchInput,
    pagination,
    setPagination,
    paginationInfo,
    handleSearchInputChange,
    toggleProductTypeStatus,
  };
};
