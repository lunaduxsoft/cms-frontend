import { useState, useRef, useEffect, useMemo, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useDebounce } from "use-debounce";
import { PaginationState } from "@tanstack/react-table";
import { handleError } from "@/utils/shared.utils";
import {
  useGetWorkflowsQuery,
  useReorderWorkflowMutation,
  useToggleWorkflowStatusMutation,
} from "@/store/workspace_settings/automation/workflow/workflowApiSlice";
import { usePermissions } from "@/routes/context/PermissionContext";
import { actionPermissions } from "@/routes/constants/permissionRouteMapping";
import { DEBOUNCE_DELAY } from "@/data/constants/shared.constants";
import { toastApi } from "@/components/toast/ToastProvider";
import { Workflow } from "@/data/interfaces/workflow.interface";

/**
 * Hook to manage all business logic for the Fraud Workflow List page.
 */
export const useFraudWorkflow = () => {
  const navigate = useNavigate();
  const { hasPermission } = usePermissions();

  const [displayedWorkflows, setDisplayedWorkflows] = useState<any[]>([]);
  const [draggedItemIndex, setDraggedItemIndex] = useState<number | null>(null);
  const [draggedOverIndex, setDraggedOverIndex] = useState<number | null>(null);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [editingWorkflow, setEditingWorkflow] = useState<any | null>(null);
  const draggedNode = useRef<HTMLElement | null>(null);
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [workflowToToggle, setWorkflowToToggle] = useState<Workflow | null>(
    null
  );
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch] = useDebounce(searchInput, DEBOUNCE_DELAY);
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });

  const canWrite = hasPermission(actionPermissions.MANAGE_FRAUD_WORKFLOW);

  const { data: workflowResponse, isLoading: isLoadingWorkflows } =
    useGetWorkflowsQuery({
      page: pagination.pageIndex + 1,
      limit: pagination.pageSize,
      search: debouncedSearch || undefined,
    });

  const [reorderWorkflow, { isLoading: isReordering }] =
    useReorderWorkflowMutation();
  const [toggleWorkflowStatus] = useToggleWorkflowStatusMutation();
  const isActualSubmitting = isReordering || isSubmitting;
  const workflows = useMemo(
    () => workflowResponse?.data ?? [],
    [workflowResponse?.data]
  );
  const totalRecords = workflowResponse?.pagination?.totalRecords ?? 0;
  const pageCount = workflowResponse?.pagination?.totalPages ?? -1;

  useEffect(() => {
    const sortedWorkflows = [...workflows].sort(
      (a, b) => (a.sequence_order ?? Infinity) - (b.sequence_order ?? Infinity)
    );
    if (
      JSON.stringify(sortedWorkflows) !== JSON.stringify(displayedWorkflows)
    ) {
      setDisplayedWorkflows(sortedWorkflows);
    }
  }, [workflows, displayedWorkflows]);

  const openCreateModal = () => {
    setEditingWorkflow(null);
    setIsModalOpen(true);
  };

  const openEditBuilder = (workflow: any) => {
    navigate(`/workspace-settings/automation/fraud-workflow/${workflow.id}`);
  };

  const openEditMetaModal = (workflow: any) => {
    setEditingWorkflow(workflow);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingWorkflow(null);
  };

  const resetDragState = () => {
    setDraggedItemIndex(null);
    draggedNode.current = null;
  };

  const handleToggleStatusClick = useCallback((workflow: Workflow) => {
    setWorkflowToToggle(workflow);
    setIsConfirmModalOpen(true);
  }, []);

  const handleConfirmToggle = useCallback(async () => {
    if (!workflowToToggle) return;
    setIsSubmitting(true);
    try {
      const response = await toggleWorkflowStatus({
        ids: [String(workflowToToggle.id)],
      }).unwrap();
      toastApi.success(
        response?.message || "Workflow status updated successfully."
      );
    } catch (error) {
      handleError(error);
    } finally {
      setIsSubmitting(false);
      setIsConfirmModalOpen(false);
      setWorkflowToToggle(null);
    }
  }, [workflowToToggle]);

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

  const handleDrop = async (
    e: React.DragEvent<HTMLElement>,
    dropIndex: number
  ) => {
    e.preventDefault();
    if (draggedItemIndex === null || draggedItemIndex === dropIndex) {
      resetDragState();
      return;
    }

    const reorderedList = [...displayedWorkflows];
    const [draggedItem] = reorderedList.splice(draggedItemIndex, 1);
    reorderedList.splice(dropIndex, 0, draggedItem);
    setDisplayedWorkflows(reorderedList);

    try {
      await reorderWorkflow({
        id: draggedItem.id,
        sequence_order: dropIndex + 1,
      }).unwrap();
      toastApi.success("Workflow order updated successfully!");
    } catch (error) {
      handleError(error);
      setDisplayedWorkflows(workflows);
    } finally {
      resetDragState();
    }
  };

  const handleDragEnd = () => {
    setDraggedItemIndex(null);
    setDraggedOverIndex(null);
  };

  return {
    displayedWorkflows,
    draggedItemIndex,
    draggedOverIndex,
    isModalOpen,
    editingWorkflow,
    isSubmitting: isActualSubmitting,
    searchInput,
    pagination,
    totalRecords,
    pageCount,
    canWrite,
    isLoading: isLoadingWorkflows && !workflows.length,
    isConfirmModalOpen,
    workflowToToggle,
    setIsConfirmModalOpen,
    handleConfirmToggle,
    handleToggleStatusClick,
    setSearchInput,
    setPagination,
    openCreateModal,
    openEditBuilder,
    openEditMetaModal,
    closeModal,
    handleDragStart,
    handleDragOver,
    handleDrop,
    handleDragEnd,
  };
};
