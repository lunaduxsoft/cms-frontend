import React, { useCallback, useState, useEffect, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import CriteriaPatternEditor from "@/components/forms/rule-builder/CriteriaPatternEditor";
import RuleBuilder from "@/components/forms/rule-builder/RuleBuilder";
import { Paragraph } from "@/components/ui/custom/typography";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import MultiSelectNew from "@/components/ui/MultiSelectNew";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import CreationRuleBuilderSkeleton from "@/components/ui/skeleton/CreationRuleBuilderSkeleton";
import { Textarea } from "@/components/ui/textarea";
import {
  NotificationActionType,
  RulesLogicalOperator,
  TriggerFilterType,
} from "@/data/enums/workflows.enums";
import { MasterDataItem, MasterKey } from "@/data/interfaces/shared.interface";
import {
  WorkflowAction,
  WorkflowRule,
} from "@/data/interfaces/workflow.interface";
import { AppDispatch, RootState } from "@/store/store";
import { fetchMasterDataUnpaginated } from "@/store/workspace_settings/customisation/masterListSlice";
import { getRequest, postRequest, putRequest } from "@/utils/api-functions";
import {
  getRuleType,
  handleError,
  handleFetchError,
} from "@/utils/shared.utils";
import { ActionEditor } from "../creation-rules/ActionEditor";
import { toastApi } from "@/components/toast/ToastProvider";
import FormModal from "@/components/forms/FormModal";
import { validateWorkflowActions } from "../utils/validate-workflow-actions";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Plus } from "lucide-react";
import { iconMap } from "@/utils/icon-map";
import { Button } from "@/components/ui/button";

enum RuleTriggerType {
  ASSIGNED_USER = "ASSIGNED_USER",
  TRIGGER_CONDITION = "TRIGGER_CONDITION",
}

enum RulesOperator {
  IS_ANY_OF = "IS_ANY_OF",
  IS_NOT_ANY_OF = "IS_NOT_ANY_OF",
}

interface UpdateRuleBuilderProps {
  onClose?: () => void;
  id?: string;
  nextSequenceOrder?: number;
  canWrite?: boolean;
}

const generatePatternFromRules = (rulesToParse: WorkflowRule[]): string => {
  if (!rulesToParse || rulesToParse.length === 0) return "";
  const patternParts = ["1"];
  rulesToParse.slice(1).forEach((rule, index) => {
    patternParts.push(rule.logical_operator || "AND");
    patternParts.push(String(index + 2));
  });
  return patternParts.join(" ");
};

const UpdateRuleBuilder: React.FC<UpdateRuleBuilderProps> = ({
  onClose,
  id,
  nextSequenceOrder,
  canWrite,
}) => {
  const dispatch = useDispatch<AppDispatch>();
  const [workflowName, setWorkflowName] = useState("");
  const [workflowDescription, setWorkflowDescription] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [rules, setRules] = useState<WorkflowRule[]>([]);
  const [criteriaPattern, setCriteriaPattern] = useState<string>("");
  const [actions, setActions] = useState<WorkflowAction[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [ruleTriggerType, setRuleTriggerType] = useState<string>(
    RuleTriggerType.TRIGGER_CONDITION
  );
  const [triggerConditionOperator, setTriggerConditionOperator] =
    useState<string>("");
  const [triggerConditionValues, setTriggerConditionValues] = useState<
    string[]
  >([]);
  const [allOperators, setAllOperators] = useState<string[]>([]);
  const ChevronDownIcon = iconMap["ChevronDown"];

  const caseStatuses = useSelector(
    (state: RootState) => state.masterList.data.CaseStatus
  ) as MasterDataItem[];

  const triggerOperators = useMemo(() => {
    const formatOperatorLabel = (op: string) =>
      op
        .replace(/_/g, " ")
        .toLowerCase()
        .replace(/\b\w/g, (c) => c.toUpperCase());

    const desiredOps = [RulesOperator.IS_ANY_OF, RulesOperator.IS_NOT_ANY_OF];

    return allOperators
      .filter((op) => desiredOps.includes(op as RulesOperator))
      .map((op) => ({
        value: op,
        label: formatOperatorLabel(op),
      }));
  }, [allOperators]);

  useEffect(() => {
    const fetchOperators = async () => {
      try {
        const response = await getRequest("/rules/operators");
        if (response.data?.data) {
          const operatorsData = response.data.data;
          const flattenedOperators = Object.values(
            operatorsData
          ).flat() as string[];
          setAllOperators([...new Set(flattenedOperators)]);
        }
      } catch (error) {
        handleFetchError(error);
      }
    };
    fetchOperators();
  }, []);

  useEffect(() => {
    dispatch(fetchMasterDataUnpaginated({ key: "CaseStatus" as MasterKey }));
  }, [dispatch]);

  useEffect(() => {
    if (id) {
      const fetchRuleData = async () => {
        setIsLoading(true);
        try {
          const response = await getRequest(
            `/case-workflow-rules/update/${id}`
          );
          if (response.success && response.data?.data) {
            const ruleData = response.data.data;
            setWorkflowName(ruleData.name);
            setWorkflowDescription(ruleData.description);
            setRuleTriggerType(ruleData.rule_trigger);

            const triggerConditions =
              ruleData.case_workflow_update_trigger_condition;
            if (
              ruleData.rule_trigger === RuleTriggerType.TRIGGER_CONDITION &&
              Array.isArray(triggerConditions) &&
              triggerConditions.length > 0
            ) {
              const [trigger] = triggerConditions;
              setTriggerConditionOperator(trigger.operator);
              setTriggerConditionValues(trigger.values);
            }

            const conditions = ruleData.case_workflow_update_condition;
            if (Array.isArray(conditions) && conditions.length > 0) {
              setFilterType("criteria");
              const transformedRules = conditions.map((rule: any) => {
                const columnName = rule.column_id
                  ? `level_${rule.column_id}`
                  : rule.column_name;
                const baseRule: Partial<WorkflowRule> = {
                  id: rule.id || crypto.randomUUID(),
                  sequence_order: rule.sequence_order,
                  logical_operator: rule.logical_operator,
                  operator: rule.operator,
                  values: rule.values || [],
                  rule_type: getRuleType(columnName),
                };
                if (rule.column_id) {
                  baseRule.column_name = `level_${rule.column_id}`;
                } else {
                  baseRule.column_name = rule.column_name;
                }
                return baseRule as WorkflowRule;
              });
              setRules(transformedRules);
              setCriteriaPattern(ruleData.criteria_pattern || "");
            } else {
              setFilterType("all");
              setRules([]);
              setCriteriaPattern("");
            }

            setActions(ruleData.case_workflow_update_notification_action || []);
          }
        } catch (error) {
          console.error("Failed to fetch workflow rule:", error);
          handleError(error);
        } finally {
          setIsLoading(false);
        }
      };
      fetchRuleData();
    }
  }, [id, dispatch]);

  const handleRulesChange = useCallback((newRules: WorkflowRule[]) => {
    const sanitizedRules = newRules.map((rule, index) => ({
      ...rule,
      rule_type: getRuleType(rule.column_name),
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateWorkflowActions(actions)) {
      setIsSubmitting(false);
      return;
    }
    setIsSubmitting(true);

    const cleanedActions = actions.map((action) => ({
      ...action,
      notify_assigned_user: Boolean(action.notify_assigned_user),
      notify_department_head: Boolean(action.notify_department_head),
    }));

    const payload: any = {
      name: workflowName,
      sequence_order: id ? undefined : nextSequenceOrder,
      trigger_filter:
        filterType === "criteria"
          ? TriggerFilterType.FILTER_CRITERIA
          : TriggerFilterType.ALL_CASES,
      rule_actions: cleanedActions,
      rule_trigger: ruleTriggerType,
    };

    if (id) {
      payload.description =
        workflowDescription?.trim() === "" ? null : workflowDescription;
    } else {
      if (workflowDescription?.trim()) {
        payload.description = workflowDescription.trim();
      }
    }

    if (filterType === "criteria") {
      if (rules.length === 0) {
        toastApi.error("Please add at least one rule for filter criteria.");
        setIsSubmitting(false);
        return;
      }
      for (const rule of rules) {
        if (!rule.column_name || !rule.operator || rule.values.length === 0) {
          toastApi.error("Please complete all fields for each rule condition.");
          setIsSubmitting(false);
          return;
        }
      }

      const cleanedRules = rules.map((rule) => {
        const { id, selected_values_display, column_id, column_name, ...rest } =
          rule;

        if (column_name?.startsWith("level_")) {
          const [, levelHierarchy] = column_name.split("_");
          return { ...rest, column_id: levelHierarchy };
        }

        return { ...rest, column_name };
      });

      payload.rule_conditions = cleanedRules;
      payload.criteria_pattern = criteriaPattern;
    }

    if (ruleTriggerType === RuleTriggerType.TRIGGER_CONDITION) {
      if (!triggerConditionOperator || triggerConditionValues.length === 0) {
        toastApi.error(
          "Please specify an operator and at least one status for the trigger condition."
        );
        setIsSubmitting(false);
        return;
      }
      payload.rule_trigger_conditions = {
        rule_type: "STATIC",
        logical_operator: RulesLogicalOperator.WHEN,
        column_name: "case_status_id",
        operator: triggerConditionOperator,
        values: triggerConditionValues,
      };
    }

    try {
      const response = id
        ? await putRequest(`/case-workflow-rules/update/${id}`, payload)
        : await postRequest("/case-workflow-rules/update", payload);
      if (response.success) {
        toastApi.success(response?.data?.message);
        onClose?.();
      } else {
        toastApi.error(
          response?.error?.message || "An unknown error occurred."
        );
      }
    } catch (error) {
      handleError(error);
    } finally {
      setIsSubmitting(false);
    }
  };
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
  if (isLoading) {
    return <CreationRuleBuilderSkeleton />;
  }

  return (
    <div>
      <FormModal
        title={`${id ? "Edit" : "Add New"} Case Update Rule`}
        onClose={() => onClose?.()}
        onSave={() =>
          handleSubmit({ preventDefault: () => {} } as React.FormEvent)
        }
        canWrite={canWrite}
        isSubmitting={isSubmitting}
      >
        <div>
          <div className="space-y-4">
            <div>
              <Label>
                Workflow Name <span className="text-red-500">*</span>
              </Label>
              <Input
                value={workflowName}
                onChange={(e) => setWorkflowName(e.target.value)}
                placeholder="Enter Workflow Name"
                className="lg:max-w-1/4"
                required
                disabled={!canWrite}
              />
            </div>
            <div>
              <Label>Workflow Description</Label>
              <Textarea
                value={workflowDescription}
                onChange={(e) => setWorkflowDescription(e.target.value)}
                placeholder="Enter Workflow Description"
                className="lg:max-w-2/3"
                disabled={!canWrite}
              />
            </div>
            <div>
              <Label>
                When a case is <span className="text-red-500">*</span>
              </Label>
              <RadioGroup
                value={ruleTriggerType}
                onValueChange={setRuleTriggerType}
                className="space-y- mt-2"
              >
                <div className="flex items-center gap-3">
                  <RadioGroupItem
                    value={RuleTriggerType.TRIGGER_CONDITION}
                    id="case-status-radio"
                    disabled={!canWrite}
                  />
                  <div className="flex items-center gap-3 flex-wrap">
                    <Select defaultValue="caseStatus" disabled={!canWrite}>
                      <SelectTrigger className="w-32">
                        <SelectValue placeholder="Case Stage" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="caseStatus">Case Stage</SelectItem>
                      </SelectContent>
                    </Select>
                    <Select
                      value={triggerConditionOperator}
                      onValueChange={setTriggerConditionOperator}
                      disabled={!canWrite}
                    >
                      <SelectTrigger className="w-48">
                        <SelectValue placeholder="Select operator" />
                      </SelectTrigger>
                      <SelectContent>
                        {triggerOperators.map((op) => (
                          <SelectItem key={op.value} value={op.value}>
                            {op.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <MultiSelectNew
                      placeholder="Select a status"
                      options={(caseStatuses || []).map((status) => ({
                        value: status.id,
                        label: status.name,
                      }))}
                      selectedValues={triggerConditionValues}
                      onChange={setTriggerConditionValues}
                      className="min-w-64"
                      disabled={!canWrite}
                    />
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <RadioGroupItem
                    value={RuleTriggerType.ASSIGNED_USER}
                    id="case-assigned-radio"
                    disabled={!canWrite}
                  />
                  <Input
                    type="text"
                    placeholder="Case assigned to user"
                    className="w-64"
                    disabled
                  />
                </div>
              </RadioGroup>
            </div>
          </div>
          <div className="my-6">
            <Paragraph fontWeight="medium">Filter the Triggers</Paragraph>
            <div>
              <RadioGroup
                value={filterType}
                onValueChange={setFilterType}
                className="flex gap-4 mt-2"
                disabled={!canWrite}
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="all" id="all-cases" />
                  <Label htmlFor="all-cases" className="cursor-pointer">
                    All Cases
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="criteria" id="filter-criteria" />
                  <Label htmlFor="filter-criteria" className="cursor-pointer">
                    Filter Criteria
                  </Label>
                </div>
              </RadioGroup>
            </div>
            {filterType === "criteria" && (
              <div className="mt-4">
                <RuleBuilder
                  rules={rules}
                  onChange={handleRulesChange}
                  disabled={!canWrite}
                />
                <div className="my-2">
                  {rules.length > 0 && (
                    <CriteriaPatternEditor
                      pattern={criteriaPattern}
                      ruleCount={rules.length}
                      onChange={handlePatternChange}
                      disabled={!canWrite}
                    />
                  )}
                </div>
              </div>
            )}
          </div>
          <div className="my-4">
            <Paragraph fontWeight="medium">Actions</Paragraph>
            <div className="mb-4 space-y-4">
              {actions.map((action, index) => (
                <ActionEditor
                  key={`${action.notification_action_type}-${index}`}
                  action={action}
                  onActionChange={(updatedAction) =>
                    handleActionDataChange(updatedAction, index)
                  }
                  onRemove={() => handleRemoveAction(index)}
                  disabled={!canWrite}
                />
              ))}
            </div>
            <div className="flex items-center gap-2">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="outline"
                    className="w-fit flex items-center gap-2"
                    disabled={!canWrite}
                  >
                    <Plus className="w-4 h-4 text-primary" /> Add New Action{" "}
                    <ChevronDownIcon />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start">
                  <DropdownMenuItem
                    onClick={() =>
                      handleAddAction(NotificationActionType.EMAIL)
                    }
                    disabled={!canWrite}
                  >
                    Send Email
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() =>
                      handleAddAction(
                        "SYSTEM_NOTIFICATION" as NotificationActionType
                      )
                    }
                    disabled={!canWrite}
                  >
                    Send Notification
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </div>
      </FormModal>
    </div>
  );
};

export default UpdateRuleBuilder;
