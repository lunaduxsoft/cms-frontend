import React, {
  useState,
  useRef,
  useEffect,
  useMemo,
  useCallback,
} from "react";
import { useSearchParams } from "react-router-dom";
import { useDebounce } from "use-debounce";
import { handleError } from "@/utils/shared.utils";
import { DEBOUNCE_DELAY } from "@/data/constants/shared.constants";
import {
  useGetCreationRulesQuery,
  useReorderCreationRuleMutation,
  useToggleCreationRuleStatusMutation,
  useGetUpdateRulesQuery,
  useReorderUpdateRuleMutation,
  useToggleUpdateRuleStatusMutation,
  useGetTimeTriggerRulesQuery,
  useReorderTimeTriggerRuleMutation,
  useToggleTimeTriggerRuleStatusMutation,
} from "@/store/workspace_settings/automation/case-workflow/caseWorkflowApiSlice";
import { usePermissions } from "@/routes/context/PermissionContext";
import { actionPermissions } from "@/routes/constants/permissionRouteMapping";
import { toastApi } from "@/components/toast/ToastProvider";

export interface Workflow {
  id: string;
  name: string;
  description: string;
  is_active: boolean;
  sequence_order: number;
}

const DEFAULT_PAGE_SIZE = 10;

export const useCaseWorkflowLogic = () => {
  const { hasPermission } = usePermissions();
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch] = useDebounce(searchInput, DEBOUNCE_DELAY);
  const [searchParams, setSearchParams] = useSearchParams();
  const [displayedWorkflows, setDisplayedWorkflows] = useState<Workflow[]>([]);
  const [draggedItemIndex, setDraggedItemIndex] = useState<number | null>(null);
  const [draggedOverIndex, setDraggedOverIndex] = useState<number | null>(null);
  const draggedNode = useRef<HTMLElement | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [workflowToToggle, setWorkflowToToggle] = useState<Workflow | null>(
    null
  );
  const [pagination, setPagination] = useState({
    pageIndex: 0,
    pageSize: DEFAULT_PAGE_SIZE,
  });
  const didSetDefaultTab = useRef(false);

  const canWrite = hasPermission(actionPermissions.MANAGE_CASE_WORKFLOW);
  const activeMainTab = searchParams.get("mainTab") || "Creation Rules";
  const action = searchParams.get("action");
  const id = searchParams.get("id");

  const creationRulesQuery = useGetCreationRulesQuery(
    {
      page: pagination.pageIndex + 1,
      limit: pagination.pageSize,
      search: debouncedSearch || undefined,
    },
    { skip: activeMainTab !== "Creation Rules" }
  );

  const updateRulesQuery = useGetUpdateRulesQuery(
    {
      page: pagination.pageIndex + 1,
      limit: pagination.pageSize,
      search: debouncedSearch || undefined,
    },
    { skip: activeMainTab !== "Update Rules" }
  );

  const timeTriggerRulesQuery = useGetTimeTriggerRulesQuery(
    {
      page: pagination.pageIndex + 1,
      limit: pagination.pageSize,
      search: debouncedSearch || undefined,
    },
    { skip: activeMainTab !== "Time Trigger Rules" }
  );

  const {
    data: response,
    isLoading,
    refetch,
  } = useMemo(() => {
    switch (activeMainTab) {
      case "Creation Rules":
        return creationRulesQuery;
      case "Update Rules":
        return updateRulesQuery;
      case "Time Trigger Rules":
        return timeTriggerRulesQuery;
      default:
        return { data: null, isLoading: true, refetch: () => {} };
    }
  }, [
    activeMainTab,
    creationRulesQuery,
    updateRulesQuery,
    timeTriggerRulesQuery,
  ]);

  const [reorderCreationRule] = useReorderCreationRuleMutation();
  const [toggleCreationRuleStatus] = useToggleCreationRuleStatusMutation();
  const [reorderUpdateRule] = useReorderUpdateRuleMutation();
  const [toggleUpdateRuleStatus] = useToggleUpdateRuleStatusMutation();
  const [reorderTimeTriggerRule] = useReorderTimeTriggerRuleMutation();
  const [toggleTimeTriggerRuleStatus] =
    useToggleTimeTriggerRuleStatusMutation();

  const workflows: Workflow[] = response?.data || [];
  const paginationInfo = response?.pagination ?? {
    totalRecords: 0,
    totalPages: 1,
    limit: DEFAULT_PAGE_SIZE,
    currentPage: 1,
  };
  const pageCount = paginationInfo?.totalPages ?? 1;
  const totalRecords = paginationInfo?.totalRecords ?? 0;

  useEffect(() => {
    if (didSetDefaultTab.current) return;
    if (!searchParams.get("mainTab")) {
      const newParams = new URLSearchParams(searchParams);
      newParams.set("mainTab", "Creation Rules");
      setSearchParams(newParams);
      didSetDefaultTab.current = true;
    }
  }, [searchParams, setSearchParams]);

  useEffect(() => {
    setDisplayedWorkflows(
      [...workflows].sort(
        (a, b) =>
          (a.sequence_order ?? Infinity) - (b.sequence_order ?? Infinity)
      )
    );
  }, [JSON.stringify(workflows)]);

  useEffect(() => {
    if (pagination.pageIndex + 1 > pageCount && pageCount > 0) {
      setPagination((prev) => ({
        ...prev,
        pageIndex: Math.max(0, pageCount - 1),
      }));
    }
  }, [pageCount, pagination.pageIndex]);

  const handleTabChange = useCallback(
    (tab: string) => {
      const newParams = new URLSearchParams(searchParams);
      newParams.set("mainTab", tab);
      setSearchParams(newParams);
      setPagination({ pageIndex: 0, pageSize: DEFAULT_PAGE_SIZE });
      setSearchInput("");
    },
    [searchParams, setSearchParams]
  );

  const handleSearchChange = useCallback((value: string) => {
    setSearchInput(value);
    setPagination((prev) => ({ ...prev, pageIndex: 0 }));
  }, []);

  const openCreateModal = useCallback(() => {
    const newParams = new URLSearchParams(searchParams);
    newParams.set("action", "create");
    newParams.delete("id");
    setSearchParams(newParams);
  }, [searchParams, setSearchParams]);

  const openEditModal = useCallback(
    (workflowId: string) => {
      const newParams = new URLSearchParams(searchParams);
      newParams.set("action", "edit");
      newParams.set("id", workflowId);
      setSearchParams(newParams);
    },
    [searchParams, setSearchParams]
  );

  const handleCloseBuilder = useCallback(() => {
    const newParams = new URLSearchParams(searchParams);
    newParams.delete("action");
    newParams.delete("id");
    setSearchParams(newParams);
    refetch();
  }, [searchParams, setSearchParams, refetch]);

  const handleToggleStatusClick = useCallback((workflow: Workflow) => {
    setWorkflowToToggle(workflow);
    setIsConfirmModalOpen(true);
  }, []);

  const handleConfirmToggle = useCallback(async () => {
    if (!workflowToToggle) return;
    setIsSubmitting(true);
    try {
      switch (activeMainTab) {
        case "Creation Rules":
          await toggleCreationRuleStatus({
            ids: [workflowToToggle.id],
          }).unwrap();
          break;
        case "Update Rules":
          await toggleUpdateRuleStatus({ ids: [workflowToToggle.id] }).unwrap();
          break;
        case "Time Trigger Rules":
          await toggleTimeTriggerRuleStatus({
            ids: [workflowToToggle.id],
          }).unwrap();
          break;
      }
      toastApi.success("Workflow status updated successfully.");
      refetch();
    } catch (error) {
      handleError(error);
    } finally {
      setIsSubmitting(false);
      setIsConfirmModalOpen(false);
      setWorkflowToToggle(null);
    }
  }, [
    activeMainTab,
    refetch,
    toggleCreationRuleStatus,
    toggleTimeTriggerRuleStatus,
    toggleUpdateRuleStatus,
    workflowToToggle,
  ]);

  const resetDragState = useCallback(() => {
    setDraggedItemIndex(null);
    draggedNode.current = null;
  }, []);

  const handleDragStart = (e: React.DragEvent<HTMLElement>, index: number) => {
    setDraggedItemIndex(index);
    draggedNode.current = e.currentTarget;
    e.dataTransfer.effectAllowed = "move";
    setTimeout(() => e.currentTarget.classList.add("dragging-item"), 0);
  };

  const handleDragOver = (e: React.DragEvent<HTMLElement>, index: number) => {
    e.preventDefault();
    if (index !== draggedItemIndex) {
      setDraggedOverIndex(index);
    }
  };

  const handleDragLeave = useCallback((e: React.DragEvent<HTMLElement>) => {
    const targetItem = e.currentTarget.closest(".workflow-item") as HTMLElement;
    if (targetItem) {
      targetItem.classList.remove("drag-over-active");
    }
  }, []);

  const handleDrop = useCallback(
    async (e: React.DragEvent<HTMLElement>, droppedOnIndex: number) => {
      e.preventDefault();
      if (draggedItemIndex === null || draggedItemIndex === droppedOnIndex) {
        resetDragState();
        return;
      }

      const reordered = [...displayedWorkflows];
      const [draggedItem] = reordered.splice(draggedItemIndex, 1);
      reordered.splice(droppedOnIndex, 0, draggedItem);
      setDisplayedWorkflows(reordered);
      setIsSubmitting(true);

      try {
        const payload = {
          id: draggedItem.id,
          sequence_order:
            droppedOnIndex + 1 + pagination.pageIndex * pagination.pageSize,
        };
        switch (activeMainTab) {
          case "Creation Rules":
            await reorderCreationRule(payload).unwrap();
            break;
          case "Update Rules":
            await reorderUpdateRule(payload).unwrap();
            break;
          case "Time Trigger Rules":
            await reorderTimeTriggerRule(payload).unwrap();
            break;
        }
        toastApi.success("Workflow reordered successfully.");
        refetch();
      } catch (error) {
        handleError(error);
        setDisplayedWorkflows(
          [...workflows].sort(
            (a, b) =>
              (a.sequence_order ?? Infinity) - (b.sequence_order ?? Infinity)
          )
        );
      } finally {
        setIsSubmitting(false);
        resetDragState();
      }
    },
    [
      activeMainTab,
      displayedWorkflows,
      draggedItemIndex,
      pagination.pageIndex,
      pagination.pageSize,
      refetch,
      reorderCreationRule,
      reorderTimeTriggerRule,
      reorderUpdateRule,
      resetDragState,
      workflows,
    ]
  );

  const handleDragEnd = () => {
    setDraggedItemIndex(null);
    setDraggedOverIndex(null);
  };

  return {
    searchInput,
    displayedWorkflows,
    isSubmitting,
    isConfirmModalOpen,
    workflowToToggle,
    pagination,
    activeMainTab,
    action,
    id,
    canWrite,
    draggedItemIndex,
    draggedOverIndex,

    isLoading,
    totalRecords,
    pageCount,
    paginationInfo,

    handleTabChange,
    handleSearchChange,
    openCreateModal,
    openEditModal,
    handleCloseBuilder,
    handleToggleStatusClick,
    handleConfirmToggle,
    handleDragStart,
    handleDragOver,
    handleDragLeave,
    handleDrop,
    handleDragEnd,
    setPagination,
    setIsConfirmModalOpen,
    setWorkflowToToggle,
  };
};
