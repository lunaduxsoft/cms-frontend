import React from "react";
import { MoreVertical, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import PageTitle from "@/components/ui/custom/page-title";
import StatusBadge from "@/components/ui/custom/status-badge";
import PageLoader from "@/components/ui/custom/page-loader";
import AlertMessage from "@/components/ui/custom/alert";
import CreateFormRule from "@/features/form-rules/components/CreateFormRule";
import { ExpandableSearchBar } from "@/components/ui/custom/expandable-searchbar";
import { IFormRules } from "@/data/interfaces/form-rules.interface";
import { useFormRules } from "@/features/form-rules/hooks/useFormRules";
import { DraggableListItem } from "@/components/ui/custom/draggable-list-item";
import EmptyState from "@/components/ui/custom/empty-state";
import DraggableListItemPagination from "@/components/ui/custom/draggable-list-item-pagination";
import WSDraggableContainer from "@/components/ui/custom/ws-draggable-items-container";
import ConfirmationModal from "@/components/ui/custom/confirmation-modal";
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

const FormRules: React.FC = () => {
  const {
    isLoading,
    isSubmitting,
    isFetching,
    filteredAndSortedRules,
    isFetchingRuleDetails,
    ruleId,
    totalRecords,
    pageCount,
    canWrite,
    isModalOpen,
    ruleToEdit,
    searchInput,
    pagination,
    draggedItemIndex,
    dragOverIndex,
    formRuleToToggle,
    isConfirmModalOpen,
    setIsConfirmModalOpen,
    handleToggleStatusClick,
    handleConfirmToggle,
    setSearchInput,
    setPagination,
    openCreateModal,
    openEditModal,
    closeModal,
    handleDragStart,
    handleDragOver,
    handleDrop,
    handleDragEnd,
  } = useFormRules();

  if (isLoading) {
    return <PageLoader />;
  }

  return (
    <>
      <WSDraggableContainer>
        <div className="shrink-0">
          <PageTitle>Form Rules</PageTitle>
          <AlertMessage variant="primary" className="mt-2 mb-4">
            Note: The first matching form rule will be applied to cases with
            matching conditions. (Order matters)
          </AlertMessage>
          <div className="flex justify-end items-center mb-2 space-x-3 border-y py-3">
            <ExpandableSearchBar
              value={searchInput}
              onSearchChange={setSearchInput}
              placeholder="Search..."
            />

            {canWrite && (
              <Button
                onClick={openCreateModal}
                disabled={isSubmitting || isFetching}
              >
                <Plus size={18} /> New Form Rule
              </Button>
            )}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto pt-2 pr-1">
          {isFetching && filteredAndSortedRules.length === 0 && <PageLoader />}
          {!isFetching && filteredAndSortedRules.length === 0 && <EmptyState />}
          {filteredAndSortedRules.map((data: IFormRules, index: number) => (
            <DraggableListItem
              key={data.id}
              data={data}
              index={index}
              canWrite={canWrite}
              isSubmitting={isSubmitting}
              onDragStart={handleDragStart}
              onDragOver={handleDragOver}
              onDrop={handleDrop}
              onDragEnd={handleDragEnd}
              onItemClick={openEditModal}
              className="draggable-item"
              dragOverIndex={dragOverIndex}
              draggedItemIndex={draggedItemIndex}
              actions={
                <>
                  <StatusBadge isActive={data.is_active} />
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
                            handleToggleStatusClick(data);
                          }}
                        >
                          Mark as {data.is_active ? "Inactive" : "Active"}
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

        {(totalRecords > 0 || pagination.pageIndex > 0) && (
          <div className="shrink-0">
            <DraggableListItemPagination
              totalRecords={totalRecords}
              pagination={pagination}
              pageCount={pageCount}
              isSubmitting={isSubmitting}
              onPaginationChange={setPagination}
            />
          </div>
        )}
      </WSDraggableContainer>

      {isModalOpen && (
        <CreateFormRule
          onClose={closeModal}
          order={totalRecords + 1}
          formRuleForEdit={ruleToEdit}
          isFetchingDetails={!!ruleId && isFetchingRuleDetails}
        />
      )}
      {formRuleToToggle && (
        <ConfirmationModal
          open={isConfirmModalOpen}
          onOpenChange={setIsConfirmModalOpen}
          title="Confirm Status Change"
          description={
            <>
              Are you sure you want to mark Form Rule{" "}
              <strong>{formRuleToToggle.name}</strong> as{" "}
              <strong>
                {formRuleToToggle.is_active ? "Inactive" : "Active"}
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

export default FormRules;
