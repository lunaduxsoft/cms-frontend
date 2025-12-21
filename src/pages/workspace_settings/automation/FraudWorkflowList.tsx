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
import CreateWorkflow from "@/features/workflow/create/CreateWorkflow";
import { ExpandableSearchBar } from "@/components/ui/custom/expandable-searchbar";
import StatusBadge from "@/components/ui/custom/status-badge";
import { useFraudWorkflow } from "@/features/workflow/hooks/useFraudWorkflow";
import { DraggableListItem } from "@/components/ui/custom/draggable-list-item";
import EmptyState from "@/components/ui/custom/empty-state";
import DraggableListItemPagination from "@/components/ui/custom/draggable-list-item-pagination";
import WSDraggableContainer from "@/components/ui/custom/ws-draggable-items-container";
import ConfirmationModal from "@/components/ui/custom/confirmation-modal";

const FraudWorkflowList: React.FC = () => {
  const {
    isLoading,
    isSubmitting,
    displayedWorkflows,
    searchInput,
    canWrite,
    totalRecords,
    pagination,
    pageCount,
    isModalOpen,
    editingWorkflow,
    draggedItemIndex,
    draggedOverIndex,
    workflowToToggle,
    isConfirmModalOpen,
    setIsConfirmModalOpen,
    handleToggleStatusClick,
    setSearchInput,
    openCreateModal,
    setPagination,
    handleDragStart,
    handleDragOver,
    handleDrop,
    handleDragEnd,
    openEditBuilder,
    openEditMetaModal,
    closeModal,
    handleConfirmToggle,
  } = useFraudWorkflow();

  if (isLoading) {
    return <PageLoader />;
  }

  return (
    <>
      <WSDraggableContainer>
        {isSubmitting && (
          <div className="submitting-overlay">
            <PageLoader />
          </div>
        )}

        <div className="shrink-0">
          <PageTitle>Fraud Workflow</PageTitle>
          <AlertMessage variant="primary" className="mt-2 mb-4">
            Note: Only the first matching rule will be applied.
          </AlertMessage>
          <div className="flex justify-end items-center mb-2 space-x-3 border-y my-4 py-3">
            <ExpandableSearchBar
              value={searchInput}
              onSearchChange={setSearchInput}
              placeholder="Search..."
              className="max-w-xs"
            />
            {canWrite && (
              <Button onClick={openCreateModal} disabled={isSubmitting}>
                <Plus size={18} />
                New Fraud Workflow
              </Button>
            )}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto pt-2 pr-1">
          {isLoading && displayedWorkflows.length === 0 && <PageLoader />}
          {!isLoading && displayedWorkflows.length === 0 && <EmptyState />}
          {displayedWorkflows.map((workflow, index) => (
            <DraggableListItem
              key={workflow.id}
              data={workflow}
              index={index}
              canWrite={canWrite}
              isSubmitting={isSubmitting}
              onDragStart={handleDragStart}
              onDragOver={handleDragOver}
              onDrop={handleDrop}
              onDragEnd={handleDragEnd}
              onItemClick={openEditBuilder}
              className="draggable-item"
              dragOverIndex={draggedOverIndex}
              draggedItemIndex={draggedItemIndex}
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
                            openEditMetaModal(workflow);
                          }}
                        >
                          Update
                        </DropdownMenuItem>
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

      {isModalOpen && (
        <CreateWorkflow
          isOpen={isModalOpen}
          onClose={closeModal}
          workflowId={editingWorkflow?.id}
          order={totalRecords + 1}
          workflowData={editingWorkflow}
        />
      )}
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

export default FraudWorkflowList;
