import React, { useCallback, useState, useEffect } from "react";
import CriteriaPatternEditor from "@/components/forms/rule-builder/CriteriaPatternEditor";
import RuleBuilder from "@/components/forms/rule-builder/RuleBuilder";
import { Paragraph } from "@/components/ui/custom/typography";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Textarea } from "@/components/ui/textarea";
import {
  RulesLogicalOperator,
  TriggerFilterType,
  NotificationActionType,
} from "@/data/enums/workflows.enums";
import {
  WorkflowRule,
  WorkflowAction,
} from "@/data/interfaces/workflow.interface";
import { ActionEditor } from "./ActionEditor";
import { getRequest, postRequest, putRequest } from "@/utils/api-functions";
import { handleError } from "@/utils/shared.utils";
import CreationRuleBuilderSkeleton from "@/components/ui/skeleton/CreationRuleBuilderSkeleton";
import { toastApi } from "@/components/toast/ToastProvider";
import FormModal from "@/components/forms/FormModal";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Plus } from "lucide-react";
import { iconMap } from "@/utils/icon-map";
import { validateWorkflowActions } from "../utils/validate-workflow-actions";
import { generatePatternFromRules } from "@/utils/workflow.utlis";

interface CreationRuleBuilderProps {
  onClose?: () => void;
  id?: string;
  nextSequenceOrder?: number;
  canWrite: boolean;
}

const CreationRuleBuilder: React.FC<CreationRuleBuilderProps> = ({
  onClose,
  id,
  nextSequenceOrder,
  canWrite,
}) => {
  const [workflowName, setWorkflowName] = useState("");
  const [workflowDescription, setWorkflowDescription] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [rules, setRules] = useState<WorkflowRule[]>([]);
  const [criteriaPattern, setCriteriaPattern] = useState<string>("");
  const [actions, setActions] = useState<WorkflowAction[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const ChevronDownIcon = iconMap["ChevronDown"];
  const generateDefaultPattern = useCallback((count: number): string => {
    if (count === 0) return "";
    if (count === 1) return "1";
    return Array.from({ length: count }, (_, i) => i + 1).join(" AND ");
  }, []);

  useEffect(() => {
    if (id) {
      const fetchRuleData = async () => {
        setIsLoading(true);
        try {
          const response = await getRequest(
            `/case-workflow-rules/creation/${id}`
          );
          if (response.success && response.data?.data) {
            const ruleData = response.data.data;
            setWorkflowName(ruleData.name);
            setWorkflowDescription(ruleData.description);

            const conditions = ruleData.case_workflow_creation_condition;
            if (Array.isArray(conditions) && conditions.length > 0) {
              setFilterType("criteria");
              const transformedRules = conditions.map((rule: any) => {
                const baseRule: Partial<WorkflowRule> = {
                  id: rule.id || crypto.randomUUID(),
                  sequence_order: rule.sequence_order,
                  logical_operator: rule.logical_operator,
                  operator: rule.operator,
                  values: rule.values || [],
                  selected_values_display: (rule.values || []).map(
                    (val: any) => ({ id: val, name: `ID: ${val}` })
                  ),
                };
                if (rule.column_id) {
                  baseRule.column_name = `level_${rule.column_id}`;
                  baseRule.column_id = rule.column_id;
                } else {
                  baseRule.column_name = rule.column_name;
                }
                return baseRule as WorkflowRule;
              });
              setRules(transformedRules);
              setCriteriaPattern(
                ruleData.criteria_pattern ||
                  generateDefaultPattern(transformedRules.length)
              );
            } else {
              setFilterType("all");
              setRules([]);
              setCriteriaPattern("");
            }

            setActions(
              ruleData.case_workflow_creation_notification_action || []
            );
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
  }, [id, generateDefaultPattern]);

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

  const handleActionDataChange = (
    updatedAction: WorkflowAction,
    indexToUpdate: number
  ) => {
    setActions((prev) => {
      return prev.map((action, index) => {
        return index === indexToUpdate ? updatedAction : action;
      });
    });
  };

  const handleRemoveAction = (indexToRemove: number) => {
    setActions((prev) => prev.filter((_, index) => index !== indexToRemove));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (actions.length === 0) {
      toastApi.error(
        "Please select at least one action (Email or Notification)."
      );
      return;
    }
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
        toastApi.error(
          "Please add at least one rule condition for filter criteria."
        );
        setIsSubmitting(false);
        return;
      }

      for (const rule of rules) {
        if (!rule.column_name || rule.values.length === 0) {
          toastApi.error(
            "Please complete all fields for each rule condition before saving."
          );
          setIsSubmitting(false);
          return;
        }
      }

      const cleanedRules = rules.map((rule) => {
        const { id, selected_values_display, column_id, ...rest } = rule;

        const baseRulePayload = {
          logical_operator: rest.logical_operator,
          operator: rest.operator,
          values: rest.values,
          sequence_order: rest.sequence_order,
        };

        if (rest.column_name && rest.column_name.startsWith("level_")) {
          const levelHierarchy = rest.column_name.split("_")[1];
          return {
            ...baseRulePayload,
            column_id: levelHierarchy,
          };
        }
        return {
          ...baseRulePayload,
          column_name: rest.column_name,
        };
      });

      payload.rule_conditions = cleanedRules;
      payload.criteria_pattern = criteriaPattern;
    }

    try {
      const response = id
        ? await putRequest(`/case-workflow-rules/creation/${id}`, payload)
        : await postRequest("/case-workflow-rules/creation", payload);

      if (response.success) {
        toastApi.success(response?.data?.message);
        onClose?.();
      } else {
        handleError(response?.data || "An unknown error occurred.");
      }
    } catch (error) {
      handleError(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return <CreationRuleBuilderSkeleton />;
  }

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

  return (
    <div>
      <FormModal
        title={`${id ? "Edit" : "Add New"} Case Creation Rule`}
        onClose={() => onClose?.()}
        onSave={() =>
          handleSubmit({ preventDefault: () => {} } as React.FormEvent)
        }
        isSubmitting={isSubmitting}
        canWrite={canWrite}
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
              <Input className="lg:max-w-1/4" value="Created" disabled={true} />
            </div>
          </div>
          <div className="my-4">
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
                  onActionChange={(updatedAction: any) =>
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

export default CreationRuleBuilder;
