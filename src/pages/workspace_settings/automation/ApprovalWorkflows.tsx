import React from "react";
import { Plus, MoreVertical } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import PageTitle from "@/components/ui/custom/page-title";
import PageLoader from "@/components/ui/custom/page-loader";
import AlertMessage from "@/components/ui/custom/alert";
import { ExpandableSearchBar } from "@/components/ui/custom/expandable-searchbar";
import StatusBadge from "@/components/ui/custom/status-badge";
import { DraggableListItem } from "@/components/ui/custom/draggable-list-item";
import EmptyState from "@/components/ui/custom/empty-state";
import DraggableListItemPagination from "@/components/ui/custom/draggable-list-item-pagination";
import WSDraggableContainer from "@/components/ui/custom/ws-draggable-items-container";
import { useApprovalWorkflow } from "@/features/request-managment/approval-workflow/hooks/useApprovalWorkflow";

import { useNavigate } from "react-router-dom";
import ConfirmationModal from "@/components/ui/custom/confirmation-modal";

const ApprovalWorkflows: React.FC = () => {
  const navigate = useNavigate();

  const {
    isLoading,
    isSubmitting,
    displayedWorkflows,
    searchInput,
    canWrite,
    totalRecords,
    pagination,
    pageCount,
    draggedItemIndex,
    draggedOverIndex,
    workflowToToggle,
    isConfirmModalOpen,
    setIsConfirmModalOpen,
    handleToggleStatusClick,
    handleConfirmToggle,
    handleDragEnd,
    handleDragOver,
    handleDragStart,
    handleDrop,
    setSearchInput,
    setPagination,
  } = useApprovalWorkflow();

  if (isLoading) return <PageLoader />;

  const handleAddNew = () => {
    const nextOrder = totalRecords + 1;
    navigate(
      `/workspace-settings/automation/approval-workflow/create?order=${nextOrder}&mode=add`
    );
  };

  const handleEditWorkflow = (workflow: any) => {
    navigate(
      `/workspace-settings/automation/approval-workflow/${workflow.id}?mode=edit`
    );
  };

  return (
    <>
      <WSDraggableContainer>
        {isSubmitting && (
          <div className="submitting-overlay">
            <PageLoader />
          </div>
        )}

        {/* Header */}
        <div className="shrink-0">
          <PageTitle>Approval Workflow</PageTitle>
          <AlertMessage variant="primary" className="mt-2 mb-4">
            Note: Only the first matching workflow will be applied in sequence.
          </AlertMessage>

          <div className="flex justify-end items-center mb-2 space-x-3 border-y my-4 py-3">
            <ExpandableSearchBar
              value={searchInput}
              onSearchChange={setSearchInput}
              placeholder="Search Approval Workflows..."
              className="max-w-xs"
            />
            {canWrite && (
              <Button onClick={handleAddNew} disabled={isSubmitting}>
                <Plus size={18} />
                New Approval Workflow
              </Button>
            )}
          </div>
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto pt-2 pr-1">
          {!isLoading && displayedWorkflows.length === 0 && <EmptyState />}

          {displayedWorkflows.map((workflow, index) => (
            <DraggableListItem
              key={workflow.id}
              data={workflow}
              index={index}
              canWrite={canWrite}
              isSubmitting={isSubmitting}
              onItemClick={() => handleEditWorkflow(workflow)}
              dragOverIndex={draggedOverIndex}
              draggedItemIndex={draggedItemIndex}
              onDragStart={handleDragStart}
              onDragOver={handleDragOver}
              onDrop={handleDrop}
              onDragEnd={handleDragEnd}
              actions={
                <>
                  <StatusBadge isActive={workflow.is_active} />

                  {canWrite ? (
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-10 w-10 p-0">
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem
                          onClick={(e) => {
                            e.stopPropagation();
                            handleToggleStatusClick(workflow);
                          }}
                        >
                          Mark as {workflow.is_active ? "Inactive" : "Active"}
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  ) : (
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button
                          variant="ghost"
                          className="h-8 w-8 p-0"
                          disabled
                        >
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>
                        You don’t have permission to perform actions
                      </TooltipContent>
                    </Tooltip>
                  )}
                </>
              }
            />
          ))}
        </div>

        {/* Pagination */}
        <div className="shrink-0">
          {displayedWorkflows.length > 0 && (
            <DraggableListItemPagination
              totalRecords={totalRecords}
              pagination={pagination}
              pageCount={pageCount}
              isSubmitting={isSubmitting}
              onPaginationChange={setPagination}
            />
          )}
        </div>
      </WSDraggableContainer>
      {workflowToToggle && (
        <ConfirmationModal
          open={isConfirmModalOpen}
          onOpenChange={setIsConfirmModalOpen}
          title="Confirm Status Change"
          description={
            <>
              Are you sure you want to mark workflow{" "}
              <strong>{workflowToToggle.name}</strong> as{" "}
              <strong>
                {workflowToToggle.is_active ? "Inactive" : "Active"}
              </strong>
              ?
            </>
          }
          onConfirm={handleConfirmToggle}
          onCancel={() => setIsConfirmModalOpen(false)}
          isConfirming={isSubmitting}
        />
      )}
    </>
  );
};

export default ApprovalWorkflows;
