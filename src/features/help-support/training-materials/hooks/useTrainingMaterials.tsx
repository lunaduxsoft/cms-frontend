import { useCallback, useState } from "react";
import { useDebounce } from "use-debounce";
import { PaginationState } from "@tanstack/react-table";
import { handleError } from "@/utils/shared.utils";
import { DEBOUNCE_DELAY } from "@/data/constants/shared.constants";
import { toastApi } from "@/components/toast/ToastProvider";
import {
  useGetTrainingMaterialsQuery,
  useToggleTrainingMaterialStatusMutation,
} from "@/store/workspace_settings/training-materials/trainingMaterialsApiSlice";

export const useTrainingMaterials = () => {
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
  } = useGetTrainingMaterialsQuery({
    page: pagination.pageIndex + 1,
    limit: pagination.pageSize,
    search: debouncedSearch,
  });

  const [toggleStatusMutation, { isLoading: isMutationLoading }] =
    useToggleTrainingMaterialStatusMutation();

  const handleSearchInputChange = useCallback((query: string) => {
    setSearchInput(query);
    setPagination((prev) => ({ ...prev, pageIndex: 0 }));
  }, []);

  const toggleTrainingMaterialStatus = useCallback(
    async (id: string) => {
      try {
        await toggleStatusMutation({ ids: [id] }).unwrap();
        toastApi.success("Status updated successfully");
        return true;
      } catch (err) {
        handleError(err);
        return false;
      }
    },
    [toggleStatusMutation]
  );

  const trainingMaterials = data?.data ?? [];
  const paginationInfo = data?.pagination;
  const isLoading = isQueryLoading || isFetching || isMutationLoading;

  return {
    trainingMaterials,
    isLoading,
    error,
    refetch,
    searchInput,
    pagination,
    setPagination,
    paginationInfo,
    handleSearchInputChange,
    toggleTrainingMaterialStatus,
  };
};
