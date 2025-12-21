import React, { useEffect, useState, useCallback, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import PageLoader from "@/components/ui/custom/page-loader";
import SheetModal from "@/components/ui/custom/sheet-modal";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { ChevronDown, GripVertical, Plus, Search } from "lucide-react";
import { WorkflowStepView } from "@/data/enums/workflows.enums";
import { handleError, handleFetchError } from "@/utils/shared.utils";
import {
  getRequest,
  postRequest,
  deleteRequest,
  putRequest,
} from "@/utils/api-functions";
import { StepThreeGroupItem } from "@/data/interfaces/workflow.interface";
import ConfirmationModal from "@/components/ui/custom/confirmation-modal";
import GroupItemSkeleton from "@/components/ui/skeleton/GroupItemSkeleton";
import DeleteButton from "@/components/ui/custom/delete-button";
import SetDefaultCtaModal from "./SetDefaultCTA";
import { useGetAllDepartmentGroupsQuery } from "@/store/workspace_settings/team/departmentGroupSlice";
import { toastApi } from "@/components/toast/ToastProvider";
import SetConfigModal from "./SetConfigModal";

interface Props {
  changeView: (
    view: WorkflowStepView,
    data?: { groupId?: string; group?: { id: string; name: string } }
  ) => void;
  handleDocument: (status: boolean, data?: { groupId?: string }) => void;
  workFlowId: string;
}

const FlowStepThree: React.FC<Props> = ({
  changeView,
  handleDocument,
  workFlowId,
}) => {
  const [searchExpanded, setSearchExpanded] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectModalOpen, setSelectModalOpen] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeletingId, setIsDeletingId] = useState<string | null>(null);
  const [savedGroups, setSavedGroups] = useState<StepThreeGroupItem[] | null>(
    null
  );

  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState<boolean>(false);
  const [groupToDeleteId, setGroupToDeleteId] = useState<string | null>(null);

  const [modalSelectedIds, setModalSelectedIds] = useState<Set<string>>(
    new Set()
  );

  const [draggedItemId, setDraggedItemId] = useState<string | null>(null);
  const draggedNode = useRef<HTMLDivElement | null>(null);

  const [originalGroupsOrder, setOriginalGroupsOrder] = useState<
    StepThreeGroupItem[] | null
  >(null);
  const [isReordering, setIsReordering] = useState<boolean>(false);
  const dropPerformedRef = useRef(false);

  const {
    data: departmentGroupsResponse,
    isLoading: isDepartmentGroupLoading,
    error: departmentGroupsError,
  } = useGetAllDepartmentGroupsQuery();

  const departmentGroups = departmentGroupsResponse?.data ?? [];
  const [isDefaultCtaModalOpen, setIsDefaultCtaModalOpen] = useState(false);
  const [currentGroupForCta, setCurrentGroupForCta] =
    useState<StepThreeGroupItem | null>(null);
  const [isConfigModalOpen, setIsConfigModalOpen] = useState(false);
  const [currentGroupForConfig, setCurrentGroupForConfig] =
    useState<StepThreeGroupItem | null>(null);

  const handleOpenConfigModal = (groupItem: StepThreeGroupItem) => {
    setCurrentGroupForConfig(groupItem);
    setIsConfigModalOpen(true);
  };
  const fetchWorkflowStepData = useCallback(async () => {
    if (!workFlowId) return;
    setIsLoading(true);
    try {
      const response = await getRequest(`/workflows/${workFlowId}`);
      if (response.success && response.data?.data) {
        const groups = response.data.data.workflow_group_level ?? [];
        const sortedGroups = [...groups].sort(
          (a, b) =>
            (a?.sequence_order ?? Infinity) - (b?.sequence_order ?? Infinity)
        );
        setSavedGroups(sortedGroups);
      } else {
        toastApi.error(
          response.data?.message || "Failed to fetch workflow group details."
        );
        setSavedGroups([]);
      }
    } catch (error) {
      handleFetchError(error);
      setSavedGroups([]);
    } finally {
      setIsLoading(false);
    }
  }, [workFlowId]);

  useEffect(() => {
    fetchWorkflowStepData();
  }, [fetchWorkflowStepData]);

  const openSelectionModal = useCallback(() => {
    setModalSelectedIds(new Set());
    setSelectModalOpen(true);
  }, [savedGroups]);

  const handleOpenDefaultCtaModal = (groupItem: StepThreeGroupItem) => {
    setCurrentGroupForCta(groupItem);
    setIsDefaultCtaModalOpen(true);
  };

  const handleModalCheckboxChange = (itemId: string, isChecked: boolean) => {
    setModalSelectedIds((prev) => {
      const newSet = new Set(prev);
      if (isChecked) {
        newSet.add(itemId);
      } else {
        newSet.delete(itemId);
      }
      return newSet;
    });
  };

  const handleApplySelectionChanges = async () => {
    setIsSaving(true);
    const newlySelectedGroupIds = Array.from(modalSelectedIds);
    const maxSequenceOrder =
      savedGroups?.reduce(
        (max, group) => Math.max(max, group.sequence_order ?? 0),
        0
      ) ?? 0;
    const workflow_groups_payload = newlySelectedGroupIds.map(
      (groupId, index) => ({
        group_id: groupId,
        sequence_order: maxSequenceOrder + index + 1,
      })
    );

    const bulkPayload = {
      workflow_id: workFlowId,
      workflow_groups: workflow_groups_payload,
    };

    try {
      const response = await postRequest(`/workflow/group-level`, bulkPayload);
      if (response.success) {
        toastApi.success(
          `Successfully added ${newlySelectedGroupIds.length} group(s).`
        );
        await fetchWorkflowStepData();
        setSelectModalOpen(false);
      } else {
        toastApi.error(
          response.data?.message ||
            `Failed to add ${newlySelectedGroupIds.length} group(s).`
        );
      }
    } catch (error) {
      handleError(error);
      toastApi.error("An unexpected error occurred while adding groups.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancelSelection = () => {
    setSelectModalOpen(false);
  };

  const handleDragStart = (
    event: React.DragEvent<HTMLDivElement>,
    itemId: string
  ) => {
    if (isReordering) {
      event.preventDefault();
      return;
    }
    draggedNode.current = event.currentTarget;
    event.dataTransfer.setData("text/plain", itemId);
    event.dataTransfer.effectAllowed = "move";
    event.currentTarget.classList.add("dragging-item");
    setDraggedItemId(itemId);
    setOriginalGroupsOrder(savedGroups ? [...savedGroups] : null);
    dropPerformedRef.current = false;
  };

  const handleDragOver = (
    event: React.DragEvent<HTMLDivElement>,
    targetItemId: string
  ) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
    const targetItemEl = event.currentTarget.closest(
      ".group-item"
    ) as HTMLElement;
    if (targetItemEl && targetItemId !== draggedItemId) {
      document
        .querySelectorAll(".drag-over-active")
        .forEach((el) => el.classList.remove("drag-over-active"));
      targetItemEl.classList.add("drag-over-active");
    }
  };

  const handleDragLeave = (event: React.DragEvent<HTMLDivElement>) => {
    const targetItem = event.currentTarget.closest(
      ".group-item"
    ) as HTMLElement;
    if (targetItem) {
      targetItem.classList.remove("drag-over-active");
    }
  };
  const resetDragState = () => {
    setDraggedItemId(null);
    draggedNode.current = null;
  };

  const handleDrop = (
    event: React.DragEvent<HTMLDivElement>,
    targetItemId: string
  ) => {
    event.preventDefault();
    document
      .querySelectorAll(".drag-over-active")
      .forEach((el) => el.classList.remove("drag-over-active"));
    document
      .querySelectorAll(".dragging-item")
      .forEach((el) => el.classList.remove("dragging-item"));
    const droppedOnItemId = targetItemId;
    const draggedItemIdFromData = event.dataTransfer.getData("text/plain");

    if (
      !draggedItemIdFromData ||
      draggedItemIdFromData === droppedOnItemId ||
      !savedGroups
    ) {
      dropPerformedRef.current = false;
      resetDragState();
      return;
    }

    const draggedIndex = savedGroups.findIndex(
      (item) => item.id === draggedItemIdFromData
    );
    const targetIndex = savedGroups.findIndex(
      (item) => item.id === droppedOnItemId
    );

    if (draggedIndex === -1 || targetIndex === -1) {
      dropPerformedRef.current = false;
      resetDragState();
      return;
    }

    const newOrder = [...savedGroups];
    const [draggedItem] = newOrder.splice(draggedIndex, 1);
    newOrder.splice(targetIndex, 0, draggedItem);
    const updatedNewOrder = newOrder.map((item, index) => ({
      ...item,
      sequence_order: index + 1,
    }));

    setSavedGroups(updatedNewOrder);
    dropPerformedRef.current = true;
    resetDragState();
    const reorderedItem = updatedNewOrder.find(
      (item) => item.id === draggedItemIdFromData
    );
    if (reorderedItem) {
      const apiPayload = {
        id: reorderedItem.id,
        sequence_order: reorderedItem.sequence_order,
      };
      handleReorderApiCall(apiPayload);
    } else if (originalGroupsOrder) {
      setSavedGroups(originalGroupsOrder);
      toastApi.error(
        "Reordering failed: Could not find the reordered item locally."
      );
    }
  };

  const handleDragEnd = () => {
    if (draggedNode.current) {
      draggedNode.current.classList.remove("dragging-item");
    }
    document
      .querySelectorAll(".drag-over-active")
      .forEach((el) => el.classList.remove("drag-over-active"));
    resetDragState();

    if (!dropPerformedRef.current) {
      toastApi.info(
        "Drag operation cancelled: Item dropped outside a valid reorder area."
      );
      if (originalGroupsOrder) {
        setSavedGroups(originalGroupsOrder);
      }
    }
    dropPerformedRef.current = false;
  };
  const handleReorderApiCall = async (payload: {
    id: string;
    sequence_order: number;
  }) => {
    if (!originalGroupsOrder) {
      return;
    }
    setIsReordering(true);

    try {
      const response = await putRequest(
        "/workflow/group-level/reorder",
        payload
      );
      if (response.success) {
        toastApi.success(
          response.data?.message || "Group order updated successfully."
        );
        await fetchWorkflowStepData();
        setOriginalGroupsOrder(null);
      } else {
        toastApi.error(
          response.data?.message || "Failed to update group order."
        );
        if (originalGroupsOrder) {
          setSavedGroups(originalGroupsOrder);
        }
      }
    } catch (error) {
      handleError(error);
      toastApi.error("An error occurred while reordering groups.");
      if (originalGroupsOrder) {
        setSavedGroups(originalGroupsOrder);
      }
    } finally {
      setIsReordering(false);
    }
  };

  const initiateDeleteGroup = (workflowGroupLevelId: string) => {
    setGroupToDeleteId(workflowGroupLevelId);
    setIsConfirmModalOpen(true);
  };

  const confirmDeleteGroup = async () => {
    if (!groupToDeleteId) return;

    setIsDeletingId(groupToDeleteId);
    try {
      const response = await deleteRequest(
        `/workflow/group-level/${groupToDeleteId}`
      );

      if (response.success) {
        toastApi.success("Group removed successfully from the workflow.");
        await fetchWorkflowStepData();
      } else {
        toastApi.error(response.data?.message || "Failed to remove group.");
      }
    } catch (error) {
      handleError(error);
      toastApi.error("An error occurred while removing the group.");
    } finally {
      setIsDeletingId(null);
      setIsConfirmModalOpen(false);
      setGroupToDeleteId(null);
    }
  };

  const handleCancelDelete = () => {
    setIsConfirmModalOpen(false);
    setGroupToDeleteId(null);
  };

  const handleSearch = (value: string) => {
    setSearchQuery(value);
  };

  const filteredSavedGroups = savedGroups?.filter((groupItem) =>
    groupItem?.group?.name.toLowerCase().includes(searchQuery.toLowerCase())
  );
  const sortedFilteredGroups = filteredSavedGroups
    ? [...filteredSavedGroups].sort((a, b) => {
        const seqA = a?.sequence_order ?? Infinity;
        const seqB = b?.sequence_order ?? Infinity;
        const dateA = a?.updated_at ? new Date(a.updated_at).getTime() : 0;
        const dateB = b?.updated_at ? new Date(b.updated_at).getTime() : 0;

        if (seqA !== seqB) {
          return seqA - seqB;
        }

        return dateB - dateA;
      })
    : [];
  const groupNameToDelete =
    savedGroups?.find((g) => g.id === groupToDeleteId)?.group?.name ||
    "this group";

  return (
    <div className="flex flex-col h-full">
      <style>{`
        .group-item.dragging-item {
          opacity: 0.5;
          background-color: #e0e7ff !important;
        }
        .group-item.drag-over-active {
           border-top: 3px solid #1A73E8;
           background-color: #f0f9ff;
        }
    
      `}</style>
      <div className="flex flex-col md:flex-row justify-between items-center border-y py-3 md:py-4 mb-6 gap-4 md:gap-0 flex-shrink-0">
        <h1 className="text-base">Add Groups & Conditions</h1>
        <div className="flex justify-end items-center space-x-2 md:space-x-3 w-full md:w-auto">
          {searchExpanded ? (
            <div className="flex items-center bg-white border border-gray-200 rounded-md overflow-hidden pr-2 flex-grow md:flex-grow-0">
              <Input
                placeholder="Search added groups..."
                value={searchQuery}
                onChange={(e) => handleSearch(e.target.value)}
                className="border-0 focus-visible:ring-0 focus-visible:ring-offset-0 h-9"
              />
              <Button
                variant="ghost"
                size="icon"
                onClick={() => {
                  setSearchExpanded(false);
                  handleSearch("");
                }}
                className="h-8 w-8 text-muted-foreground hover:text-foreground"
                aria-label="Close search"
              >
                <Search size={16} />
              </Button>
            </div>
          ) : (
            <Button
              variant="outline"
              size="icon"
              className="rounded-full w-9 h-9"
              onClick={() => setSearchExpanded(true)}
              aria-label="Open search"
            >
              <Search size={16} />
            </Button>
          )}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="outline"
                className="bg-white justify-between h-9 w-24"
                disabled
              >
                All
                <ChevronDown size={16} className="ml-1" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem>All</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <Button onClick={openSelectionModal} className="h-9">
            <Plus size={18} className="mr-2" />
            New Groups
          </Button>
        </div>
      </div>

      <div className="flex-grow overflow-y-auto space-y-2 pb-[60px] pr-4">
        {isLoading ? (
          Array.from({ length: 3 }).map((_, i) => <GroupItemSkeleton key={i} />)
        ) : savedGroups === null ? (
          <div className="text-center text-muted-foreground py-6">
            Loading workflow details...
          </div>
        ) : sortedFilteredGroups && sortedFilteredGroups.length > 0 ? (
          sortedFilteredGroups.map((groupItem) => {
            const groupData = groupItem?.group;
            if (!groupItem || !groupData || !groupItem.id) {
              console.warn(
                "Skipping rendering of invalid group item:",
                groupItem
              );
              return null;
            }

            const isConfirmingThisDelete = isDeletingId === groupItem.id;

            return (
              <div
                key={groupItem.id}
                id={`group-item-${groupItem.id}`}
                draggable={!isConfirmingThisDelete && !isReordering}
                onDragStart={(e) => handleDragStart(e, groupItem.id)}
                onDragOver={(e) => handleDragOver(e, groupItem.id)}
                onDragLeave={handleDragLeave}
                onDrop={(e) => handleDrop(e, groupItem.id)}
                onDragEnd={handleDragEnd}
                className="group-item border rounded-sm p-4 pr-12 flex items-center space-x-3 bg-white transition-shadow relative hover:bg-gray-50 group"
              >
                <GripVertical
                  size={20}
                  className="text-gray-400 cursor-grab flex-shrink-0 touch-none"
                  aria-label="Drag to reorder"
                />{" "}
                <div className="flex-grow pointer-events-none">
                  <h3 className="text-sm group-hover:text-primary">
                    {groupData.name}
                  </h3>{" "}
                  <div className="flex items-center space-x-2 text-sm text-blue-600 flex-wrap gap-y-1 pointer-events-auto">
                    <Button
                      variant="link"
                      className="p-0 h-auto font-light text-xs mt-1 pointer-events-auto"
                      onClick={() =>
                        changeView(WorkflowStepView.USER_LEVELS, {
                          groupId: groupItem.id,
                          group: groupItem.group,
                        })
                      }
                      disabled={isConfirmingThisDelete || isReordering}
                    >
                      {" "}
                      Set User{" "}
                    </Button>
                    <Separator
                      orientation="vertical"
                      className="h-4 hidden md:inline-block"
                    />
                    <Button
                      variant="link"
                      className="p-0 h-auto font-light text-xs mt-1 pointer-events-auto"
                      onClick={() =>
                        changeView(WorkflowStepView.TAT, {
                          groupId: groupItem.id,
                          group: groupItem.group,
                        })
                      }
                      disabled={isConfirmingThisDelete || isReordering}
                    >
                      {" "}
                      Set TAT{" "}
                    </Button>
                    <Separator
                      orientation="vertical"
                      className="h-4 hidden md:inline-block"
                    />
                    <Button
                      variant="link"
                      className="p-0 h-auto font-light text-xs mt-1 pointer-events-auto"
                      onClick={() =>
                        changeView(WorkflowStepView.CONDITIONS, {
                          groupId: groupItem.id,
                          group: groupItem.group,
                        })
                      }
                      disabled={isConfirmingThisDelete || isReordering}
                    >
                      {" "}
                      Apply Conditions{" "}
                    </Button>
                    <Separator
                      orientation="vertical"
                      className="h-4 hidden md:inline-block"
                    />
                    <Button
                      variant="link"
                      className="p-0 h-auto font-light text-xs mt-1 pointer-events-auto"
                      onClick={() =>
                        handleDocument(true, { groupId: groupItem.id })
                      }
                      disabled={isConfirmingThisDelete || isReordering}
                    >
                      {" "}
                      Documents{" "}
                    </Button>
                    <Separator
                      orientation="vertical"
                      className="h-4 hidden md:inline-block"
                    />
                    <Button
                      variant="link"
                      className="hidden p-0 h-auto font-light text-xs mt-1 pointer-events-auto"
                      onClick={() => handleOpenDefaultCtaModal(groupItem)}
                      disabled={isConfirmingThisDelete || isReordering}
                    >
                      Default CTA
                    </Button>

                    <Button
                      variant="link"
                      className="p-0 h-auto font-light text-xs mt-1 pointer-events-auto"
                      onClick={() => handleOpenConfigModal(groupItem)}
                      disabled={isConfirmingThisDelete || isReordering}
                    >
                      Config
                    </Button>
                  </div>
                </div>
                <DeleteButton
                  onClick={() => initiateDeleteGroup(groupItem.id)}
                  disabled={isConfirmingThisDelete || isReordering}
                  aria-label={`Remove group ${groupData.name} from workflow`}
                  className="absolute top-3 right-3"
                  size="xs"
                />
              </div>
            );
          })
        ) : (
          <div className="text-center text-muted-foreground py-6">
            {searchQuery
              ? "No added groups found matching your search."
              : savedGroups && savedGroups.length === 0
              ? "No groups added yet. Click 'New Groups' to select."
              : "Could not load groups or none found."}
          </div>
        )}
      </div>

      <SheetModal
        title="New Group"
        isOpen={selectModalOpen}
        onClose={handleCancelSelection}
        onSave={handleApplySelectionChanges}
        saveText="Update"
        isSaving={isSaving}
      >
        <div className="p-4 space-y-4 flex flex-col h-full">
          {isDepartmentGroupLoading && <PageLoader />}
          {departmentGroupsError && !isDepartmentGroupLoading && (
            <p className="text-red-600 px-3">
              Error loading groups: {JSON.stringify(departmentGroupsError)}
            </p>
          )}
          {!isDepartmentGroupLoading &&
            !departmentGroupsError &&
            departmentGroups.length === 0 && (
              <p className="text-muted-foreground px-3">
                No department groups found or available to add.
              </p>
            )}
          {!isDepartmentGroupLoading &&
            !departmentGroupsError &&
            departmentGroups.length > 0 && (
              <div className="space-y-2 flex-grow overflow-hidden">
                <div className="space-y-2 p-1">
                  {departmentGroups.map((item) => {
                    return (
                      <Label
                        key={item.id}
                        htmlFor={`modal-${item.id}`}
                        className={`flex mb-2 items-center space-x-3 border p-3 rounded-md transition-colors`}
                      >
                        <Checkbox
                          id={`modal-${item.id}`}
                          onCheckedChange={(checked) =>
                            handleModalCheckboxChange(item.id, Boolean(checked))
                          }
                          aria-labelledby={`label-modal-${item.id}`}
                        />
                        <span
                          id={`label-modal-${item.id}`}
                          className={`text-sm leading-none flex-1`}
                        >
                          {item.name}
                        </span>
                      </Label>
                    );
                  })}
                </div>
              </div>
            )}
        </div>
      </SheetModal>
      <SetDefaultCtaModal
        isOpen={isDefaultCtaModalOpen}
        onClose={() => setIsDefaultCtaModalOpen(false)}
        group={currentGroupForCta}
      />
      <SetConfigModal
        isOpen={isConfigModalOpen}
        onClose={() => setIsConfigModalOpen(false)}
        group={currentGroupForConfig}
      />
      <ConfirmationModal
        open={isConfirmModalOpen}
        onOpenChange={setIsConfirmModalOpen}
        title="Confirm Removal"
        description={
          <span>
            Are you sure you want to remove the group "
            <strong>{groupNameToDelete}</strong>" from this workflow? Associated
            settings (users, TAT, conditions) for this group within the workflow
            may also be removed.
          </span>
        }
        onConfirm={confirmDeleteGroup}
        onCancel={handleCancelDelete}
        isConfirming={Boolean(isDeletingId) && isDeletingId === groupToDeleteId}
        confirmText="Remove Group"
        cancelText="Cancel"
      />
    </div>
  );
};

export default FlowStepThree;
