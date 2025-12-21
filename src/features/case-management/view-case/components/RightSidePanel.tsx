import React, { useMemo, useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, Check, Workflow, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import DynamicApprovalFlow from "@/features/case-management/view-case/components/DynamicApprovalFlow";
import {
  ExtraSmallText,
  Paragraph,
  SmallText,
} from "@/components/ui/custom/typography";
import AssignUserModal from "./execute-workflow-step/AssignUserModal";
import AcceptCase from "./AcceptCase";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  useGetCaseTatRemindersQuery,
  useUpdateTatApprovalMutation,
} from "@/store/case-management/updateCaseApiSlice";
import { TatApprovalStatus } from "@/data/enums/case-management.enums";
import { handleError } from "@/utils/shared.utils";
import { toastApi } from "@/components/toast/ToastProvider";
import { AiOutlineNotification } from "react-icons/ai";
import { MdOutlineArrowForward } from "react-icons/md";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea-sanitize";
import CaseActionsNew from "./execute-workflow-step/CaseActionsNew";
import TabButton from "@/components/ui/custom/tab-button";
import { useForm } from "react-hook-form";
import { transformFormFields } from "@/utils/form-field-transformer";
import EmptyState from "@/components/ui/custom/empty-state";
import { QuickViewFieldsRenderer } from "@/components/forms/form-renderer/QuickViewFieldsRenderer";

interface ActionConfig {
  canPerform: boolean;
  config: {
    label?: string;
  } | null;
}

interface RightSidePanelProps {
  show: boolean;
  caseData: any;
  caseLoading: boolean;
  activeGroupLevel: any;
  formFields: any;
  caseId: string;
  fmr1MappingId: string;
  onSaveFormFields: (payload: any) => Promise<void>;
  onViewAllApprovals: () => void;
  onDataUpdate: () => void;
  activeSideTab: string;
  onTabChange: (tab: string) => void;
  onToggleFullScreen: () => void;
  refetchWorkflow: () => void;
  permissions: {
    sendBack: ActionConfig;
    sendForApproval: ActionConfig;
    approveAndForward: ActionConfig;
    approveAndPushToNext: ActionConfig;
    assignUser: ActionConfig;
    reassign: ActionConfig;
    assignGroup: ActionConfig;
    shouldShowSeparator: boolean;
  };
  onSendBack: () => void;
  onSendForApproval: () => void;
  onApproveAndForward: () => void;
  onSubmitToNext: () => void;
  onAssignUser: () => void;
  onReassign: () => void;
  onAssignGroup: () => void;
  onOpenAuditLogs: () => void;
  onOpenTatExtension: (defaultTab: "requests" | "approvals") => void;
  formsData: any;
  caseReferenceId: string;
  activeMainTab: string;
  userRole: string;
  showAcceptCaseModal: boolean;
  onAcceptCaseSuccess: () => void;
  canWrite: boolean;
}

const RightSidePanel: React.FC<RightSidePanelProps> = ({
  show,
  caseData,
  activeGroupLevel,
  formFields,
  caseId,
  onViewAllApprovals,
  activeMainTab,
  activeSideTab,
  onTabChange,
  refetchWorkflow,
  permissions,
  onSendBack,
  onSendForApproval,
  onApproveAndForward,
  onSubmitToNext,
  onAssignUser,
  onAssignGroup,
  onReassign,
  showAcceptCaseModal,
  onAcceptCaseSuccess,
  canWrite,
}) => {
  const [assignUserModalLevel, setAssignUserModalLevel] = useState(null);
  const [approverRemark, setApproverRemark] = useState("");
  const [isPopoverOpen, setIsPopoverOpen] = useState(false);
  const [remarkError, setRemarkError] = useState<string | null>(null);
  const [selectedRequest, setSelectedRequest] = useState<any | null>(null);
  const tabs = useMemo(() => {
    const tabs = [];
    tabs.push({ icon: <Workflow />, label: "Workflow" });

    return tabs;
  }, [activeMainTab]);

  const {
    register,
    setValue,
    getValues,
    control,
    formState: { errors },
  } = useForm();
  const updateTabLabel = useMemo(() => {
    const mapping = caseData?.case_form_type_mapping;
    const formName = mapping?.[0]?.form_type?.name || "Form";
    return `Update ${formName}`;
  }, [caseData]);

  const {
    data: reminders,
    isLoading: areRemindersLoading,
    refetch,
  } = useGetCaseTatRemindersQuery(caseId ?? "", { skip: !caseId });

  const [updateTatApproval, { isLoading: isUpdating }] =
    useUpdateTatApprovalMutation();

  const activeRequest = useMemo(
    () =>
      selectedRequest ||
      (reminders && reminders.length > 0 ? reminders[0] : undefined),
    [reminders, selectedRequest]
  );

  const assignedUsersToThisCase = useMemo(() => {
    if (!activeGroupLevel || !Array.isArray(activeGroupLevel)) return [];
    const group = activeGroupLevel[0]?.case_group_level;
    if (!group || !Array.isArray(group.case_user_level)) return [];
    const activeUsers = group.case_user_level.filter(
      (userLevel: any) =>
        userLevel.latest_case_step_status?.step_status === "ACTIVE"
    );
    return activeUsers.map((userLevel: any) => {
      const user = userLevel.assigned_user;
      return {
        id: userLevel.assigned_user_id,
        name: `${user?.first_name ?? ""} ${user?.middle_name ?? ""} ${
          user?.last_name ?? ""
        }`.trim(),
      };
    });
  }, [activeGroupLevel]);

  const caseGroupLevelId = activeGroupLevel?.[0]?.case_group_level?.id;

  const hasEditPermission = useMemo(() => {
    if (!formFields || !Array.isArray(formFields)) {
      return false;
    }
    return formFields.some((field) =>
      field.permissions?.some((p: any) => p.permission === "EDIT")
    );
  }, [formFields]);

  const handleSubmit = async (status: TatApprovalStatus) => {
    if (!activeRequest) return;

    if (!approverRemark.trim()) {
      setRemarkError("This field is required.");
      return;
    }
    setRemarkError(null);

    try {
      await updateTatApproval({
        requestId: activeRequest.id,
        payload: { status, approver_remark: approverRemark },
        caseId,
      }).unwrap();
      toastApi.success(
        `Request has been successfully ${status.toLowerCase()}.`
      );
      setIsPopoverOpen(false);
      setSelectedRequest(null);
      setApproverRemark("");
      refetch();
    } catch (error) {
      handleError(error);
      toastApi.error("Failed to process the request. Please try again.");
    }
  };

  const requestDetails = activeRequest?.tat_extension_request;
  const requesterName = requestDetails
    ? `${requestDetails.requested_from_user.first_name} ${
        requestDetails.requested_from_user.middle_name || ""
      } ${requestDetails.requested_from_user.last_name}`
        .replace(/\s+/g, " ")
        .trim()
    : "";
  const extensionDays = requestDetails?.tat_extension_days;

  const orderedDetails = activeRequest
    ? [
        { label: "Case ID", value: requestDetails?.case.case_id },
        { label: "Requested By", value: requesterName },
        { label: "Extension Duration", value: `${extensionDays} Days` },
        {
          label: "Requested On",
          value: requestDetails
            ? new Date(requestDetails.requested_at).toLocaleString()
            : "-",
        },
        {
          label: "Approved On",
          value: activeRequest.approved_at
            ? new Date(activeRequest.approved_at).toLocaleString()
            : null,
        },
        {
          label: "Reason for Request",
          value: requestDetails?.requester_remark,
        },
        { label: "Approver Remark", value: activeRequest.approver_remark },
      ].filter((item) => item.value !== null && item.value !== undefined)
    : [];
  useEffect(() => {
    if (!hasEditPermission && activeSideTab === updateTabLabel) {
      onTabChange("Case Details");
    }
  }, [hasEditPermission, activeSideTab, updateTabLabel, onTabChange]);

  const createActionProps = (action: ActionConfig, defaultLabel: string) => ({
    canPerform: action.canPerform,
    label: action.config?.label || defaultLabel,
  });

  const remindersCount = reminders?.length || 0;
  const showApprovalRequest = !areRemindersLoading && remindersCount > 0;

  const handlePopoverOpenChange = (open: boolean) => {
    setIsPopoverOpen(open);
    if (!open) {
      setSelectedRequest(null);
      setApproverRemark("");
      setRemarkError(null);
    }
  };

  useEffect(() => {
    setSelectedRequest(null);
    setApproverRemark("");
    setRemarkError(null);
    setIsPopoverOpen(false);
  }, [caseId]);

  const allActionsForCheck = [
    permissions.sendBack,
    permissions.sendForApproval,
    permissions.approveAndForward,
    permissions.approveAndPushToNext,
    permissions.assignUser,
    permissions.assignGroup,
    permissions.reassign,
  ];

  const transformedFields = useMemo(() => {
    return transformFormFields(formFields);
  }, [formFields]);

  const quickViewFields = transformedFields.filter(
    (field) => field.is_quick_view
  );

  const hasActions = allActionsForCheck.some((a) => a.canPerform);

  if (!show) {
    return null;
  }

  return (
    <div
      className={`relative flex flex-col h-full min-h-0 transition-all duration-300 ${
        show ? "w-[21%] border-l flex-shrink-0" : "w-0 border-none"
      }`}
    >
      {showApprovalRequest && (
        <div className="p-4 w-full">
          <Popover open={isPopoverOpen} onOpenChange={handlePopoverOpenChange}>
            <PopoverTrigger asChild>
              <Button variant="outline" className="relative pr-5 w-full">
                <div className="text-primary">
                  <AiOutlineNotification className="h-5 w-5" />
                </div>
                <div className="text-left">
                  <SmallText variant="primary">
                    TAT Extension Approval Request
                  </SmallText>
                </div>

                {/* Ping effect background */}
                <span className="absolute -top-1 -right-1 inline-flex h-5 w-5 rounded-full bg-primary opacity-75 animate-ping"></span>

                {/* Badge with number */}
                <span className="absolute -top-1 -right-1 inline-flex h-5 w-5 items-center justify-center rounded-full bg-primary text-white text-[10px] font-medium">
                  {remindersCount}
                </span>
              </Button>
            </PopoverTrigger>

            <PopoverContent className="w-96 p-0" align="end">
              {remindersCount > 1 && !selectedRequest ? (
                <div>
                  <div className="p-4 border-b">
                    <Paragraph>Pending Extension Requests</Paragraph>
                  </div>
                  <ul className="divide-y max-h-80 overflow-y-auto">
                    {reminders?.map((req: any) => {
                      const details = req.tat_extension_request;
                      const name = details
                        ? `${details.requested_from_user.first_name} ${details.requested_from_user.last_name}`
                        : "Unknown User";
                      const days = details?.tat_extension_days || 0;
                      return (
                        <li
                          key={req.id}
                          onClick={() => setSelectedRequest(req)}
                          className="p-3 hover:bg-muted-footer cursor-pointer transition-colors"
                        >
                          <SmallText className="flex justify-between items-center">
                            <span>
                              <span>{name}</span> requested an extension of{" "}
                              {days} day
                              {days > 1 ? "s" : ""}.
                            </span>{" "}
                            <MdOutlineArrowForward />
                          </SmallText>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ) : activeRequest ? (
                <div>
                  <div className="flex items-center gap-2 p-3 border-b">
                    {remindersCount > 1 && (
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => {
                          setSelectedRequest(null);
                          setApproverRemark("");
                          setRemarkError(null);
                        }}
                      >
                        <ArrowLeft className="h-4 w-4" />
                      </Button>
                    )}
                    <Paragraph>Extension Request Details</Paragraph>
                  </div>

                  <div className="space-y-4 p-4">
                    <div className="grid grid-cols-2 gap-3">
                      {orderedDetails.map((item) => (
                        <div
                          key={item.label}
                          className={`${
                            item.label === "Reason for Request" ||
                            item.label === "Approver Remark"
                              ? "col-span-2"
                              : ""
                          }`}
                        >
                          <ExtraSmallText variant="muted">
                            {item.label}:
                          </ExtraSmallText>
                          <SmallText className="block break-words">
                            {item.value || "-"}
                          </SmallText>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="px-4 pb-4 space-y-2">
                    <Label htmlFor="approver-remark">
                      Remark <span className="text-red-500">*</span>
                    </Label>
                    <Textarea
                      id="approver-remark"
                      placeholder="Add a remark..."
                      value={approverRemark}
                      onChange={(e) => {
                        setApproverRemark(e.target.value);
                        if (remarkError) {
                          setRemarkError(null);
                        }
                      }}
                    />
                    {remarkError && (
                      <p className="text-red-500 text-xs">{remarkError}</p>
                    )}
                  </div>

                  <div className="flex justify-end gap-2 p-3 bg-muted-footer border-t">
                    <Button
                      variant="outline"
                      className="border-green text-green hover:bg-green hover:text-white flex items-center gap-1"
                      onClick={() => handleSubmit(TatApprovalStatus.APPROVED)}
                      disabled={isUpdating}
                    >
                      <Check size={16} />
                      <span>Approve</span>
                    </Button>
                    <Button
                      variant="outline"
                      className="border-red text-red hover:bg-red hover:text-white flex items-center gap-1"
                      onClick={() => handleSubmit(TatApprovalStatus.REJECTED)}
                      disabled={isUpdating}
                    >
                      <X size={16} />
                      <span>Reject</span>
                    </Button>
                  </div>
                </div>
              ) : null}
            </PopoverContent>
          </Popover>
        </div>
      )}
      {hasActions && (
        <div
          className={`px-4 pb-[7px] ${showApprovalRequest ? "" : "pt-[6px]"}`}
        >
          <CaseActionsNew
            sendBack={createActionProps(permissions.sendBack, "Send Back")}
            sendForApproval={createActionProps(
              permissions.sendForApproval,
              "Send for Approval"
            )}
            approveAndForward={createActionProps(
              permissions.approveAndForward,
              "Approve & Forward"
            )}
            approveAndPushToNext={createActionProps(
              permissions.approveAndPushToNext,
              "Approve & Push to Next"
            )}
            assignUser={createActionProps(
              permissions.assignUser,
              "Assign User"
            )}
            reassign={createActionProps(permissions.reassign, "Reassign")}
            assignGroup={createActionProps(
              permissions.assignGroup,
              "Assign Group"
            )}
            onSendBack={onSendBack}
            onSendForApproval={onSendForApproval}
            onApproveAndForward={onApproveAndForward}
            onSubmitToNext={onSubmitToNext}
            onAssignUser={onAssignUser}
            onReassign={onReassign}
            onAssignGroup={onAssignGroup}
            canWrite={canWrite}
          />
        </div>
      )}

      {showAcceptCaseModal && (
        <AcceptCase
          assignedUsers={assignedUsersToThisCase}
          caseGroupLevelId={caseGroupLevelId}
          onSuccess={onAcceptCaseSuccess}
        />
      )}

      <div className="flex-1 min-h-0 overflow-y-auto">
        <div className="">
          <div
            className={`flex justify-between gap-2 border-b px-4 sticky top-0 bg-white z-10 shrink-0 mb-2 ${
              hasActions && "border-t"
            }`}
          >
            {tabs.map((tab, index) => (
              <TabButton
                key={index}
                label={tab.label}
                icon={tab.icon}
                isActive={activeSideTab === tab.label}
                onClick={() => onTabChange(tab.label)}
                className={
                  tabs.length === 1
                    ? "w-full !py-1.5"
                    : "w-1/2 !py-[7px] h-[49px]"
                }
              />
            ))}
          </div>
          {activeSideTab === "Workflow" && (
            <div>
              <div className="px-4">
                {activeGroupLevel?.map((group: any) => {
                  const groupName = group?.case_group_level?.group?.name;

                  return (
                    <div key={group.id} className="my-3">
                      <div className="flex justify-between items-center">
                        <Paragraph>{groupName}</Paragraph>
                      </div>
                      <DynamicApprovalFlow
                        approvalData={[group.case_group_level]}
                        onAssignUserClick={(level) =>
                          setAssignUserModalLevel(level)
                        }
                        canAssignUser={true}
                      />
                    </div>
                  );
                })}
              </div>
              <Button
                variant="link"
                className="border-y w-full rounded-none font-light text-primary cursor-pointer text-sm flex hover:no-underline items-center justify-end"
                onClick={onViewAllApprovals}
              >
                View All <ArrowRight size={14} />
              </Button>
            </div>
          )}
          {activeSideTab === "Quick View" && (
            <div className="px-4 pt-2 pb-4">
              {quickViewFields.length > 0 ? (
                <QuickViewFieldsRenderer
                  fields={quickViewFields}
                  register={register}
                  control={control}
                  errors={errors}
                  setValue={setValue}
                  getValues={getValues}
                  caseId={caseId}
                  viewMode={true}
                />
              ) : (
                <EmptyState title="" description="No Quick View Fields" />
              )}
            </div>
          )}
        </div>
      </div>
      <AssignUserModal
        isOpen={!!assignUserModalLevel}
        onClose={() => setAssignUserModalLevel(null)}
        caseUserLevel={assignUserModalLevel}
        caseId={caseId}
        activeGroupLevel={activeGroupLevel}
        refetchWorkflow={refetchWorkflow}
      />
    </div>
  );
};

export default RightSidePanel;
