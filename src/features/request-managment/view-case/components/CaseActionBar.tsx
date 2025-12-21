import React, { useMemo } from "react";
import { useSelector } from "react-redux";
import { Paragraph, SmallText } from "@/components/ui/custom/typography";
import { useRequestManagementWorkflowData } from "../hooks/useRMWorkflowData";
import { RootState } from "@/store/store";
import RequestAction from "./RequestActionPopover";
import {
  ApprovalLevelCta,
  RequestStatus,
} from "@/data/enums/request-management.enums";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
  TooltipProvider,
} from "@/components/ui/tooltip";
import { History } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import MarkAsCompletedAction from "./MarkAsComplete";
import { usePermissions } from "@/routes/context/PermissionContext";
import { actionPermissions } from "@/routes/constants/permissionRouteMapping";

interface CaseActionBarProps {
  requestData: any;
  requestId: string;
  onOpenAuditLogs: () => void;
  onOpenImageAuditLogs: () => void;
}

const CaseActionBar: React.FC<CaseActionBarProps> = ({
  requestData,
  requestId,
  onOpenAuditLogs,
  onOpenImageAuditLogs,
}) => {
  const { activeApprovalLevel, approvalWorkflow } =
    useRequestManagementWorkflowData({
      requestId,
    });
  const noActiveLevel = activeApprovalLevel.noActiveLevel;
  const { hasPermission } = usePermissions();
  const canMarkAsComplete = hasPermission(
    actionPermissions.VIEW_SUBMISSIONS || actionPermissions.VIEW_ALL_REQUESTS
  );
  const user = useSelector((state: RootState) => state.auth.user);

  const currentActiveApproverId = useMemo(() => {
    if (noActiveLevel) return null;
    const snapshot =
      activeApprovalLevel?.data?.approval_workflow_level_snapshots?.[0];
    return snapshot?.assigned_user_id || null;
  }, [activeApprovalLevel.data, noActiveLevel]);

  const loggedInUserId = user?.id || null;

  const isCurrentActiveApprover = loggedInUserId === currentActiveApproverId;

  const statusColor: Record<RequestStatus, string> = {
    APPROVED: "text-green-600",
    SENT_BACK: "text-red-500",
    RECALLED: "text-muted-foreground",
    AWAITING_APPROVAL: "text-yellow-500",
    UNSUBMITTED: "text-yellow-500",
  };
  const statusKey = requestData?.status as RequestStatus;
  const statusClass = statusColor[statusKey] || "text-muted-foreground";

  const workflowUsers = useMemo(() => {
    const list =
      approvalWorkflow?.data?.approval_workflow_level_snapshots || [];

    return [...list].sort(
      (a: any, b: any) => a.sequence_order - b.sequence_order
    );
  }, [approvalWorkflow?.data]);

  const currentApproverIndex = workflowUsers.findIndex(
    (level: any) => level.assigned_user_id === currentActiveApproverId
  );

  const hasNextUser =
    currentApproverIndex !== -1 &&
    currentApproverIndex < workflowUsers.length - 1;

  const isCreatedByLoggedInUser = loggedInUserId === requestData?.created?.id;

  const canApproveAndForward =
    (requestData?.status === "AWAITING_APPROVAL" ||
      requestData?.status === "SENT_BACK") &&
    isCurrentActiveApprover &&
    hasNextUser &&
    !isCreatedByLoggedInUser;

  const shouldShowThreeApproverButtons =
    isCurrentActiveApprover &&
    requestData?.status !== "UNSUBMITTED" &&
    !isCreatedByLoggedInUser;

  return (
    <div className="w-full bg-white">
      <div className="p-4 py-2 border-b flex justify-between items-center shrink-0">
        <div>
          <Paragraph fontWeight="medium">{requestData?.request_id}</Paragraph>
          <SmallText className={`capitalize ${statusClass}`}>
            {requestData?.status?.replace(/_/g, " ").toLowerCase()}
          </SmallText>
        </div>

        <div className="flex gap-2 items-center">
          {(requestData?.status === "UNSUBMITTED" ||
            requestData?.status === "SENT_BACK" ||
            requestData?.status === "RECALLED") &&
            loggedInUserId === requestData?.created?.id && (
              <RequestAction
                requestData={requestData}
                ctaType={ApprovalLevelCta.SUBMIT}
              />
            )}

          {requestData?.status === "AWAITING_APPROVAL" &&
            loggedInUserId === requestData?.created?.id &&
            currentActiveApproverId &&
            currentActiveApproverId !== loggedInUserId && (
              <RequestAction
                requestData={requestData}
                ctaType={ApprovalLevelCta.RECALL}
              />
            )}

          {shouldShowThreeApproverButtons && (
            <>
              {isCurrentActiveApprover && (
                <>
                  <RequestAction
                    requestData={requestData}
                    ctaType={ApprovalLevelCta.SEND_BACK}
                  />

                  {canApproveAndForward && (
                    <RequestAction
                      requestData={requestData}
                      ctaType={ApprovalLevelCta.APPROVE_AND_FORWARD}
                      workflowUsers={workflowUsers.map((level: any) => ({
                        id: level.assigned_user_id,
                        name: `${level.assigned_user?.first_name || ""} ${
                          level.assigned_user?.last_name || ""
                        }`.trim(),
                      }))}
                    />
                  )}

                  <RequestAction
                    requestData={requestData}
                    ctaType={ApprovalLevelCta.APPROVE}
                  />
                </>
              )}
            </>
          )}
          {requestData?.status === "APPROVED" && canMarkAsComplete && (
            <MarkAsCompletedAction requestId={requestId} />
          )}

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <div>
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button variant="outline" size="icon">
                        <History size={16} />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>View Logs</TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </div>
            </DropdownMenuTrigger>

            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuItem onClick={onOpenAuditLogs}>
                Request Audit Logs
              </DropdownMenuItem>

              <DropdownMenuItem onClick={onOpenImageAuditLogs}>
                Image Logs
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </div>
  );
};

export default CaseActionBar;
