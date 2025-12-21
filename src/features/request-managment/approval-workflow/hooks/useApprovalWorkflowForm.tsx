import { useState, useCallback, useMemo, useEffect } from "react";
import { useParams, useNavigate, useSearchParams } from "react-router-dom";
import {
  RulesLogicalOperator,
  TriggerFilterType,
} from "@/data/enums/workflows.enums";
import { WorkflowRule } from "@/data/interfaces/workflow.interface";
import {
  useAddApprovalWorkflowMutation,
  useUpdateApprovalWorkflowMutation,
  useGetApprovalWorkflowByIdQuery,
} from "@/store/workspace_settings/automation/approval-workflow/approvalWorkflowApiSlice";
import { useGetAllUsersQuery } from "@/store/workspace_settings/team/usersApiSlice";
import { cleanObject, generatePatternFromRules } from "@/utils/workflow.utlis";
import { handleError } from "@/utils/shared.utils";
import { toastApi } from "@/components/toast/ToastProvider";

export enum ApproverType {
  MANUAL = "MANUAL",
  REPORTING_MANAGER = "REPORTING_MANAGER",
  DEPARTMENT_HEAD = "DEPARTMENT_HEAD",
}

export interface ApprovalLevel {
  sequence: number;
  approverType: ApproverType | null;
  userId?: string;
  submit_to_level_count?: number;
  note?: string;
}

export const useApprovalWorkflowForm = () => {
  const { workflowId } = useParams<{ workflowId: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const isEditMode = searchParams.get("mode") === "edit" && !!workflowId;
  const order = searchParams.get("order");

  const [workflowName, setWorkflowName] = useState<string>("");
  const [workflowDescription, setWorkflowDescription] = useState<string>("");
  const [filterType, setFilterType] = useState<TriggerFilterType>(
    TriggerFilterType.ALL_CASES
  );
  const [rules, setRules] = useState<WorkflowRule[]>([]);
  const [criteriaPattern, setCriteriaPattern] = useState<string>("");
  const [approvalLevels, setApprovalLevels] = useState<ApprovalLevel[]>([]);

  const { data: usersData, isLoading: isUsersLoading } = useGetAllUsersQuery();
  const { data: workflowData, isLoading: isFetchingWorkflow } =
    useGetApprovalWorkflowByIdQuery({ id: workflowId! }, { skip: !isEditMode });

  const [addWorkflow, { isLoading: isAdding }] =
    useAddApprovalWorkflowMutation();
  const [updateWorkflow, { isLoading: isUpdating }] =
    useUpdateApprovalWorkflowMutation();

  useEffect(() => {
    if (isEditMode && workflowData) {
      const data = workflowData.data;

      setWorkflowName(data.name || "");
      setWorkflowDescription(data.description || "");
      setFilterType(data.trigger_filter || TriggerFilterType.ALL_CASES);
      setRules(data.approval_workflow_condition || []);
      setCriteriaPattern(
        data.criteria_pattern ||
          generatePatternFromRules(data.approval_workflow_condition || [])
      );

      const mappedLevels =
        data.approval_workflow_levels?.map((level: any) => ({
          sequence: level.sequence_order,
          approverType: level.approver_type || ApproverType.MANUAL,
          userId: level.assigned_user_id,
          submit_to_level_count: level.submit_to_level_count,
          note: level.note,
        })) || [];
      setApprovalLevels(mappedLevels);
    }
  }, [workflowData, isEditMode]);

  const userOptions = useMemo(
    () =>
      usersData?.data?.map((u: any) => {
        const fullName = [u.first_name, u.middle_name, u.last_name]
          .filter(Boolean)
          .join(" ");
        return {
          id: u.id,
          value: u.id,
          name: `${fullName}${u.email_id ? ` (${u.email_id})` : ""}`,
          fullName,
          email: u.email_id,
        };
      }) ?? [],
    [usersData]
  );

  const approverTypeOptions = [
    { id: ApproverType.MANUAL, name: "Manual Approver" },
    { id: ApproverType.REPORTING_MANAGER, name: "Reporting Manager" },
    { id: ApproverType.DEPARTMENT_HEAD, name: "Department Head" },
  ];

  const selectedUserIds = useMemo(
    () => approvalLevels.map((lvl) => lvl.userId).filter(Boolean) as string[],
    [approvalLevels]
  );

  const getFilteredUserOptions = useCallback(
    (currentId?: string) =>
      userOptions.map((u) => ({
        ...u,
        disabled: selectedUserIds.includes(u.id) && u.id !== currentId,
      })),
    [userOptions, selectedUserIds]
  );

  const handleRulesChange = useCallback((newRules: WorkflowRule[]) => {
    const sanitizedRules = newRules.map((rule, index) => ({
      ...rule,
      sequence_order: index + 1,
      logical_operator:
        index === 0
          ? RulesLogicalOperator.WHEN
          : rule.logical_operator === RulesLogicalOperator.WHEN
          ? RulesLogicalOperator.AND
          : rule.logical_operator || RulesLogicalOperator.AND,
    }));
    const newPattern = generatePatternFromRules(sanitizedRules);
    setRules(sanitizedRules);
    setCriteriaPattern(newPattern);
  }, []);

  const handlePatternChange = useCallback((newPattern: string) => {
    const operatorsInPattern = newPattern.match(/\b(AND|OR)\b/gi) || [];
    setRules((currentRules) =>
      currentRules.map((rule, index) => {
        if (index === 0) return rule;
        const newOperator = operatorsInPattern[index - 1]?.toUpperCase();
        if (newOperator && (newOperator === "AND" || newOperator === "OR")) {
          return { ...rule, logical_operator: newOperator as "AND" | "OR" };
        }
        return rule;
      })
    );
    setCriteriaPattern(newPattern);
  }, []);

  const handleAddLevel = useCallback(() => {
    setApprovalLevels((prev) => [
      ...prev,
      {
        sequence: prev.length + 1,
        approverType: null,
        userId: "",
        submit_to_level_count: 1,
        note: "",
      },
    ]);
  }, []);

  const handleRemoveLevel = useCallback((index: number) => {
    setApprovalLevels((prev) =>
      prev
        .filter((_, i) => i !== index)
        .map((lvl, i) => ({ ...lvl, sequence: i + 1 }))
    );
  }, []);

  const handleApproverTypeChange = useCallback(
    (index: number, type: ApproverType) => {
      setApprovalLevels((prev) =>
        prev.map((lvl, i) => {
          if (i === index) {
            const newLevel: ApprovalLevel = {
              ...lvl,
              approverType: type,
              userId: undefined,
              submit_to_level_count:
                type === ApproverType.REPORTING_MANAGER ? undefined : undefined,
            };
            return newLevel;
          }
          return lvl;
        })
      );
    },
    []
  );

  const handleUserChange = useCallback((index: number, userId: string) => {
    setApprovalLevels((prev) =>
      prev.map((lvl, i) => (i === index ? { ...lvl, userId } : lvl))
    );
  }, []);

  const handleReportingLevelChange = useCallback(
    (index: number, levelCount: number) => {
      setApprovalLevels((prev) =>
        prev.map((lvl, i) =>
          i === index ? { ...lvl, submit_to_level_count: levelCount } : lvl
        )
      );
    },
    []
  );

  const handleNoteSave = useCallback((index: number, note: string) => {
    setApprovalLevels((prev) =>
      prev.map((lvl, i) => (i === index ? { ...lvl, note } : lvl))
    );
  }, []);

  const handleSubmit = async () => {
    if (!workflowName) {
      toastApi.error("Workflow Name is required.");
      return;
    }

    for (const level of approvalLevels) {
      if (level.approverType === ApproverType.MANUAL && !level.userId) {
        toastApi.error(
          `Please select a user for 'Manual Approver' at level ${level.sequence}.`
        );
        return;
      }
      if (
        level.approverType === ApproverType.REPORTING_MANAGER &&
        !level.submit_to_level_count
      ) {
        toastApi.error(
          `Please select a level for 'Reporting Manager' at level ${level.sequence}.`
        );
        return;
      }
    }

    const basePayload = {
      name: workflowName,
      description: workflowDescription,
      trigger_filter: filterType,
      criteria_pattern:
        filterType === TriggerFilterType.FILTER_CRITERIA
          ? criteriaPattern
          : undefined,
      rule_conditions:
        filterType === TriggerFilterType.FILTER_CRITERIA
          ? rules.map(({ id, selected_values_display, ...rest }) => rest)
          : undefined,
      approval_levels: approvalLevels.map((level) => ({
        sequence_order: level.sequence,
        approver_type: level.approverType,
        assigned_user_id:
          level.approverType === ApproverType.MANUAL ? level.userId : undefined,
        submit_to_level_count:
          level.approverType === ApproverType.REPORTING_MANAGER
            ? level.submit_to_level_count
            : undefined,
        note: level.note || undefined,
      })),
    };

    const cleanedPayload = cleanObject(basePayload);

    try {
      if (isEditMode && workflowId) {
        const original = workflowData?.data || {};
        const updatedFields: Record<string, any> = {};
        for (const [key, value] of Object.entries(cleanedPayload)) {
          const originalValue = original[key];
          if (JSON.stringify(value) !== JSON.stringify(originalValue)) {
            updatedFields[key] = value;
          }
        }
        if (Object.keys(updatedFields).length === 0) {
          toastApi.info("No changes detected.");
          return;
        }

        await updateWorkflow({ id: workflowId, body: updatedFields }).unwrap();
        toastApi.success("Workflow updated successfully!");
      } else {
        const createPayload = {
          ...cleanedPayload,
          sequence_order: order ? parseInt(order, 10) : 1,
        };
        await addWorkflow(createPayload).unwrap();
        toastApi.success("Workflow created successfully!");
      }

      navigate("/workspace-settings/automation/approval-workflow");
    } catch (error) {
      handleError(error);
    }
  };

  const handleCancel = useCallback(() => {
    navigate("/workspace-settings/automation/approval-workflow");
  }, [navigate]);

  return {
    workflowName,
    workflowDescription,
    filterType,
    rules,
    criteriaPattern,
    approvalLevels,

    isEditMode,
    userOptions,
    approverTypeOptions,
    isUsersLoading,
    isFetchingWorkflow,
    isSubmitting: isAdding || isUpdating,

    setWorkflowName,
    setWorkflowDescription,
    setFilterType,

    handleRulesChange,
    handlePatternChange,
    handleAddLevel,
    handleRemoveLevel,
    handleApproverTypeChange,
    handleUserChange,
    handleSubmit,
    handleCancel,
    getFilteredUserOptions,
    handleReportingLevelChange,
    handleNoteSave,
  };
};
