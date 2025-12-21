import { useState, useRef, useEffect, useMemo, useCallback } from "react";
import { useSearchParams } from "react-router-dom";
import { useDebounce } from "use-debounce";
import { PaginationState } from "@tanstack/react-table";

import { handleError, handleFetchError } from "@/utils/shared.utils";
import { statusFilter as StatusFilterType } from "@/data/interfaces/shared.interface";
import { IFormRules } from "@/data/interfaces/form-rules.interface";
import {
  useGetFormRuleQuery,
  useGetFormRulesQuery,
  useReorderFormRulesMutation,
  useToggleFormRuleStatusMutation,
} from "@/store/workspace_settings/automation/formRulesApiSlice";
import { usePermissions } from "@/routes/context/PermissionContext";
import { actionPermissions } from "@/routes/constants/permissionRouteMapping";
import { toastApi } from "@/components/toast/ToastProvider";

const DEBOUNCE_DELAY = 500;

/**
 * Hook to manage the business logic for the Form Rules page.
 */
export const useFormRules = () => {
  const { hasPermission } = usePermissions();
  const [searchParams, setSearchParams] = useSearchParams();

  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch] = useDebounce(searchInput, DEBOUNCE_DELAY);
  const [statusFilter, setStatusFilter] = useState<StatusFilterType>("all");
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });

  const [displayedFormRules, setDisplayedFormRules] = useState<IFormRules[]>(
    []
  );
  const [ruleToEdit, setRuleToEdit] = useState<IFormRules | null>(null);
  const [draggedItemIndex, setDraggedItemIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);
  const draggedNode = useRef<HTMLElement | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [formRuleToToggle, setFormRuleToToggle] = useState<any | null>(null);
  const modalParam = searchParams.get("modal");
  const ruleId = searchParams.get("id");
  const isModalOpen = modalParam === "open";

  const canWrite = hasPermission(actionPermissions.MANAGE_FORM_RULES);

  const {
    data: formRulesResponse,
    isLoading: isLoadingFormRules,
    isFetching: isFetchingFormRules,
    error: formRulesError,
  } = useGetFormRulesQuery({
    page: pagination.pageIndex + 1,
    limit: pagination.pageSize,
    search: debouncedSearch || undefined,
  });

  const { data: formRuleResponse, isFetching: isFetchingRuleDetails } =
    useGetFormRuleQuery(ruleId!, {
      skip: !ruleId,
    });

  const [reorderFormRules] = useReorderFormRulesMutation();
  const [toggleWorkflowStatus] = useToggleFormRuleStatusMutation();
  const formRules: IFormRules[] = formRulesResponse?.data ?? [];
  const totalRecords = formRulesResponse?.pagination?.totalRecords ?? 0;
  const pageCount = formRulesResponse?.pagination?.totalPages ?? -1;

  useEffect(() => {
    if (formRuleResponse?.data) {
      setRuleToEdit(formRuleResponse.data);
    }
  }, [formRuleResponse]);

  useEffect(() => {
    if (
      formRules &&
      JSON.stringify(formRules) !== JSON.stringify(displayedFormRules)
    ) {
      const sortedFormRules = [...formRules].sort(
        (a, b) =>
          (a.sequence_order ?? Infinity) - (b.sequence_order ?? Infinity)
      );
      setDisplayedFormRules(sortedFormRules);
    }
  }, [formRules]);

  useEffect(() => {
    if (debouncedSearch !== undefined) {
      setPagination((prev) => ({ ...prev, pageIndex: 0 }));
    }
  }, [debouncedSearch]);

  useEffect(() => {
    if (formRulesError) {
      handleFetchError(formRulesError);
    }
  }, [formRulesError]);

  const filteredAndSortedRules = useMemo(() => {
    return displayedFormRules.filter((rule) => {
      if (statusFilter === "active") return rule.is_active;
      if (statusFilter === "inactive") return !rule.is_active;
      return true;
    });
  }, [displayedFormRules, statusFilter]);

  const openCreateModal = () => {
    setRuleToEdit(null);
    setSearchParams({ modal: "open" });
  };

  const closeModal = () => {
    setRuleToEdit(null);
    setSearchParams({});
  };

  const openEditModal = (data: IFormRules) => {
    setSearchParams({ modal: "open", id: String(data.id) });
  };

  const handleToggleStatusClick = useCallback((data: any) => {
    setFormRuleToToggle(data);
    setIsConfirmModalOpen(true);
  }, []);

  const handleConfirmToggle = useCallback(async () => {
    if (!formRuleToToggle) return;
    setIsSubmitting(true);
    try {
      const response = await toggleWorkflowStatus({
        ids: [String(formRuleToToggle.id)],
      }).unwrap();
      toastApi.success(
        response?.message || "Workflow status updated successfully."
      );
    } catch (error) {
      handleError(error);
    } finally {
      setIsSubmitting(false);
      setIsConfirmModalOpen(false);
      setFormRuleToToggle(null);
    }
  }, [formRuleToToggle]);

  const resetDragState = () => {
    setDraggedItemIndex(null);
    draggedNode.current = null;
    document
      .querySelectorAll(".dragging-item, .drag-over-active")
      .forEach((el) =>
        el.classList.remove("dragging-item", "drag-over-active")
      );
  };

  const handleDragStart = (e: React.DragEvent<HTMLElement>, index: number) => {
    setDraggedItemIndex(index);
    draggedNode.current = e.currentTarget;
    e.dataTransfer.effectAllowed = "move";
    setTimeout(() => e.currentTarget.classList.add("dragging-item"), 0);
  };

  const handleDragOver = (e: React.DragEvent<HTMLElement>, index: number) => {
    e.preventDefault();
    if (index !== draggedItemIndex) {
      setDragOverIndex(index);
    }
  };

  const handleDrop = async (
    e: React.DragEvent<HTMLElement>,
    droppedOnIndex: number
  ) => {
    e.preventDefault();
    if (draggedItemIndex === null || draggedItemIndex === droppedOnIndex) {
      resetDragState();
      return;
    }

    const reorderedList = [...displayedFormRules];
    const [draggedItem] = reorderedList.splice(draggedItemIndex, 1);
    reorderedList.splice(droppedOnIndex, 0, draggedItem);
    setDisplayedFormRules(reorderedList);

    const payload = {
      id: String(draggedItem.id),
      sequence_order: droppedOnIndex + 1,
    };
    setIsSubmitting(true);
    try {
      await reorderFormRules(payload).unwrap();
      toastApi.success("Form Rule order updated successfully!");
    } catch (error) {
      handleError(error);
      setDisplayedFormRules(
        [...formRules].sort(
          (a, b) =>
            (a.sequence_order ?? Infinity) - (b.sequence_order ?? Infinity)
        )
      );
    } finally {
      setIsSubmitting(false);
      resetDragState();
    }
  };

  const handleDragEnd = () => {
    setDraggedItemIndex(null);
    setDragOverIndex(null);
  };

  const getActivityFilterText = (filter: StatusFilterType): string => {
    const map: Record<StatusFilterType, string> = {
      all: "All",
      active: "Active",
      inactive: "Inactive",
    };
    return map[filter] ?? "All";
  };

  return {
    isSubmitting,
    isLoading: isLoadingFormRules && displayedFormRules.length === 0,
    isFetching: isFetchingFormRules,
    filteredAndSortedRules,
    totalRecords,
    pageCount,
    canWrite,
    isModalOpen,
    ruleToEdit,
    searchInput,
    statusFilter,
    pagination,
    draggedItemIndex,
    dragOverIndex,
    isFetchingRuleDetails,
    ruleId,
    isConfirmModalOpen,
    formRuleToToggle,
    setIsConfirmModalOpen,
    handleConfirmToggle,
    handleToggleStatusClick,
    setSearchInput,
    setStatusFilter,
    setPagination,
    openCreateModal,
    openEditModal,
    closeModal,
    getActivityFilterText,
    handleDragStart,
    handleDragOver,
    handleDrop,
    handleDragEnd,
  };
};
