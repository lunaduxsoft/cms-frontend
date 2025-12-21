import React, { useState, useMemo } from "react";
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea-sanitize";
import { toastApi } from "@/components/toast/ToastProvider";
import { handleError } from "@/utils/shared.utils";
import {
  useSubmitRequestMutation,
  useExecuteApprovalWorkflowStepMutation,
} from "@/store/request-management/requestManagementApiSlice";
import { ApprovalLevelCta } from "@/data/enums/request-management.enums";
import { IoMdSend } from "react-icons/io";
import { BiSolidDislike, BiSolidLike } from "react-icons/bi";
import { IoArrowForwardCircle } from "react-icons/io5";
import CancelButton from "@/components/ui/custom/cancel-button";
import SubmitButton from "@/components/ui/custom/submit-button";
import { useRequestManagementWorkflowData } from "../hooks/useRMWorkflowData";
import { useGetAllUsersQuery } from "@/store/workspace_settings/team/usersApiSlice";
import { SmallText } from "@/components/ui/custom/typography";
import SearchSelect from "@/components/ui/custom/search-select";

interface RequestActionProps {
  requestData: any;
  ctaType: ApprovalLevelCta;
  workflowUsers?: { id: string; name: string }[];
  onSuccess?: () => void;
}

const RequestAction: React.FC<RequestActionProps> = ({
  requestData,
  ctaType,
  onSuccess,
}) => {
  const [open, setOpen] = useState(false);
  const [remark, setRemark] = useState("");
  const requestId = useMemo(() => requestData?.id, [requestData]);
  const [nextApproverId, setNextApproverId] = useState<string>("");
  const { activeApprovalLevel } = useRequestManagementWorkflowData({
    requestId,
  });
  const {
    data: allUsersResponse,
    isLoading: isAllUsersLoading,
    isError: isErrorAllUsers,
  } = useGetAllUsersQuery();

  const [submitRequest, { isLoading: isSubmitting }] =
    useSubmitRequestMutation();
  const [executeApprovalWorkflowStep, { isLoading: isExecuting }] =
    useExecuteApprovalWorkflowStepMutation();

  const isLoading = isSubmitting || isExecuting;
  const allUsersOptions = (allUsersResponse?.data ?? []).map((u: any) => {
    const { first_name, last_name, email_id, id } = u;
    const fullName = `${first_name || ""} ${last_name || ""}`.trim();

    return {
      id: id,
      name: `${fullName} (${email_id || ""})`.trim(),
      value: id,
      label: (
        <div className="flex gap-4">
          <div className="flex flex-col">
            <SmallText>{fullName}</SmallText>
            <SmallText variant="muted">{email_id}</SmallText>
          </div>
        </div>
      ),
    };
  });

  // Get latest step ID for non-submit actions
  const latestStepId = useMemo(() => {
    const steps =
      activeApprovalLevel?.data?.approval_workflow_level_snapshots?.[0]
        ?.request_step_status;
    if (Array.isArray(steps) && steps.length > 0) {
      return steps[steps.length - 1]?.id;
    }
    return null;
  }, [activeApprovalLevel?.data]);

  const buttonConfig = useMemo(() => {
    switch (ctaType) {
      case ApprovalLevelCta.SEND_BACK:
        return {
          label: "Revision",
          icon: (
            <div className="w-5 h-5 rounded-full bg-red-600 text-white flex justify-center items-center">
              <BiSolidDislike />
            </div>
          ),
          variant: "outline" as const,
        };
      case ApprovalLevelCta.APPROVE_AND_FORWARD:
        return {
          label: "Approve & Forward",
          icon: <IoMdSend />,
          variant: "outline" as const,
          className: "text-primary border-primary hover:text-primary",
        };
      case ApprovalLevelCta.APPROVE:
        return {
          label: "Approve",
          icon: (
            <div className="w-5 h-5 bg-white rounded-full text-primary flex justify-center items-center !text-[6px]">
              <BiSolidLike />
            </div>
          ),
          variant: "default" as const,
        };
      case ApprovalLevelCta.RECALL:
        return {
          label: "Recall",
          icon: <IoMdSend className="rotate-180 mr-1" />,
          variant: "outline" as const,
          className: "text-muted",
        };
      case ApprovalLevelCta.SUBMIT:
        return {
          label: "Submit Request",
          icon: <IoArrowForwardCircle color="white" />,
          variant: "default" as const,
        };
      default:
        return { label: "Action", icon: null, variant: "default" as const };
    }
  }, [ctaType]);

  const handleSubmit = async () => {
    if (!remark.trim()) {
      toastApi.error("Please add a remark before proceeding.");
      return;
    }

    try {
      let response;
      const status = requestData?.status;

      const isRecalledOrSentBack =
        status === "RECALLED" || status === "SENT_BACK";
      if (ctaType === ApprovalLevelCta.SUBMIT && !isRecalledOrSentBack) {
        // Use /submit-request
        const payload = {
          request_id: requestId,
          remark,
          cta_type: ctaType,
        };
        response = await submitRequest(payload).unwrap();
      } else if (ctaType === ApprovalLevelCta.SUBMIT && isRecalledOrSentBack) {
        if (!latestStepId) {
          toastApi.error("Missing request step information.");
          return;
        }

        const payload: any = {
          request_id: requestId,
          request_step_id: latestStepId,
          cta_type: "SUBMIT_RECALLED",
          remark,
        };

        response = await executeApprovalWorkflowStep(payload).unwrap();
      } else {
        // Use /execute-approval-workflow-step
        if (!latestStepId) {
          toastApi.error("Missing request step information.");
          return;
        }

        const payload: any = {
          request_id: requestId,
          request_step_id: latestStepId,
          cta_type: ctaType,
          remark,
        };
        if (ctaType === ApprovalLevelCta.APPROVE_AND_FORWARD) {
          if (!nextApproverId) {
            toastApi.error("Please select the next approver.");
            return;
          }
          payload.forward_user_id = nextApproverId;
        }
        response = await executeApprovalWorkflowStep(payload).unwrap();
      }

      if (response.success || response.statusCode === 201) {
        toastApi.success(
          response?.data?.message || `${buttonConfig.label} successful.`
        );
        setRemark("");
        setOpen(false);
        onSuccess?.();
      }
    } catch (error) {
      handleError(error);
    }
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant={buttonConfig.variant}
          disabled={isLoading}
          className={`flex items-center gap-2 ${buttonConfig.className || ""}`}
        >
          {buttonConfig.icon}
          {buttonConfig.label}
        </Button>
      </PopoverTrigger>

      <PopoverContent className="w-96 p-6 space-y-4 mr-7">
        {ctaType === ApprovalLevelCta.APPROVE_AND_FORWARD && (
          <div>
            <Label className="mb-1 block">Select Next Approver</Label>

            <SearchSelect
              disabled={isAllUsersLoading || isErrorAllUsers}
              onValueChange={(val) =>
                setNextApproverId(Array.isArray(val) ? val[0] : val)
              }
              value={nextApproverId}
              placeholder="Select User"
              options={allUsersOptions}
              search={true}
              className="w-full"
            />
          </div>
        )}

        <div>
          <Label htmlFor="remarks-textarea" className="mb-1 block">
            Comments <span className="text-red-500">*</span>
          </Label>
          <Textarea
            id="remarks-textarea"
            placeholder="Enter your remarks..."
            value={remark}
            onChange={(e) => setRemark(e.target.value)}
            className="min-h-[150px]"
          />
        </div>

        <div className="flex justify-end gap-2 pt-3">
          <CancelButton
            variant="outline"
            size="sm"
            onClick={() => {
              setOpen(false);
              setRemark("");
            }}
          >
            Cancel
          </CancelButton>
          <SubmitButton
            size="sm"
            disabled={!remark.trim() || isLoading}
            onClick={handleSubmit}
            className={`${
              buttonConfig.label === "Revision"
                ? "bg-red-600 border-red-600 hover:bg-red-700 hover:border-red-700"
                : ""
            }`}
          >
            {isLoading ? "Processing..." : buttonConfig.label}
          </SubmitButton>
        </div>
      </PopoverContent>
    </Popover>
  );
};

export default RequestAction;
