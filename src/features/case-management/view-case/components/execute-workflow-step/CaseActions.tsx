import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import SheetModal from "@/components/ui/custom/sheet-modal";
import { BiLike } from "react-icons/bi";
import { BsReverseBackspaceReverse } from "react-icons/bs";
import { PiPaperPlaneRightFill } from "react-icons/pi";
import { Check, ChevronRight, UserRoundPlus } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { CASE_MANAGEMENT_CONFIG } from "@/features/case-management/constants/case-management.constants";
import { useLocation } from "react-router-dom";

interface ActionPermission {
  canPerform: boolean;
  label: string;
}

interface CaseActionsProps {
  sendBack: ActionPermission;
  sendForApproval: ActionPermission;
  approveAndForward: ActionPermission;
  approveAndPushToNext: ActionPermission;
  assignUser: ActionPermission;
  assignGroup: ActionPermission;
  reassign: ActionPermission;
  onSendBack: () => void;
  onSendForApproval: () => void;
  onApproveAndForward: () => void;
  onSubmitToNext: () => void;
  onAssignUser: () => void;
  onReassign: () => void;
  onAssignGroup: () => void;
  canWrite: boolean;
}

const emptyAction = { canPerform: false, label: "" };

const CaseActions: React.FC<CaseActionsProps> = ({
  sendBack = emptyAction,
  sendForApproval = emptyAction,
  approveAndForward = emptyAction,
  approveAndPushToNext = emptyAction,
  assignUser = emptyAction,
  assignGroup = emptyAction,
  reassign = emptyAction,
  onSendBack,
  onSendForApproval,
  onApproveAndForward,
  onSubmitToNext,
  onAssignUser,
  onReassign,
  onAssignGroup,
  canWrite,
}) => {
  const [isActionModalOpen, setIsActionModalOpen] = useState(false);
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const origin = searchParams.get("origin");
  const isActionAllowed = canWrite || origin === "UnAssignedCases";
  const allActions = [
    {
      key: "assignGroup",
      label: assignGroup?.label,
      icon: <UserRoundPlus />,
      isVisible: assignGroup?.canPerform,
      onClick: onAssignGroup,
      variant: "outline" as const,
    },
    {
      key: "sendBack",
      label: sendBack.label,
      icon: <BsReverseBackspaceReverse />,
      isVisible: sendBack.canPerform,
      onClick: onSendBack,
      variant: "outline" as const,
    },
    {
      key: "sendForApproval",
      label: sendForApproval.label,
      icon: <PiPaperPlaneRightFill />,
      isVisible: sendForApproval.canPerform,
      onClick: onSendForApproval,
      variant: "outline" as const,
    },
    {
      key: "approveAndForward",
      label: approveAndForward.label,
      icon: <BiLike />,
      isVisible: approveAndForward.canPerform,
      onClick: onApproveAndForward,
      variant: "outline" as const,
    },
    {
      key: "assignUser",
      label: assignUser.label,
      icon: <UserRoundPlus />,
      isVisible: assignUser.canPerform,
      onClick: onAssignUser,
      variant: "outline" as const,
    },
    {
      key: "reassign",
      label: reassign.label,
      icon: <UserRoundPlus />,
      isVisible: reassign.canPerform,
      onClick: onReassign,
      variant: "outline" as const,
    },
    {
      key: "submitToNext",
      label: approveAndPushToNext.label,
      icon: <Check size={16} />,
      isVisible: approveAndPushToNext.canPerform,
      onClick: onSubmitToNext,
      variant: "outline" as const,
    },
  ];

  const visibleActions = allActions.filter((action) => action.isVisible);

  if (visibleActions.length === 0) {
    return null;
  }

  const handleActionClick = (action: () => void) => {
    action();
    setIsActionModalOpen(false);
  };

  return (
    <>
      <Tooltip>
        <TooltipTrigger asChild>
          <div className="inline-block">
            <Button
              onClick={() => setIsActionModalOpen(true)}
              variant="outline"
              className="font-light"
              disabled={!isActionAllowed}
            >
              Take Action
              <ChevronRight size={16} />
            </Button>
          </div>
        </TooltipTrigger>
        {!isActionAllowed && (
          <TooltipContent>
            <p>{CASE_MANAGEMENT_CONFIG.PERMISSIONS.NO_PERMISSION}</p>
          </TooltipContent>
        )}
      </Tooltip>

      <SheetModal
        title="Take Action"
        isOpen={isActionModalOpen}
        onClose={() => setIsActionModalOpen(false)}
        hideFooter={true}
      >
        <div className="p-6 space-y-3">
          {visibleActions.map((action) => (
            <Button
              key={action.key}
              variant={action.variant}
              className="w-full justify-start font-light py-6 gap-2"
              onClick={() => handleActionClick(action.onClick)}
            >
              {action.icon}
              {action.label}
            </Button>
          ))}
        </div>
      </SheetModal>
    </>
  );
};

export default CaseActions;
