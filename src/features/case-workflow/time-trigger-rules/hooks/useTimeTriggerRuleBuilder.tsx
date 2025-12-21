import React, { useState, useEffect, useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "@/store/store";
import {
  NotificationActionType,
  RuleType,
  TatType,
} from "@/data/enums/workflows.enums";
import { WorkflowAction } from "@/data/interfaces/workflow.interface";
import {
  FormName,
  MasterDataItem,
  MasterKey,
} from "@/data/interfaces/shared.interface";
import { getRequest, postRequest, putRequest } from "@/utils/api-functions";
import { handleError } from "@/utils/shared.utils";
import { fetchMasterDataUnpaginated } from "@/store/workspace_settings/customisation/masterListSlice";
import {
  BEFORE_AFTER_OPTIONS,
  CaseWorkflowRule,
  RulesOperator,
  TriggerType,
} from "../../types/case-workflow.types";
import { toastApi } from "@/components/toast/ToastProvider";
import { WORKFLOW_MESSAGES } from "@/data/constants/case-workflow.constants";
import {
  validateActions,
  validateBasics,
  validateTrigger,
} from "../../utils/timeTriggerValidation";

interface UseTimeTriggerRuleBuilderProps {
  id?: string;
  nextSequenceOrder?: number;
  onClose?: () => void;
}

export const useTimeTriggerRuleBuilder = ({
  id,
  nextSequenceOrder,
  onClose,
}: UseTimeTriggerRuleBuilderProps) => {
  const dispatch = useDispatch<AppDispatch>();

  const [state, setState] = useState({
    name: "",
    description: "",
    tatType: TatType.SUB_STATUS_TAT,
    rules: [] as CaseWorkflowRule[],
    triggerType: "TAT" as TriggerType,
    selectedFormTypeId: "",
    selectedFormNameId: "",
    formFieldId: "",
    tatOffsetDirection: "BEFORE",
    tatOffsetDays: null as number | null,
    formFieldTatOffsetDays: null as number | null,
    whenConditionOperator: RulesOperator.IS_ANY_OF,
    whenConditionType: "caseStatus",
    selectedCaseStatusIds: [] as string[],
    selectedSubStatusIds: [] as string[],
  });

  const [actions, setActions] = useState<WorkflowAction[]>([]);
  const [dynamicFormNames, setDynamicFormNames] = useState<FormName[]>([]);
  const [dynamicFormFields, setDynamicFormFields] = useState<any[]>([]);
  const [subStatusOptions, setSubStatusOptions] = useState<MasterDataItem[]>(
    []
  );

  const [loading, setLoading] = useState({
    isLoading: false,
    isSubmitting: false,
    loadingFormNames: false,
    loadingFormFields: false,
    isSubStatusLoading: false,
  });

  const caseStatuses = useSelector(
    (state: RootState) => state.masterList.data.CaseStatus
  ) as MasterDataItem[];

  const formTypes = useSelector(
    (state: RootState) => state.masterList.data.FormType
  ) as MasterDataItem[];

  const whenConditionOperatorOptions = [
    { id: RulesOperator.IS_ANY_OF, name: "Is Any Of" },
    { id: RulesOperator.IS_NOT_ANY_OF, name: "Is Not Any Of" },
  ];

  useEffect(() => {
    dispatch(fetchMasterDataUnpaginated({ key: "FormType" as MasterKey }));
    dispatch(fetchMasterDataUnpaginated({ key: "CaseStatus" as MasterKey }));
  }, [dispatch]);

  const fetchAllSubStatuses = useCallback(async () => {
    setLoading((prev) => ({ ...prev, isSubStatusLoading: true }));
    setSubStatusOptions([]);

    try {
      const response = await getRequest("/sub-status/dropdown");
      if (response.success && Array.isArray(response.data?.data)) {
        setSubStatusOptions(response.data.data);
      } else {
        toastApi.error("Failed to fetch sub-statuses.");
      }
    } catch (error) {
      handleError(error);
    } finally {
      setLoading((prev) => ({ ...prev, isSubStatusLoading: false }));
    }
  }, []);

  const fetchFormsByType = useCallback(async (formTypeId: string) => {
    if (!formTypeId) return;

    setLoading((prev) => ({ ...prev, loadingFormNames: true }));
    setDynamicFormNames([]);

    try {
      const response = await getRequest(`/forms/form-type/${formTypeId}`);
      setDynamicFormNames(response.data?.data || []);
    } catch (error) {
      toastApi.error("Failed to fetch forms for selected type.");
    } finally {
      setLoading((prev) => ({ ...prev, loadingFormNames: false }));
    }
  }, []);

  const fetchFieldsByForm = useCallback(async (formId: string) => {
    if (!formId) return;

    setLoading((prev) => ({ ...prev, loadingFormFields: true }));
    setDynamicFormFields([]);

    try {
      const response = await getRequest(
        `/forms/formfields/formId/${formId}?fieldType=DATE`
      );
      setDynamicFormFields(response.data?.data || []);
    } catch (error) {
      toastApi.error("Failed to fetch fields for selected form.");
    } finally {
      setLoading((prev) => ({ ...prev, loadingFormFields: false }));
    }
  }, []);

  useEffect(() => {
    if (!id) return;

    const fetchRuleData = async () => {
      setLoading((prev) => ({ ...prev, isLoading: true }));

      try {
        const response = await getRequest(
          `/case-workflow-rules/time-trigger/${id}`
        );

        if (response.success && response.data?.data) {
          const ruleData = response.data.data;
          const fetchedRules =
            ruleData.case_workflow_time_trigger_condition.map(
              (apiRule: any) => ({
                id: apiRule.id,
                sequence_order: apiRule.sequence_order,
                logical_operator: apiRule.logical_operator,
                column_name: apiRule.column_name,
                operator: apiRule.operator,
                values: apiRule.values,
                selected_values_display: [],
              })
            );
          setState((prev) => ({
            ...prev,
            name: ruleData.name || "",
            workflowDescription: ruleData.description || "",
            tatType: ruleData.tat_type || TatType.SUB_STATUS_TAT,
            triggerType: ruleData.form_field_id ? "FORM_FIELD" : "TAT",
            selectedFormTypeId: ruleData.form_type_id || "",
            selectedFormNameId: ruleData.form_id || "",
            formFieldId: ruleData.form_field_id || "",
            tatOffsetDirection: ruleData.form_field_id
              ? ruleData.form_field_offset_direction || "BEFORE"
              : ruleData.tat_offset_direction || "BEFORE",
            tatOffsetDays: ruleData.tat_offset_days || 0,
            formFieldTatOffsetDays: ruleData.form_field_offset_days || 0,
            rules: fetchedRules,
            criteriaPattern: ruleData.criteria_pattern || "",
          }));

          setActions(
            ruleData.case_workflow_time_trigger_notification_action || []
          );

          if (ruleData.form_type_id) {
            await fetchFormsByType(ruleData.form_type_id);
          }
          if (ruleData.form_id) {
            await fetchFieldsByForm(ruleData.form_id);
          }
        }
      } catch (error) {
        handleError(error);
      } finally {
        setLoading((prev) => ({ ...prev, isLoading: false }));
      }
    };

    fetchRuleData();
  }, [id, fetchFormsByType, fetchFieldsByForm]);

  const handleRulesChange = (newRules: CaseWorkflowRule[]) => {
    updateState({ rules: newRules });
  };

  const handleActionDataChange = useCallback(
    (updatedAction: WorkflowAction, indexToUpdate: number) => {
      setActions((prev) => {
        return prev.map((action, index) => {
          return index === indexToUpdate ? updatedAction : action;
        });
      });
    },
    []
  );

  const handleRemoveAction = useCallback((indexToRemove: number) => {
    setActions((prev) => prev.filter((_, index) => index !== indexToRemove));
  }, []);

  const handleFormTypeChange = useCallback(
    (value: string | string[]) => {
      const formTypeId = Array.isArray(value) ? value[0] : value;
      setState((prev) => ({
        ...prev,
        selectedFormTypeId: formTypeId,
        selectedFormNameId: "",
        formFieldId: "",
      }));
      setDynamicFormFields([]);

      if (formTypeId) {
        fetchFormsByType(formTypeId);
      }
    },
    [fetchFormsByType]
  );

  const handleFormNameChange = useCallback(
    (value: string | string[]) => {
      const formNameId = Array.isArray(value) ? value[0] : value;
      setState((prev) => ({
        ...prev,
        selectedFormNameId: formNameId,
        formFieldId: "",
      }));

      if (formNameId) {
        fetchFieldsByForm(formNameId);
      }
    },
    [fetchFieldsByForm]
  );

  const handleTriggerTypeChange = useCallback((value: string) => {
    if (value === "TAT") {
      setState((prev) => ({
        ...prev,
        selectedFormTypeId: "",
        selectedFormNameId: "",
        formFieldId: "",
        triggerType: value as TriggerType,
      }));
      setDynamicFormNames([]);
      setDynamicFormFields([]);
    } else {
      setState((prev) => ({ ...prev, triggerType: value as TriggerType }));
    }
  }, []);

  const handleWhenConditionTypeChange = useCallback(
    (value: string) => {
      setState((prev) => ({ ...prev, whenConditionType: value }));
      if (value === "subStatus") {
        fetchAllSubStatuses();
      }
    },
    [fetchAllSubStatuses]
  );
  const handleAddAction = (type: NotificationActionType) => {
    const newAction: WorkflowAction =
      type === NotificationActionType.EMAIL
        ? {
            notification_action_type: NotificationActionType.EMAIL,
            subject: "",
            body: "",
            notify_assigned_user: false,
            notify_department_head: false,
            user_ids: [],
            custom_email: [],
          }
        : {
            notification_action_type:
              "SYSTEM_NOTIFICATION" as NotificationActionType,
            subject: "",
            body: "",
            notify_assigned_user: false,
            notify_department_head: false,
            user_ids: [],
          };

    setActions((prev) => [...prev, newAction]);
  };

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();

      const { name, tatType } = state;

      const basics = validateBasics(name, tatType, true);
      if (!basics.ok) return;

      const trigger = validateTrigger(
        state.triggerType,
        state.tatOffsetDirection,
        state.triggerType === "TAT"
          ? state.tatOffsetDays ?? undefined
          : state.formFieldTatOffsetDays ?? undefined,
        state.selectedFormTypeId,
        state.selectedFormNameId,
        state.formFieldId,
        true
      );
      if (!trigger.ok) return;

      if (!state.rules || state.rules.length === 0) {
        toastApi.error(WORKFLOW_MESSAGES.RULE_REQUIRED);
        return;
      }

      const incompleteRule = state.rules.find(
        (rule) =>
          !rule.column_name ||
          !rule.operator ||
          !rule.values ||
          rule.values.length === 0
      );
      if (incompleteRule) {
        toastApi.error(WORKFLOW_MESSAGES.RULE_INCOMPLETE);
        return;
      }

      const actionsCheck = validateActions(actions, true);
      if (!actionsCheck.ok) return;

      setLoading((prev) => ({ ...prev, isSubmitting: true }));

      try {
        const cleanedActions = actions.map((action) => ({
          ...action,
          notify_assigned_user: Boolean(action.notify_assigned_user),
          notify_department_head: Boolean(action.notify_department_head),
        }));

        const cleanedRules = state.rules.map(
          ({ id, selected_values_display, ...rest }) => ({
            ...rest,
            rule_type: RuleType.STATIC,
          })
        );

        const basePayload: any = {
          name: state.name.trim(),
          description: state.description ? state.description?.trim() : null,
          sequence_order: id ? undefined : nextSequenceOrder,
          rule_actions: cleanedActions,
          tat_type: state.tatType,
          rule_conditions: cleanedRules,
        };

        const payload =
          state.triggerType === "TAT"
            ? {
                ...basePayload,
                tat_offset_direction: state.tatOffsetDirection,
                tat_offset_days: state.tatOffsetDays,
                form_type_id: null,
                form_id: null,
                form_field_id: null,
                form_field_offset_days: null,
                form_field_offset_direction: null,
              }
            : {
                ...basePayload,
                tat_offset_direction: null,
                tat_offset_days: null,
                form_type_id: state.selectedFormTypeId,
                form_id: state.selectedFormNameId,
                form_field_id: state.formFieldId,
                form_field_offset_days: state.formFieldTatOffsetDays,
                form_field_offset_direction: state.tatOffsetDirection,
              };

        const response = id
          ? await putRequest(`/case-workflow-rules/time-trigger/${id}`, payload)
          : await postRequest("/case-workflow-rules/time-trigger", payload);

        if (response.success) {
          toastApi.success(WORKFLOW_MESSAGES.SAVE_SUCCESS);
          onClose?.();
        } else {
          toastApi.error(WORKFLOW_MESSAGES.UNKNOWN_ERROR);
        }
      } catch (error) {
        handleError(error);
      } finally {
        setLoading((prev) => ({ ...prev, isSubmitting: false }));
      }
    },
    [actions, state, nextSequenceOrder, onClose]
  );

  const updateState = useCallback((updates: Partial<typeof state>) => {
    setState((prev) => ({ ...prev, ...updates }));
  }, []);

  return {
    state,
    actions,
    loading,
    dynamicFormNames,
    dynamicFormFields,
    subStatusOptions,
    caseStatuses,
    formTypes,
    whenConditionOperatorOptions,
    BEFORE_AFTER_OPTIONS,
    handleSubmit,
    handleAddAction,
    handleActionDataChange,
    handleRemoveAction,
    handleFormTypeChange,
    handleFormNameChange,
    handleTriggerTypeChange,
    handleWhenConditionTypeChange,
    updateState,
    handleRulesChange,
  };
};
