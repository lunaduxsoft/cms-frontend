import React, { useMemo } from "react";
import { MoreVertical, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import PageTitle from "@/components/ui/custom/page-title";
import AlertMessage from "@/components/ui/custom/alert";
import CreationRuleBuilder from "@/features/case-workflow/creation-rules/CreationRuleBuilder";
import UpdateRuleBuilder from "@/features/case-workflow/update-rules/UpdateRuleBuilder";
import TimeTriggerRuleBuilder from "@/features/case-workflow/time-trigger-rules/components/TimeTriggerRuleBuilder";
import { ExpandableSearchBar } from "@/components/ui/custom/expandable-searchbar";
import ConfirmationModal from "@/components/ui/custom/confirmation-modal";
import Container from "@/components/ui/custom/container";
import TabButton from "@/components/ui/custom/tab-button";
import { useCaseWorkflowLogic } from "@/features/case-workflow/hooks/useCaseWorkflow";
import { useDocumentTitle } from "@/features/case-workflow/hooks/useDocumentTitle";
import { tabs } from "@/features/case-workflow/config/tabConfig";
import StatusBadge from "@/components/ui/custom/status-badge";
import PageLoader from "@/components/ui/custom/page-loader";
import { DraggableListItem } from "@/components/ui/custom/draggable-list-item";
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
import DraggableListItemPagination from "@/components/ui/custom/draggable-list-item-pagination";

const CaseWorkflow: React.FC = () => {
  const {
    activeMainTab,
    displayedWorkflows,
    totalRecords,
    canWrite,
    action,
    id,
    handleCloseBuilder,
    handleTabChange,
    searchInput,
    handleSearchChange,
    openCreateModal,
    isSubmitting,
    draggedItemIndex,
    draggedOverIndex,
    openEditModal,
    handleToggleStatusClick,
    handleDragStart,
    handleDragOver,
    handleDrop,
    handleDragEnd,
    pagination,
    pageCount,
    setPagination,
    workflowToToggle,
    isConfirmModalOpen,
    setIsConfirmModalOpen,
    handleConfirmToggle,
    isLoading,
  } = useCaseWorkflowLogic();

  useDocumentTitle(`Case Workflow - ${activeMainTab}`, [activeMainTab]);

  const createButtonText = `New ${
    tabs[activeMainTab]?.label.replace(/s$/, "") ?? "Workflow"
  }`;

  const renderBuilder = useMemo(() => {
    if (!(action === "create" || action === "edit")) return null;
    const props = {
      onClose: handleCloseBuilder,
      id: id ?? undefined,
      nextSequenceOrder: (totalRecords ?? 0) + 1,
      canWrite,
    };
    switch (activeMainTab) {
      case "Creation Rules":
        return <CreationRuleBuilder {...props} />;
      case "Update Rules":
        return <UpdateRuleBuilder {...props} />;
      case "Time Trigger Rules":
        return <TimeTriggerRuleBuilder {...props} />;
      default:
        return null;
    }
  }, [action, activeMainTab, handleCloseBuilder, id, totalRecords, canWrite]);

  if (isLoading) {
    return <PageLoader />;
  }

  return (
    <>
      <Container className="grid h-[calc(100vh-14vh)] grid-rows-[auto_1fr_auto] overflow-hidden">
        <div className="flex-shrink-0">
          <PageTitle>Case Workflow</PageTitle>
          <AlertMessage className="mt-2 mb-4">
            These rules automate next steps as soon as case is created. The
            rules run sequentially.
          </AlertMessage>

          <div className="flex justify-between items-center mb-2 space-x-3 border-y my-4">
            <div className="flex items-center gap-2">
              {Object.entries(tabs).map(([tabKey, tabInfo]) => (
                <TabButton
                  key={tabKey}
                  label={tabInfo.label}
                  icon={tabInfo.icon}
                  isActive={activeMainTab === tabKey}
                  onClick={() => handleTabChange(tabKey)}
                />
              ))}
            </div>

            <div className="flex items-center gap-3">
              <ExpandableSearchBar
                value={searchInput}
                onSearchChange={handleSearchChange}
                placeholder="Search Workflows..."
              />
              {canWrite && (
                <Button onClick={openCreateModal} disabled={isSubmitting}>
                  <Plus size={18} />
                  {createButtonText}
                </Button>
              )}
            </div>
          </div>
        </div>

        <div className="overflow-y-auto pt-2 pr-1 min-h-0">
          {displayedWorkflows.length > 0 ? (
            displayedWorkflows.map((workflow, index) => (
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
                onItemClick={(workflow) => openEditModal(workflow.id)}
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
            ))
          ) : (
            <div className="text-center p-8 text-gray-500">
              No rules found for this category.
            </div>
          )}
        </div>

        <div className="flex-shrink-0">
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
      </Container>

      {renderBuilder}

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

export default CaseWorkflow;
