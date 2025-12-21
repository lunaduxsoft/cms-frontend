import React from "react";
import SheetModal from "@/components/ui/custom/sheet-modal";
import { Filter, ListChecks, UserPlus } from "lucide-react";
import PageLoader from "@/components/ui/custom/page-loader";
import TabButton from "@/components/ui/custom/tab-button";
import { useGetAllUsersQuery } from "@/store/workspace_settings/team/usersApiSlice";

import { useCaseBulkAssign } from "./hooks/useCaseBulkAssign";
import CaseBulkAssignFilterStep from "./components/CaseBulkAssignFilterStep";
import CaseBulkAssignCaseListStep from "./components/CaseBulkAssignCaseListStep";
import CaseBulkAssignAssignUsersStep from "./components/CaseBulkAssignAssignUsersStep";

const CaseBulkAssign: React.FC<{
  isOpen: boolean;
  onClose: () => void;
}> = ({ isOpen, onClose }) => {
  const {
    rules,
    criteriaPattern,
    isSubmitting,
    formData,
    formTypeOptions,
    formOptions,
    viewMode,
    workflowIds,
    workflowCases,
    selectedWorkflowId,
    selectedCaseIds,
    workflowDetails,
    isFetchingWorkflowDetails,
    groupLevelUsers,
    selectedUserMatrix,
    formFields,
    groupUsersByGroupId,
    pushToUserKey,
    setViewMode,
    handleFormInputChange,
    handleRulesChange,
    handlePatternChange,
    handleAssign,
    handleNextFromCaseList,
    handleToggleAllCases,
    handleWorkflowPaginationChange,
    handleToggleCase,
    handleUserSelection,
    resetState,
    handleFinalSubmit,
    handlePushToUserToggle,
  } = useCaseBulkAssign(isOpen, onClose);

  const { data: usersResponse, isLoading: _usersLoading } =
    useGetAllUsersQuery();
  const allUsers = usersResponse?.data ?? [];

  const tabs = [
    {
      key: "FILTER" as const,
      label: "Filter Cases",
      icon: <Filter size={16} />,
      disabled: false,
    },
    {
      key: "CASE_LIST" as const,
      label: "Select Case",
      icon: <ListChecks size={16} />,
      disabled: !workflowIds.length,
    },
    {
      key: "ASSIGN_USERS" as const,
      label: "Assign Users",
      icon: <UserPlus size={16} />,
      disabled: !(selectedCaseIds.length > 0),
    },
  ];

  const handleClose = () => {
    resetState();
    onClose();
  };

  return (
    <SheetModal
      title="Bulk Assign Cases"
      isOpen={isOpen}
      onClose={handleClose}
      cancelText={viewMode === "FILTER" ? "Cancel" : ""}
      onCancel={viewMode === "FILTER" ? handleClose : undefined}
      prevText={viewMode !== "FILTER" ? "Back" : undefined}
      onPrev={
        viewMode === "CASE_LIST"
          ? () => setViewMode("FILTER")
          : viewMode === "ASSIGN_USERS"
          ? () => setViewMode("CASE_LIST")
          : undefined
      }
      nextText={
        viewMode === "FILTER"
          ? "Next"
          : viewMode === "CASE_LIST"
          ? "Assign Users"
          : "Assign"
      }
      onNext={
        viewMode === "FILTER"
          ? handleAssign
          : viewMode === "CASE_LIST"
          ? handleNextFromCaseList
          : viewMode === "ASSIGN_USERS"
          ? handleFinalSubmit
          : undefined
      }
      isNextDisabled={viewMode === "CASE_LIST" && selectedCaseIds.length === 0}
      isNextLoading={isSubmitting}
      maxWidth="max-w-[70%]"
    >
      {isSubmitting && (
        <div className="p-4">
          <PageLoader />
        </div>
      )}

      {!isSubmitting && (
        <div className="overflow-y-auto h-full">
          <div className="flex border-b mb-4 px-5">
            {tabs.map((tab) => (
              <TabButton
                key={tab.key}
                label={tab.label}
                icon={tab.icon}
                isActive={viewMode === tab.key}
                disabled={tab.disabled}
                onClick={() => {
                  if (!tab.disabled) setViewMode(tab.key);
                }}
                className="px-1"
              />
            ))}
          </div>

          <div className="px-5">
            {viewMode === "FILTER" && (
              <CaseBulkAssignFilterStep
                rules={rules}
                criteriaPattern={criteriaPattern}
                formData={formData}
                formTypeOptions={formTypeOptions}
                formOptions={formOptions}
                formFields={formFields}
                onRulesChange={handleRulesChange}
                onPatternChange={handlePatternChange}
                onFormInputChange={handleFormInputChange}
              />
            )}

            {viewMode === "CASE_LIST" && (
              <CaseBulkAssignCaseListStep
                workflowIds={workflowIds}
                workflowCases={workflowCases}
                selectedWorkflowId={selectedWorkflowId}
                selectedCaseIds={selectedCaseIds}
                onToggleCase={handleToggleCase}
                onToggleAllCases={handleToggleAllCases}
                onPaginationChange={handleWorkflowPaginationChange}
                onGoToAssignUsers={handleNextFromCaseList}
              />
            )}

            {viewMode === "ASSIGN_USERS" && (
              <CaseBulkAssignAssignUsersStep
                isFetchingWorkflowDetails={isFetchingWorkflowDetails}
                workflowDetails={workflowDetails}
                groupLevelUsers={groupLevelUsers}
                allUsers={allUsers}
                selectedUserMatrix={selectedUserMatrix}
                onUserSelection={handleUserSelection}
                groupUsersByGroupId={groupUsersByGroupId}
                pushToUserKey={pushToUserKey}
                onPushToUserToggle={handlePushToUserToggle}
              />
            )}
          </div>
        </div>
      )}
    </SheetModal>
  );
};

export default CaseBulkAssign;
