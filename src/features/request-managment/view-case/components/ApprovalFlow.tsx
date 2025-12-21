import React, { useMemo, useState } from "react";
import {
  Paragraph,
  SmallText,
  ExtraSmallText,
} from "@/components/ui/custom/typography";
import { iconMap } from "@/utils/icon-map";
import { useRequestManagementWorkflowData } from "../hooks/useRMWorkflowData";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { formatDateTimeToLocal } from "@/utils/shared.utils";
import SheetModal from "@/components/ui/custom/sheet-modal";
import AlertMessage from "@/components/ui/custom/alert";
import { useRequestManagementCase } from "../hooks/useRequestManagementCase";
import { Dot } from "lucide-react";

interface ApprovalFlowProps {
  requestId: string;
  onOpenWorkflowAuditLogs: () => void;
}

const ApprovalFlow: React.FC<ApprovalFlowProps> = ({
  requestId,
  onOpenWorkflowAuditLogs,
}) => {
  const [approvalModal, setApprovalModal] = useState(false);
  const CurrentApproverIcon = iconMap["CurrentApprover"];

  const { activeApprovalLevel, approvalWorkflow } =
    useRequestManagementWorkflowData({ requestId });
  const { requestData } = useRequestManagementCase();

  const isError = activeApprovalLevel?.isError;
  const isLoading =
    activeApprovalLevel?.isLoading || activeApprovalLevel?.isFetching;

  const currentSnapshot =
    activeApprovalLevel?.data?.approval_workflow_level_snapshots?.[0];

  const currentApproverName = useMemo(() => {
    const user = currentSnapshot?.assigned_user;
    if (!user) return "N/A";
    const { first_name = "", middle_name = "", last_name = "" } = user;
    return [first_name, middle_name, last_name].filter(Boolean).join(" ");
  }, [currentSnapshot]);

  const initials = useMemo(() => {
    if (currentApproverName === "N/A") return "NA";
    return currentApproverName
      .split(" ")
      .map((n) => n[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();
  }, [currentApproverName]);

  const currentApproverTimeStamp = useMemo(() => {
    const statusArray = currentSnapshot?.request_step_status;
    if (!Array.isArray(statusArray) || statusArray.length === 0) return null;
    return statusArray[statusArray.length - 1]?.started_at || null;
  }, [currentSnapshot]);

  if (isLoading) {
    return (
      <div className="p-8 text-center text-muted-foreground">
        Loading current approver…
      </div>
    );
  }

  let showNoActiveApprover = false;

  if (isError) {
    const error = activeApprovalLevel?.error;

    const fetchError =
      error && typeof error === "object" && "status" in error
        ? (error as { status: number; data?: any })
        : null;

    const errorStatus = fetchError?.status;
    const errorMessage =
      fetchError?.data?.message || "Failed to load approval flow data.";

    if (errorStatus === 404) {
      showNoActiveApprover = true;
    } else if (
      requestData?.status !== "UNSUBMITTED" &&
      requestData?.status !== "APPROVED"
    ) {
      return (
        <div className="p-8 text-center text-red-500">
          <AlertMessage variant="destructive">{errorMessage}</AlertMessage>
        </div>
      );
    }
  }

  const approvalLevels =
    approvalWorkflow?.data?.approval_workflow_level_snapshots || [];

  const getUserName = (user: any) => {
    if (!user) return "N/A";
    return `${user.first_name || ""} ${user.last_name || ""}`.trim();
  };

  return (
    <div>
      <div className="border-b p-4 px-8 flex justify-between w-full gap-4 items-center">
        <div className="flex gap-2 items-center">
          <CurrentApproverIcon />
          <Paragraph fontWeight="medium">Current Approver</Paragraph>
        </div>
        <button
          className="text-primary text-sm"
          onClick={onOpenWorkflowAuditLogs}
        >
          View Workflow Logs
        </button>
      </div>

      <div className="p-4 px-8">
        <div className="flex gap-3 items-start">
          {showNoActiveApprover ? (
            <div className="w-full">
              <SmallText variant="muted">
                No active approver for this request.
              </SmallText>
              <button
                className="text-primary text-sm border-t w-full text-left pt-2 mt-2"
                onClick={() => setApprovalModal(true)}
              >
                View Approval Flow
              </button>
            </div>
          ) : requestData?.status === "UNSUBMITTED" ||
            requestData?.status === "APPROVED" ? (
            <div className="w-full">
              <SmallText variant="muted">
                {requestData?.status === "UNSUBMITTED"
                  ? "This request is currently unsubmitted."
                  : "This request is already approved."}
              </SmallText>
              <button
                className="text-primary text-sm border-t w-full text-left pt-2 mt-2"
                onClick={() => setApprovalModal(true)}
              >
                View Approval Flow & Comments
              </button>
            </div>
          ) : (
            <>
              <Avatar className="relative z-10" title={currentApproverName}>
                <AvatarFallback>{initials}</AvatarFallback>
              </Avatar>

              <div className="w-full">
                <SmallText className="capitalize" fontWeight="medium">
                  {currentApproverName}
                </SmallText>

                {currentApproverTimeStamp && (
                  <ExtraSmallText className="text-yellow">
                    Started on {formatDateTimeToLocal(currentApproverTimeStamp)}
                  </ExtraSmallText>
                )}

                <button
                  className="text-primary text-sm border-t w-full text-left pt-2 mt-2"
                  onClick={() => setApprovalModal(true)}
                >
                  View Approval Flow & Comments
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      <SheetModal
        title="Approval Flow"
        isOpen={approvalModal}
        onClose={() => setApprovalModal(false)}
        hideFooter
      >
        <div className="h-full overflow-y-auto p-6">
          {approvalLevels.map((level: any, index: number) => {
            const { assigned_user, request_step_status, sequence_order } =
              level;

            const name = getUserName(assigned_user);
            const initials = name
              .split(" ")
              .map((n) => n[0])
              .join("")
              .slice(0, 2)
              .toUpperCase();

            const isLast = index === approvalLevels.length - 1;

            let submittedOn = null;
            if (sequence_order === 0 && request_step_status.length > 0) {
              submittedOn = request_step_status[0].started_at;
            }

            const latest = request_step_status[request_step_status.length - 1];
            const isSentBack = latest?.step_status === "SENT_BACK";

            const receivedOn = sequence_order !== 0 ? latest?.started_at : null;
            const approvedOn =
              sequence_order !== 0 ? latest?.completed_at : null;

            return (
              <div key={level.id} className="flex gap-4 relative pb-10">
                {!isLast && (
                  <div className="absolute left-4 top-8 w-0.5 bg-gray-300 h-full" />
                )}

                <Avatar>
                  <AvatarFallback>{initials}</AvatarFallback>
                </Avatar>

                <div className="flex flex-col w-full gap-0">
                  <SmallText fontWeight="medium" className="flex gap-2">
                    {name},{" "}
                    <span className="font-light">
                      {sequence_order !== 0
                        ? `Approver - Level ${sequence_order}`
                        : "Submitter"}
                    </span>
                  </SmallText>

                  {sequence_order === 0 && (
                    <ExtraSmallText
                      variant="muted"
                      className="flex gap-0 items-center"
                    >
                      Submitted on
                      <Dot />{" "}
                      {submittedOn ? formatDateTimeToLocal(submittedOn) : "-"}
                    </ExtraSmallText>
                  )}

                  {sequence_order !== 0 && (
                    <>
                      <ExtraSmallText
                        variant="muted"
                        className="flex gap-0 items-center"
                      >
                        Received <Dot />{" "}
                        {receivedOn ? formatDateTimeToLocal(receivedOn) : "-"}
                      </ExtraSmallText>
                      <ExtraSmallText
                        variant="muted"
                        className="flex gap-0 items-center"
                      >
                        {isSentBack ? "Sent Back" : "Approved"} <Dot />{" "}
                        {approvedOn ? formatDateTimeToLocal(approvedOn) : "-"}
                      </ExtraSmallText>
                    </>
                  )}

                  <div className="border rounded px-4 p-2 mt-1">
                    <ExtraSmallText variant="muted" className="mb-1">
                      Comments
                    </ExtraSmallText>

                    {request_step_status.length === 0 ? (
                      <ExtraSmallText>—</ExtraSmallText>
                    ) : (
                      request_step_status.map((step: any) => (
                        <ExtraSmallText key={step.id} className="block pb-1">
                          {step.remark || "—"}
                        </ExtraSmallText>
                      ))
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </SheetModal>
    </div>
  );
};

export default ApprovalFlow;
