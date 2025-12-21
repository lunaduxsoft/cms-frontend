import React, { useCallback, useEffect, useState, useRef } from "react";
import { X } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import ProgressStepper from "@/components/ui/custom/progress-stepper";
import { TRIGGEREVENT, WorkflowStepView } from "@/data/enums/workflows.enums";
import {
  GroupItem,
  WorkflowRule,
  WorkflowState,
} from "@/data/interfaces/workflow.interface";
import { handleError, handleFetchError } from "@/utils/shared.utils";
import { postRequest } from "@/utils/api-functions";
import PageLoader from "@/components/ui/custom/page-loader";
import { Button } from "@/components/ui/button";
import FlowStepTwo, { FlowStepTwoHandle } from "../FlowStepTwo";
import SetWorkFlowGroupUser, {
  SetWorkFlowGroupUserHandle,
} from "../SetWorkflowGroupUser";
import SetWorkflowTAT, { SetWorkflowTATHandle } from "../SetWorkflowTAT";
import ApplyConditions, { ApplyConditionsHandle } from "../ApplyConditions";
import FlowStepThree from "../FlowStepThree";
import AddDocuments from "../AddDocuments";
import NavigationButtons from "../NavigationButtons";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { useGetWorkflowByIdQuery } from "@/store/workspace_settings/automation/workflow/workflowApiSlice";
import { toastApi } from "@/components/toast/ToastProvider";

const STEPS_CONFIG = ["Step 1", "Step 2"];

const INITIAL_WORKFLOW_STATE: any = {
  workflow_rules: null,
  workflow_group_level: [],
};

const isWorkflowStepView = (view: any): view is WorkflowStepView => {
  if (view === null || view === undefined || view === "") return false;
  const enumNumericValues = Object.values(WorkflowStepView).filter(
    (v) => typeof v === "number"
  );
  return enumNumericValues.includes(Number(view));
};

const UpdateWorkflow: React.FC = () => {
  const { id } = useParams<{ id?: string }>();
  const navigate = useNavigate();
  const location = useLocation();

  const [workflowData, setWorkflowData] = useState<WorkflowState>(
    INITIAL_WORKFLOW_STATE
  );
  const [originalWorkflowData, setOriginalWorkflowData] =
    useState<WorkflowState | null>(null);

  const [currentStep, setCurrentStep] = useState<number>(() => {
    const params = new URLSearchParams(location.search);
    return parseInt(params.get("step") || "0", 10);
  });
  const [currentView, setCurrentView] = useState<WorkflowStepView>(() => {
    const params = new URLSearchParams(location.search);
    const viewFromUrl = params.get("view");
    return isWorkflowStepView(viewFromUrl)
      ? Number(viewFromUrl)
      : WorkflowStepView.DETAILS;
  });

  const [selectedGroupId, setSelectedGroupId] = useState<string | null>(() => {
    const params = new URLSearchParams(location.search);
    return params.get("groupId");
  });
  const [selectedGroup, setSelectedGroup] = useState<GroupItem>({
    id: "",
    name: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDocumentsModalOpen, setIsDocumentsModalOpen] = useState(false);

  const stepTwoRef = useRef<FlowStepTwoHandle>(null);
  const userLevelRef = useRef<SetWorkFlowGroupUserHandle>(null);
  const tatRef = useRef<SetWorkflowTATHandle>(null);
  const conditionsRef = useRef<ApplyConditionsHandle>(null);

  const {
    data: workflowResponse,
    isLoading,
    isError,
    error,
  } = useGetWorkflowByIdQuery({ id: id as string }, { skip: !id });
  const workflow = workflowResponse?.data;

  const loadWorkflowData = useCallback(async () => {
    if (!id || !workflow) {
      return;
    }
    const transformedRules = (workflow.workflow_rules || [])
      .map((rule: any) => {
        const baseRule: WorkflowRule = {
          id: rule.id || crypto.randomUUID(),
          sequence_order: rule.sequence_order,
          logical_operator: rule.logical_operator,
          operator: rule.operator,
          values: rule.values || [],
          selected_values_display: (Array.isArray(rule.values)
            ? rule.values
            : []
          ).map((val: any) => ({
            id: val,
            name: `ID: ${val}`,
          })),
        };

        if (rule.column_id !== undefined && rule.column_id !== null) {
          baseRule.column_name = `level_${rule.column_id}`;
        } else if (
          rule.column_name !== null &&
          rule.column_name !== undefined
        ) {
          baseRule.column_name = rule.column_name;
        }
        return baseRule;
      })
      .filter((rule: any): rule is WorkflowRule =>
        Boolean(rule && rule.column_name !== undefined)
      );

    try {
      const mappedData: WorkflowState = {
        id: workflow.id,
        name: workflow.name || "",
        description: workflow.description || "",
        allowUserTranisiton: workflow.allowUserTranisiton || false,
        trigger_event: workflow.trigger_event || "CASE_CREATED",
        workflow_rules: workflow.workflow_rules
          ? {
              criteria_pattern: workflow.criteria_pattern || "",
              isUpdate: Boolean(workflow.workflow_rules),
              rules: transformedRules,
            }
          : null,
        workflow_group_level: workflow.workflow_group_level || [],
        sequence_order: workflow.sequence_order,
      };

      setWorkflowData(mappedData);
      setOriginalWorkflowData(JSON.parse(JSON.stringify(mappedData)));
    } catch (error) {
      handleFetchError(error);
      toastApi.error("Failed to load workflow details.");
    }
  }, [id, workflow]);

  useEffect(() => {
    if (workflow) {
      loadWorkflowData();
    }
  }, [workflow, loadWorkflowData]);

  useEffect(() => {
    if (!selectedGroupId || !workflowData.workflow_group_level) return;

    const found = workflowData.workflow_group_level.find(
      (g: any) => g.id === selectedGroupId
    );

    if (found) {
      setSelectedGroup({ id: found.group.id, name: found.group.name });
    }
  }, [selectedGroupId, workflowData.workflow_group_level]);

  useEffect(() => {
    const params = new URLSearchParams();
    params.set("step", currentStep.toString());
    params.set("view", currentView.toString());

    if (selectedGroupId) {
      params.set("groupId", selectedGroupId);
    }
    navigate({ search: params.toString() }, { replace: true });
  }, [currentStep, currentView, selectedGroupId, navigate]);

  const handleStepTwoChange = useCallback(
    (data: {
      rules: WorkflowRule[];
      triggerEvent: "CASE_CREATED" | "CASE_UPDATED";
      criteriaPattern: string;
    }) => {
      setWorkflowData((prev) => ({
        ...prev,
        trigger_event: data.triggerEvent,
        workflow_rules:
          data.rules.length > 0 || data.criteriaPattern
            ? {
                rules: data.rules,
                criteria_pattern: data.criteriaPattern,
                isUpdate: prev.workflow_rules?.isUpdate ?? Boolean(id),
              }
            : null,
      }));
    },
    [id]
  );

  const handleUserLevelSubmit = async (): Promise<boolean> => {
    if (!userLevelRef.current) {
      toastApi.error("User level component is not ready.");
      return false;
    }
    if (isSubmitting) return false;

    setIsSubmitting(true);
    try {
      const payload = userLevelRef.current.preparePayload();

      if (!payload.workflow_group_id) {
        toastApi.error("Workflow Group ID is missing.");
        return false;
      }

      if (!payload.user_levels || payload.user_levels.length === 0) {
        toastApi.info("No user levels configured to save.");
        return false;
      }

      const response = await postRequest(`/workflows/user-level`, payload);
      if (response && response.success) {
        toastApi.success("User levels updated successfully.");
        setCurrentView(WorkflowStepView.DETAILS);
        setSelectedGroupId(null);
        return true;
      }
      toastApi.error(response.error.message || "Failed to update user levels.");
      return false;
    } catch (err: any) {
      handleError(err);
      return false;
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleTatSubmit = async (): Promise<boolean> => {
    if (!tatRef.current) {
      toastApi.error("TAT configuration component is not ready.");
      return false;
    }

    if (isSubmitting) return false;

    setIsSubmitting(true);
    try {
      const payload = tatRef.current.preparePayload();

      if (!payload) {
        return false;
      }

      if (!payload.workflow_group_id) {
        toastApi.error("Workflow Group ID is missing for TAT submission.");
        return false;
      }

      const response = await postRequest(`/workflows/set-tat`, payload);

      if (response.success) {
        toastApi.success("TAT settings updated successfully.");
        setCurrentView(WorkflowStepView.DETAILS);
        setSelectedGroupId(null);
        return true;
      }
      toastApi.error(
        response.data?.message || "Failed to update TAT settings."
      );
      return false;
    } catch (err: any) {
      handleError(err);
      return false;
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConditionsSubmit = async (): Promise<boolean> => {
    if (!conditionsRef.current) {
      toastApi.error("Conditions component is not ready.");
      return false;
    }

    if (isSubmitting) return false;

    if (!selectedGroupId) {
      toastApi.error("Cannot save conditions: No group selected.");
      return false;
    }

    setIsSubmitting(true);
    try {
      const payload = conditionsRef.current.preparePayload();

      if (!payload) {
        console.warn(
          "Conditions payload preparation returned null or failed validation."
        );
        return false;
      }

      if (payload.workflow_group_id !== selectedGroupId) {
        toastApi.error("Payload group ID mismatch. Please try again.");
        return false;
      }

      const response = await postRequest(
        `/workflows/set-group-condition`,
        payload
      );

      if (response.success) {
        toastApi.success("Skip conditions updated successfully.");
        await loadWorkflowData();
        setCurrentView(WorkflowStepView.DETAILS);
        setSelectedGroupId(null);
        return true;
      }
      toastApi.error(
        response.data?.message || "Failed to update skip conditions."
      );
      return false;
    } catch (err: any) {
      handleError(err);
      return false;
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleViewChange = useCallback(
    (newView: WorkflowStepView, data?: any) => {
      setCurrentView(newView);
      setSelectedGroupId(data.groupId);
      setSelectedGroup(data.group);
    },
    []
  );

  const onClose = () => {
    navigate(-1);
  };

  const handleNavigateNext = useCallback(async () => {
    let success = true;
    if (currentStep === 0) {
      if (
        !workflowData.workflow_rules ||
        !workflowData.workflow_rules.rules ||
        workflowData.workflow_rules.rules.length === 0
      ) {
        toastApi.error("Please add at least one rule before proceeding.");
        return;
      }

      if (stepTwoRef.current) {
        success = await stepTwoRef.current.saveRulesData();
      } else {
        success = false;
      }
    } else if (currentStep === 1) {
      switch (currentView) {
        case WorkflowStepView.USER_LEVELS:
          success = await handleUserLevelSubmit();
          if (success) {
            setCurrentView(WorkflowStepView.DETAILS);
          }
          break;
        case WorkflowStepView.TAT:
          success = await handleTatSubmit();
          if (success) {
            setCurrentView(WorkflowStepView.DETAILS);
            setSelectedGroupId(null);
          }
          break;
        case WorkflowStepView.CONDITIONS:
          success = await handleConditionsSubmit();
          if (success) {
            setCurrentView(WorkflowStepView.DETAILS);
          }
          break;
        default:
          toastApi.success("Workflow Update successfully.");
          onClose();
      }

      if (success) {
        setCurrentView(WorkflowStepView.DETAILS);
      }
      return;
    }

    if (success) {
      setCurrentStep((prev) => Math.min(prev + 1, STEPS_CONFIG.length - 1));
    }
  }, [
    currentStep,
    currentView,
    onClose,
    handleUserLevelSubmit,
    handleTatSubmit,
    handleConditionsSubmit,
    workflowData.workflow_group_level,
  ]);

  const handleNavigateBack = useCallback(() => {
    if (currentView !== WorkflowStepView.DETAILS) {
      setCurrentView(WorkflowStepView.DETAILS);
      setSelectedGroupId(null);
    } else {
      setCurrentStep((prev) => Math.max(prev - 1, 0));
    }
  }, [currentView]);

  const handleDocumentsModal = useCallback((status: boolean, data?: any) => {
    if (status === true) {
      setSelectedGroupId(data.groupId);
    } else {
      setSelectedGroupId(null);
    }
    setIsDocumentsModalOpen(status);
  }, []);

  const getCurrentTitle = (): string => {
    switch (currentView) {
      case WorkflowStepView.DETAILS:
        return "Edit Fraud Workflow";
      case WorkflowStepView.USER_LEVELS:
        return "Set User Levels";
      case WorkflowStepView.TAT:
        return "Set TAT";
      case WorkflowStepView.CONDITIONS:
        return "Skip Conditions";
      default:
        return "Edit Fraud Workflow";
    }
  };

  const renderCurrentStepContent = () => {
    switch (currentStep) {
      case 0:
        const originalStepTwoData = originalWorkflowData
          ? {
              triggerEvent: originalWorkflowData.trigger_event,
              rules: originalWorkflowData.workflow_rules?.rules ?? null,
              criteriaPattern:
                originalWorkflowData.workflow_rules?.criteria_pattern ?? null,
              isUpdateForPayload: Boolean(workflowData.workflow_rules),
            }
          : null;
        return (
          <FlowStepTwo
            ref={stepTwoRef}
            workflowId={id || ""}
            triggerEvent={
              workflowData.trigger_event || TRIGGEREVENT["CASE CREATED"]
            }
            rules={workflowData.workflow_rules?.rules ?? []}
            criteriaPattern={
              workflowData.workflow_rules?.criteria_pattern ?? ""
            }
            onChange={handleStepTwoChange}
            originalRulesData={originalStepTwoData}
          />
        );
      case 1:
        switch (currentView) {
          case WorkflowStepView.DETAILS:
            return (
              <FlowStepThree
                changeView={handleViewChange}
                handleDocument={handleDocumentsModal}
                workFlowId={id || ""}
              />
            );
          case WorkflowStepView.USER_LEVELS:
            if (!selectedGroupId) {
              return (
                <div>Error: No workflow group selected. Please go back.</div>
              );
            }
            return (
              <SetWorkFlowGroupUser
                ref={userLevelRef}
                workflow_group_id={selectedGroupId}
                group={selectedGroup}
              />
            );

          case WorkflowStepView.TAT:
            return (
              <SetWorkflowTAT
                ref={tatRef}
                workflow_group_id={selectedGroupId}
              />
            );
          case WorkflowStepView.CONDITIONS:
            return (
              <ApplyConditions
                ref={conditionsRef}
                workflow_group_id={selectedGroupId}
              />
            );
          default:
            return null;
        }
      default:
        return null;
    }
  };

  if (isError) {
    handleFetchError(error);
  }

  return (
    <div className="absolute inset-0 flex items-center justify-center bg-white bg-opacity-30 z-50">
      <Card
        className={`relative w-[98%] h-[97%] bg-white shadow-lg rounded-2xl flex flex-col overflow-hidden`}
      >
        {" "}
        <div className="p-4 py-[7px] flex justify-between items-center shrink-0">
          <Button
            variant="ghost"
            size="icon"
            className="text-muted cursor-pointer"
            onClick={onClose}
          >
            <X size={18} />
          </Button>
        </div>
        <div className="flex justify-between items-center border-t border-b px-6 py-2 flex-shrink-0">
          <p>{getCurrentTitle()}</p>
          <NavigationButtons
            step={currentStep}
            isLastStep={currentStep === STEPS_CONFIG.length - 1}
            onNext={handleNavigateNext}
            onBack={
              currentView !== WorkflowStepView.DETAILS
                ? () => handleViewChange(WorkflowStepView.DETAILS)
                : handleNavigateBack
            }
            isSubmitting={isSubmitting}
          />
        </div>
        <CardContent className="mt-4 overflow-y-auto flex-grow max-h-[calc(98vh-150px)] max-w-[90%] mx-auto pt-5 w-full">
          {isLoading ? <PageLoader /> : renderCurrentStepContent()}
        </CardContent>
        {!isLoading && currentView === WorkflowStepView.DETAILS && (
          <ProgressStepper steps={STEPS_CONFIG} currentStep={currentStep} />
        )}
        {isDocumentsModalOpen && (
          <AddDocuments
            workflow_group_id={selectedGroupId}
            isOpen={isDocumentsModalOpen}
            onClose={() => handleDocumentsModal(false)}
          />
        )}
      </Card>
    </div>
  );
};

export default UpdateWorkflow;
