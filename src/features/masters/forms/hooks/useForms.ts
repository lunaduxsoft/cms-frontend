import { useCallback, useState } from "react";
import { useDebounce } from "use-debounce";
import { PaginationState } from "@tanstack/react-table";
import {
  useGetFormsQuery,
  useToggleFormStatusMutation,
} from "@/store/workspace_settings/form-fields/formsApiSlice";
import { handleError } from "@/utils/shared.utils";
import { DEBOUNCE_DELAY } from "@/data/constants/shared.constants";
import { toastApi } from "@/components/toast/ToastProvider";
import { ProductKey } from "@/data/enums/shared.enums";

export const useForms = () => {
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch] = useDebounce(searchInput, DEBOUNCE_DELAY);
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });

  const [activeTab, setActiveTab] = useState<ProductKey>(
    ProductKey.FRAUD_SENTINEL
  );

  const {
    data,
    error,
    isLoading: isQueryLoading,
    isFetching,
    refetch,
  } = useGetFormsQuery({
    page: pagination.pageIndex + 1,
    limit: pagination.pageSize,
    search: debouncedSearch,
    filter: activeTab,
    formType: "FORM",
  });

  const [toggleStatusMutation, { isLoading: isMutationLoading }] =
    useToggleFormStatusMutation();

  const handleSearchInputChange = useCallback((query: string) => {
    setSearchInput(query);
    setPagination((prev) => ({ ...prev, pageIndex: 0 }));
  }, []);

  const toggleFormStatus = useCallback(
    async (formId: string) => {
      try {
        await toggleStatusMutation({ ids: [formId] }).unwrap();
        toastApi.success("Status updated successfully");
        return true;
      } catch (err) {
        handleError(err);
        return false;
      }
    },
    [toggleStatusMutation]
  );

  const forms = data?.data ?? [];
  const paginationInfo = data?.pagination;
  const isLoading = isQueryLoading || isFetching || isMutationLoading;

  return {
    forms,
    isLoading,
    error,
    refetch,
    searchInput,
    pagination,
    setPagination,
    paginationInfo,
    activeTab,
    setActiveTab,
    handleSearchInputChange,
    toggleFormStatus,
  };
};
