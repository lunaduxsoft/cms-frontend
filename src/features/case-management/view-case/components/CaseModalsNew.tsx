import React from "react";
import SheetModal from "@/components/ui/custom/sheet-modal";
import CaseApprovalFlow from "@/features/case-management/view-case/components/CaseApprovalFlow";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import CreateNotice from "./notices/CreateNotice";
import SubmitModal from "./execute-workflow-step/PushToNextDepartment";
import DialogModal from "@/components/ui/custom/dialog";
import TatHistorySection from "../../update-case/components/TatHistorySection";
import AddTask from "./tasks/AddTask";
import StepActionModal from "./execute-workflow-step/StepActionModal";
interface ModalProps {
  isApprovalFlowOpen: boolean;
  isAddNoticeOpen: boolean;
  isAddRemarkOpen: boolean;
  isSubmitModalOpen: boolean;
  isStepActionModalOpen: boolean;
  isTatExtensionModalOpen: boolean;
  isAddTaskOpen: boolean;
  onCloseApprovalFlow: () => void;
  onCloseAddNotice: () => void;
  onCloseAddRemark: () => void;
  onCloseSubmitModal: () => void;
  onCloseStepActionModal: () => void;
  onCloseTatExtensionModal: () => void;
  onCloseAddTask: () => void;
  defaultTatTab: string;
  caseId: string;
  triggerNotice: () => void;
  newRemarkText: string;
  setNewRemarkText: (text: string) => void;
  handleSaveRemark: () => void;
  isSubmittingRemark: boolean;
  pushToNextDepartment: (
    remark: string,
    caseStatusId: string | null,
    caseUserLevelIds: string[],
    caseSubStatusId: string | null,
    caseAssignedDate: Date | undefined
  ) => void;
  selectedDepartmentIds: string[];
  setSelectedDepartmentIds: (value: string[]) => void;
  activeGroupLevel: any;
  caseStatusId: string;
  currentStepAction: any;
  loggedInUserActiveLevel: any;
  submitActionConfig: any;
  onWorkflowSuccess: () => void;
}

const CaseModalsNew: React.FC<ModalProps> = ({
  isApprovalFlowOpen,
  isAddNoticeOpen,
  isAddRemarkOpen,
  isSubmitModalOpen,
  isStepActionModalOpen,
  isTatExtensionModalOpen,
  isAddTaskOpen,
  onCloseApprovalFlow,
  onCloseAddNotice,
  onCloseAddRemark,
  onCloseSubmitModal,
  onCloseStepActionModal,
  onCloseTatExtensionModal,
  onCloseAddTask,
  caseId,
  triggerNotice,
  newRemarkText,
  setNewRemarkText,
  handleSaveRemark,
  isSubmittingRemark,
  pushToNextDepartment,
  selectedDepartmentIds,
  setSelectedDepartmentIds,
  activeGroupLevel,
  caseStatusId,
  currentStepAction,
  loggedInUserActiveLevel,
  submitActionConfig,
  onWorkflowSuccess,
}) => {
  return (
    <>
      {isApprovalFlowOpen && (
        <CaseApprovalFlow
          caseId={caseId}
          isOpen={isApprovalFlowOpen}
          onClose={onCloseApprovalFlow}
        />
      )}
      {isAddNoticeOpen && (
        <CreateNotice
          isOpen={isAddNoticeOpen}
          onClose={onCloseAddNotice}
          caseId={caseId}
          onSuccess={triggerNotice}
        />
      )}
      {isAddRemarkOpen && (
        <SheetModal
          title="Add Remark"
          isOpen={isAddRemarkOpen}
          onClose={onCloseAddRemark}
          onSave={handleSaveRemark}
          isSaving={isSubmittingRemark}
        >
          <div className="p-6">
            <Label htmlFor="remark-textarea">
              Remark<span className="text-red-500 ml-1">*</span>
            </Label>
            <Textarea
              id="remark-textarea"
              placeholder="Enter your remark here..."
              value={newRemarkText}
              onChange={(e) => setNewRemarkText(e.target.value)}
              className="min-h-[120px] mt-1"
              disabled={isSubmittingRemark}
            />
          </div>
        </SheetModal>
      )}
      <AddTask
        isAddTaskOpen={isAddTaskOpen}
        onCloseAddTask={onCloseAddTask}
        activeGroupLevel={activeGroupLevel}
        caseId={caseId}
      />
      {isSubmitModalOpen && (
        <SubmitModal
          isOpen={isSubmitModalOpen}
          onClose={onCloseSubmitModal}
          pushToNextDepartment={pushToNextDepartment}
          selectedDepartmentIds={selectedDepartmentIds}
          setSelectedDepartmentIds={setSelectedDepartmentIds}
          activeGroupLevel={activeGroupLevel}
          caseId={caseId}
          caseStatus={caseStatusId}
          actionConfig={submitActionConfig}
        />
      )}
      {isStepActionModalOpen &&
        currentStepAction &&
        loggedInUserActiveLevel && (
          <StepActionModal
            isOpen={isStepActionModalOpen}
            onClose={onCloseStepActionModal}
            actionConfig={currentStepAction.config}
            caseId={caseId}
            activeUserLevel={{
              id: loggedInUserActiveLevel?.id,
              assigned_user_id: loggedInUserActiveLevel?.assigned_user_id,
            }}
            onSuccessAll={onWorkflowSuccess}
            caseStatus={caseStatusId}
            activeGroupLevelId={
              activeGroupLevel?.[0]?.case_group_level?.id || ""
            }
            caseStepId={loggedInUserActiveLevel?.latest_case_step_status?.id}
            activeGroupLevel={activeGroupLevel}
          />
        )}
      {isTatExtensionModalOpen && (
        <DialogModal
          isOpen={isTatExtensionModalOpen}
          onClose={onCloseTatExtensionModal}
          title="TAT Extension History"
          hideFooter={true}
          className="max-w-[73%] h-[79vh]"
          childClassName="overflow-y-hidden"
        >
          <div className="flex flex-col w-full h-full">
            <TatHistorySection caseId={caseId} />
          </div>
        </DialogModal>
      )}
    </>
  );
};

export default CaseModalsNew;
