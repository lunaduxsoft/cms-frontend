import React, {
  useCallback,
  useEffect,
  useState,
  useMemo,
  useRef,
} from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "@/store/store";
import { fetchUser } from "@/store/auth/authSlice";
import { Card } from "@/components/ui/card";
import { handleError } from "@/utils/shared.utils";
import { UserLevelCta } from "@/data/enums/workflows.enums";
import { useCaseData } from "@/features/case-management/view-case/hooks/useCaseData";
import { useCasePermissions } from "@/features/case-management/view-case/hooks/useCasePermissions";
import CaseHeader from "@/features/case-management/view-case/components/CaseHeader";
import MainContentPanel from "@/features/case-management/view-case/components/MainContentPanel";
import SideInfoPanel from "@/features/case-management/view-case/components/SideInfoPanel";
import CaseModals from "@/features/case-management/view-case/components/CaseModals";
import {
  caseApiSlice,
  useAddCaseRemarkMutation,
  useGetCaseRemarksQuery,
} from "@/store/case-management/caseManagementApiSlice";
import ViewCaseSkeleton from "@/components/ui/skeleton/ViewCaseSkeleton";
import UpdateFMR, {
  UpdateFMRRef,
} from "@/features/case-management/view-case/components/UpdateFmr";
import CaseActionBar from "@/features/case-management/view-case/components/CaseActionBar";
import { useLazyEvaluateTargetDateQuery } from "@/store/case-management/updateCaseApiSlice";
import { toastApi } from "@/components/toast/ToastProvider";
import { usePermissions } from "@/routes/context/PermissionContext";
import { actionPermissions } from "@/routes/constants/permissionRouteMapping";
import { useCountContext } from "@/contexts/CountContext";
import { postFormDataRequest, postRequest } from "@/utils/api-functions";
import { useActiveGroupLevel } from "@/features/case-management/view-case/hooks/useActiveGroupLevel";

const ViewCase: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const dispatch = useDispatch<AppDispatch>();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeMainTab = searchParams.get("mainTab");
  const activeSideTab = searchParams.get("sideTab");
  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
  const [isFmrFullScreen, setIsFmrFullScreen] = useState(false);
  const [isInvestigationFullScreen, setIsInvestigationFullScreen] =
    useState(false);
  const [defaultTatTab, setDefaultTatTab] = useState("requests");
  const [newRemarkText, setNewRemarkText] = useState("");
  const [isSubmittingRemark, setIsSubmittingRemark] = useState(false);
  const [triggerNotice, setTriggerNotice] = useState(0);
  const [selectedDepartmentIds, setSelectedDepartmentIds] = useState<string[]>(
    []
  );
  const [currentStepAction, setCurrentStepAction] = useState<{
    config: any;
    verb: string;
  } | null>(null);
  const [modalStates, setModalStates] = useState({
    auditLogs: false,
    approvalFlow: false,
    addNotice: false,
    addRemark: false,
    submit: false,
    stepAction: false,
    tatExtension: false,
    addTask: false,
  });
  const updateFmrRef = useRef<UpdateFMRRef | null>(null);

  const user = useSelector((state: RootState) => state.auth.user);
  const selectedRole = user?.groups?.[0]?.name || "Department";
  const [addCaseRemark] = useAddCaseRemarkMutation();
  const [evaluateTargetDate] = useLazyEvaluateTargetDateQuery();
  const { hasPermission } = usePermissions();
  const { refreshAllCounts } = useCountContext();

  const {
    caseData,
    formFields,
    fmr1MappingId,
    fmr1FormId,
    fmr1FormSubmissionId,
    refetch: refetchCaseData,
    refetchFormFieldsOnly,
    loading: caseLoading,
    formNames,
    formTabs,
  } = useCaseData(id);

  const {
    activeGroupLevel,
    loading: activeGroupLoading,
    refetchActiveWorkflow,
  } = useActiveGroupLevel(id);

  const {
    data: remarksResponse,
    isFetching: remarkLoading,
    refetch: refetchRemarks,
  } = useGetCaseRemarksQuery(
    { caseId: caseData?.id },
    { skip: activeMainTab !== "Case Remarks" }
  );

  const remarks = remarksResponse?.data || [];
  const permissions = useCasePermissions(activeGroupLevel, user?.id ?? null);
  const isAssignedCase = permissions?.canWrite;
  const canWritePermission = hasPermission(
    actionPermissions.UPDATE_UNASSIGNED_CASES
  );

  const { showAcceptCaseModal, effectiveCanWrite } = useMemo(() => {
    const initialCanWrite = isAssignedCase || canWritePermission;

    const currentGroupLevel = activeGroupLevel?.[0];

    const allowParallelAccess =
      currentGroupLevel?.case_group_level?.config?.allow_parallel_case_access ??
      true;

    const caseOwnerId = currentGroupLevel?.case_owner_user_id;

    const isCurrentUserActive =
      currentGroupLevel?.case_group_level?.case_user_level?.some(
        (level: any) =>
          level.assigned_user_id === user?.id &&
          level.latest_case_step_status?.step_status === "ACTIVE"
      );

    const assignedUsersCount =
      currentGroupLevel?.case_group_level?.case_user_level?.filter(
        (level: any) => level.latest_case_step_status?.step_status === "ACTIVE"
      ).length || 0;

    const shouldShowModal =
      !allowParallelAccess &&
      isCurrentUserActive &&
      assignedUsersCount > 1 &&
      !caseOwnerId;

    let finalCanWrite = initialCanWrite;

    if (shouldShowModal) {
      finalCanWrite = false;
    } else if (
      !allowParallelAccess &&
      assignedUsersCount > 1 &&
      caseOwnerId &&
      caseOwnerId !== user?.id
    ) {
      finalCanWrite = false;
    }

    return {
      showAcceptCaseModal: shouldShowModal,
      effectiveCanWrite: finalCanWrite,
    };
  }, [activeGroupLevel, isAssignedCase, canWritePermission, user?.id]);

  const handleAcceptCaseSuccess = () => {
    toastApi.success("Case accepted successfully. You now have ownership.");
    refetchCaseData();
    refetchActiveWorkflow();
  };

  const canWrite = effectiveCanWrite;
  useEffect(() => {
    if (!user) dispatch(fetchUser());
  }, [dispatch, user]);

  const prevTabRef = useRef<string | null>(null);

  useEffect(() => {
    if (
      activeMainTab === "Case Remarks" &&
      prevTabRef.current !== "Case Remarks"
    ) {
      refetchRemarks();
    }
    prevTabRef.current = activeMainTab;
  }, [activeMainTab, refetchRemarks]);

  const handleOpenTatExtension = (tab: "requests" | "approvals") => {
    setDefaultTatTab(tab);
    setModalStates((p) => ({ ...p, tatExtension: true }));
  };

  const handleMainTabChange = useCallback(
    (tab: string) => {
      setSearchParams(
        (prev) => {
          prev.set("mainTab", tab);
          return prev;
        },
        { replace: true }
      );
    },
    [setSearchParams]
  );

  const handleSideTabChange = useCallback(
    (tab: string) => {
      setSearchParams(
        (prev) => {
          prev.set("sideTab", tab);
          return prev;
        },
        { replace: true }
      );
    },
    [setSearchParams]
  );

  useEffect(() => {
    const defaultMainTab = formNames[0] || "Case Remarks";
    const defaultSideTab = "Case Details";

    if (formNames.length > 0 && !activeMainTab) {
      handleMainTabChange(defaultMainTab);
    }
    if (!activeSideTab) {
      handleSideTabChange(defaultSideTab);
    }
  }, [
    formNames,
    activeMainTab,
    activeSideTab,
    handleMainTabChange,
    handleSideTabChange,
  ]);

  const handleSaveFormFields = useCallback(
    async (payload: any) => {
      try {
        const isQuickAdd = caseData.is_quick_add;

        const formData = new FormData();
        formData.append("formFields", JSON.stringify(payload.formFields || []));
        if (fmr1FormId) {
          formData.append("form_id", fmr1FormId);
        }
        if (payload.uploadedFiles) {
          const uploadedFiles = payload.uploadedFiles as Record<string, File[]>;
          Object.entries(uploadedFiles).forEach(([, files]) => {
            files.forEach((file) => {
              formData.append("attachments", file);
            });
          });
        }

        const response = await postFormDataRequest(
          `/update-form-submission/${fmr1FormSubmissionId}?isQuickAdd=${isQuickAdd}`,
          formData,
          undefined,
          "PUT"
        );
        if (response.success) {
          toastApi.success("Form fields saved successfully!");
          await refetchFormFieldsOnly();
          updateFmrRef.current?.resetForm?.();
          // Refresh counts after successful form update
          refreshAllCounts();
        } else {
          toastApi.error(response.error || "Failed to save form fields.");
        }
      } catch (error) {
        handleError(error);
      }
    },
    [
      caseData,
      fmr1FormSubmissionId,
      refetchCaseData,
      fmr1FormId,
      refetchFormFieldsOnly,
      refreshAllCounts,
    ]
  );

  const handleSaveRemark = async () => {
    if (!newRemarkText.trim()) return toastApi.error("Remark cannot be empty.");
    setIsSubmittingRemark(true);
    try {
      const response = await addCaseRemark({
        caseId: id!,
        remark: newRemarkText.trim(),
      }).unwrap();

      toastApi.success(response?.message || "Remark added successfully.");
      setNewRemarkText("");
      setModalStates((p) => ({ ...p, addRemark: false }));
    } catch (error) {
      handleError(error);
      toastApi.error("Failed to add remark.");
    } finally {
      setIsSubmittingRemark(false);
    }
  };

  const pushToNextDepartment = async (
    remark: string,
    caseStatusId: string | null,
    caseUserLevelIds: string[],
    caseSubStatusId: string | null,
    caseAssignedDate: Date | undefined
  ) => {
    const activeLevel = permissions.loggedInUserActiveLevel;
    if (!activeLevel) return toastApi.error("No active user level found.");
    if (!remark) return toastApi.warning("Remark is required.");
    if (!caseStatusId && !caseData?.case_status_id)
      return toastApi.warning("Case Stage is required.");
    if (caseUserLevelIds.length > 0 && selectedDepartmentIds?.length === 0)
      return toastApi.error("Please select a department.");

    let tatDueDate: string | null = null;
    if (caseSubStatusId && caseAssignedDate) {
      try {
        const dateString = await evaluateTargetDate({
          sub_status_id: caseSubStatusId,
          case_tat_action_date: caseAssignedDate.toISOString(),
        }).unwrap();
        tatDueDate = dateString;
      } catch (err) {
        console.error("Failed to evaluate target date:", err);
      }
    }
    const payload = {
      case_step_id: activeLevel?.latest_case_step_status?.id,
      cta_type: UserLevelCta.APPROVE_AND_PUSH_TO_NEXT_DEPARTMENT,
      case_group_level_ids: Array.from(new Set(selectedDepartmentIds)),
      remark: remark,
      case_status_id: caseStatusId,
      ...(caseUserLevelIds.length > 0 && {
        case_user_level_ids: caseUserLevelIds,
      }),
      ...(caseSubStatusId && { case_sub_status_id: caseSubStatusId }),
      ...(caseAssignedDate && { case_tat_action_date: caseAssignedDate }),
      ...(tatDueDate && { tat_due_date: tatDueDate }),
    };

    try {
      const response = await postRequest(`/execute-workflow-step`, payload);
      if (response.success) {
        toastApi.success(response.data.message);
        setModalStates((p) => ({ ...p, submit: false }));
        setSelectedDepartmentIds([]);
        refetchActiveWorkflow();
        dispatch(
          caseApiSlice.util.invalidateTags([{ type: "Case", id: "LIST" }]),
          caseApiSlice.util.invalidateTags([
            { type: "CaseAssigment", id: caseData?.id },
          ])
        );
      } else {
        toastApi.error(response.error.message || "An unknown error occurred.");
      }
    } catch (error) {
      handleError(error);
    }
  };

  const createActionHandler = (config: any, verb: string) => () => {
    if (permissions.loggedInUserActiveLevel && config) {
      setCurrentStepAction({ config, verb });
      setModalStates((p) => ({ ...p, stepAction: true }));
    } else {
      toastApi.error("Cannot determine active user level for this action.");
    }
  };

  const tabsWithSidePanel = useMemo(() => {
    const list = ["Case Remarks", "Documents"];
    if (formNames.length > 0) {
      list.unshift(formNames[0]);
    }
    return list;
  }, [formNames]);

  const showSidePanel = activeMainTab
    ? tabsWithSidePanel.includes(activeMainTab)
    : false;

  if (caseLoading || activeGroupLoading || !user || !activeMainTab) {
    return <ViewCaseSkeleton />;
  }

  const handleFullScreenCancel = () => {
    setIsFmrFullScreen(false);
    setIsInvestigationFullScreen(false);
  };

  return (
    <div className="absolute inset-0 flex items-center justify-center bg-white bg-opacity-30 z-50">
      <Card className="relative w-[98%] h-[97%] bg-white shadow-lg rounded-2xl flex flex-col overflow-hidden">
        <div className="flex-1 min-h-0 flex flex-col">
          <CaseHeader
            caseReferenceId={caseData?.case_id}
            isFullScreen={isFmrFullScreen || isInvestigationFullScreen}
            onCancel={handleFullScreenCancel}
          />
          {isFmrFullScreen && (
            <div className="flex-grow overflow-hidden">
              <UpdateFMR
                ref={updateFmrRef}
                isFullScreen={true}
                formFields={formFields}
                caseId={id!}
                caseFormMappingId={fmr1MappingId ?? ""}
                onSave={handleSaveFormFields}
              />
            </div>
          )}

          {!isFmrFullScreen && (
            <>
              {!isInvestigationFullScreen && (
                <CaseActionBar
                  permissions={permissions}
                  caseId={caseData?.id}
                  userRole={selectedRole}
                  onSendBack={createActionHandler(
                    permissions.sendBack.config,
                    "sending back"
                  )}
                  onSendForApproval={createActionHandler(
                    permissions.sendForApproval.config,
                    "sending for approval"
                  )}
                  onApproveAndForward={createActionHandler(
                    permissions.approveAndForward.config,
                    "approving"
                  )}
                  onSubmitToNext={() =>
                    setModalStates((p) => ({ ...p, submit: true }))
                  }
                  onAssignUser={createActionHandler(
                    permissions.assignUser.config,
                    "assigning"
                  )}
                  onReassign={createActionHandler(
                    permissions.reassign.config,
                    "assigning"
                  )}
                  onAssignGroup={createActionHandler(
                    permissions.assignGroup.config,
                    "assigning"
                  )}
                  onOpenAuditLogs={() =>
                    setModalStates((p) => ({ ...p, auditLogs: true }))
                  }
                  onOpenTatExtension={handleOpenTatExtension}
                  formsData={caseData}
                  caseReferenceId={caseData?.case_reference_id}
                  activeMainTab={activeMainTab}
                  activeGroupLevel={activeGroupLevel}
                  showAcceptCaseModal={showAcceptCaseModal}
                  onAcceptCaseSuccess={handleAcceptCaseSuccess}
                  canWrite={canWrite}
                />
              )}
              <div className="flex-1 min-h-0 relative flex overflow-hidden">
                <MainContentPanel
                  caseData={caseData}
                  formFields={formFields}
                  formNames={formNames}
                  formTabs={formTabs}
                  caseLoading={caseLoading}
                  remarks={remarks}
                  remarkLoading={remarkLoading}
                  caseId={id!}
                  triggerNotice={triggerNotice}
                  onAddRemark={() =>
                    setModalStates((p) => ({ ...p, addRemark: true }))
                  }
                  onAddNotice={() =>
                    setModalStates((p) => ({ ...p, addNotice: true }))
                  }
                  onAddTask={() =>
                    setModalStates((p) => ({ ...p, addTask: true }))
                  }
                  activeMainTab={activeMainTab}
                  onTabChange={handleMainTabChange}
                  showSidePanel={showSidePanel}
                  fmr1MappingId={fmr1MappingId ?? ""}
                  onSaveFormFields={handleSaveFormFields}
                  onToggleFullScreen={() => {
                    setIsUpdateModalOpen(true);
                    setIsFmrFullScreen(true);
                  }}
                  isUpdateModalOpen={isUpdateModalOpen}
                  onSetIsUpdateModalOpen={setIsUpdateModalOpen}
                  canWrite={canWrite}
                  fmr1FormSubmissionId={fmr1FormSubmissionId}
                  isInvestigationFullScreen={isInvestigationFullScreen}
                  onToggleInvestigationFullScreen={() =>
                    setIsInvestigationFullScreen((prev) => !prev)
                  }
                />
                <SideInfoPanel
                  show={showSidePanel}
                  caseData={caseData}
                  caseLoading={caseLoading}
                  activeGroupLevel={activeGroupLevel}
                  formFields={formFields}
                  caseId={id!}
                  fmr1MappingId={fmr1MappingId ?? ""}
                  onSaveFormFields={handleSaveFormFields}
                  onViewAllApprovals={() =>
                    setModalStates((p) => ({ ...p, approvalFlow: true }))
                  }
                  onDataUpdate={refetchCaseData}
                  activeSideTab={activeSideTab || "Case Details"}
                  onTabChange={handleSideTabChange}
                  onToggleFullScreen={() => setIsFmrFullScreen(true)}
                  refetchWorkflow={refetchActiveWorkflow}
                />
              </div>
            </>
          )}
        </div>
      </Card>

      {!isFmrFullScreen && (
        <CaseModals
          isAuditLogsOpen={modalStates.auditLogs}
          isApprovalFlowOpen={modalStates.approvalFlow}
          isAddNoticeOpen={modalStates.addNotice}
          isAddRemarkOpen={modalStates.addRemark}
          isAddTaskOpen={modalStates.addTask}
          isSubmitModalOpen={modalStates.submit}
          isStepActionModalOpen={modalStates.stepAction}
          onCloseAuditLogs={() =>
            setModalStates((p) => ({ ...p, auditLogs: false }))
          }
          onCloseApprovalFlow={() =>
            setModalStates((p) => ({ ...p, approvalFlow: false }))
          }
          onCloseAddNotice={() =>
            setModalStates((p) => ({ ...p, addNotice: false }))
          }
          onCloseAddRemark={() =>
            setModalStates((p) => ({ ...p, addRemark: false }))
          }
          onCloseAddTask={() =>
            setModalStates((p) => ({ ...p, addTask: false }))
          }
          onCloseSubmitModal={() =>
            setModalStates((p) => ({ ...p, submit: false }))
          }
          onCloseStepActionModal={() =>
            setModalStates((p) => ({ ...p, stepAction: false }))
          }
          isTatExtensionModalOpen={modalStates.tatExtension}
          onCloseTatExtensionModal={() =>
            setModalStates((p) => ({ ...p, tatExtension: false }))
          }
          defaultTatTab={defaultTatTab}
          caseId={id!}
          triggerNotice={() => setTriggerNotice((p) => p + 1)}
          newRemarkText={newRemarkText}
          setNewRemarkText={setNewRemarkText}
          handleSaveRemark={handleSaveRemark}
          isSubmittingRemark={isSubmittingRemark}
          pushToNextDepartment={pushToNextDepartment}
          selectedDepartmentIds={selectedDepartmentIds}
          setSelectedDepartmentIds={setSelectedDepartmentIds}
          activeGroupLevel={activeGroupLevel}
          caseStatusId={caseData?.case_status_id}
          currentStepAction={currentStepAction}
          loggedInUserActiveLevel={permissions.loggedInUserActiveLevel}
          submitActionConfig={permissions.approveAndPushToNext.config}
          onWorkflowSuccess={() => {
            refetchActiveWorkflow();
          }}
        />
      )}
    </div>
  );
};

export default ViewCase;
