import React from "react";
import Quickview from "./QuickView";
import ImageAttachments from "./ImageAttachments";
import LegalRequirements from "./LegalRequirements";
import ApprovalFlow from "./ApprovalFlow";

interface SideInfoPanelProps {
  requestData: any;
  requestId: string;
  onOpenWorkflowAuditLogs: () => void;
}

const SideInfoPanel: React.FC<SideInfoPanelProps> = ({
  requestData,
  requestId,
  onOpenWorkflowAuditLogs,
}) => {
  return (
    <div className="flex flex-col h-full min-h-0 w-[40%] border-l flex-shrink-0 overflow-y-auto">
      <Quickview requestData={requestData} />
      <ImageAttachments requestId={requestId} status={requestData?.status} />
      {requestData?.status !== "UNSUBMITTED" && (
        <ApprovalFlow
          requestId={requestId}
          onOpenWorkflowAuditLogs={onOpenWorkflowAuditLogs}
        />
      )}
      <LegalRequirements />
    </div>
  );
};

export default SideInfoPanel;
