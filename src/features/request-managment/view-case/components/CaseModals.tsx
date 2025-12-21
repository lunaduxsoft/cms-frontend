import React from "react";
import SubmitRequestModal from "./SubmitRequestModal";
import AuditLogs from "./AuditLogs";
import ImageAuditLogs from "./ImageAuditLogs";
import WorkflowAuditLogs from "./WorkflowAuditLogs";

interface ModalProps {
  requestData: any;
  requestId: string;
  isSubmitRequestOpen: boolean;
  onCloseSubmitRequest: () => void;
  isAuditLogsOpen: boolean;
  onCloseAuditLogs: () => void;
  isImageAuditLogsOpen: boolean;
  onCloseImageAuditLogs: () => void;
  isWorkflowAuditLogsOpen: boolean;
  onCloseWorkflowAuditLogs: () => void;
}

const CaseModals: React.FC<ModalProps> = ({
  requestData,
  requestId,
  isSubmitRequestOpen,
  onCloseSubmitRequest,
  isAuditLogsOpen,
  onCloseAuditLogs,
  isImageAuditLogsOpen,
  onCloseImageAuditLogs,
  isWorkflowAuditLogsOpen,
  onCloseWorkflowAuditLogs,
}) => {
  return (
    <>
      <SubmitRequestModal
        isOpen={isSubmitRequestOpen}
        onClose={onCloseSubmitRequest}
        requestData={requestData}
      />
      <AuditLogs
        isOpen={isAuditLogsOpen}
        onClose={onCloseAuditLogs}
        requestId={requestId}
      />
      <ImageAuditLogs
        isOpen={isImageAuditLogsOpen}
        onClose={onCloseImageAuditLogs}
        requestId={requestId}
      />
      <WorkflowAuditLogs
        isOpen={isWorkflowAuditLogsOpen}
        onClose={onCloseWorkflowAuditLogs}
        requestId={requestId}
      />
    </>
  );
};

export default CaseModals;
