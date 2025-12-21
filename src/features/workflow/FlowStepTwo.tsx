import { forwardRef, useCallback, useImperativeHandle } from "react";
import CriteriaPatternEditor from "@/components/forms/rule-builder/CriteriaPatternEditor";
import RuleBuilder from "@/components/forms/rule-builder/RuleBuilder";
import { WorkflowRule } from "@/data/interfaces/workflow.interface";
import { ruleChangeDetection } from "@/utils/workflow.utlis";
import { handleError } from "@/utils/shared.utils";
import { generateLabelFromEnumValue } from "@/utils/workflow.utlis";
import { useUpdateWorkflowRulesMutation } from "@/store/workspace_settings/automation/workflow/workflowApiSlice";
import { toastApi } from "@/components/toast/ToastProvider";

interface Props {
  workflowId: string;
  triggerEvent: "CASE_CREATED" | "CASE_UPDATED";
  rules: WorkflowRule[];
  criteriaPattern: string;
  originalRulesData: {
    triggerEvent: "CASE_CREATED" | "CASE_UPDATED" | null;
    rules: WorkflowRule[] | null;
    criteriaPattern: string | null;
    isUpdateForPayload: boolean;
  } | null;
  onChange: (data: {
    triggerEvent: "CASE_CREATED" | "CASE_UPDATED";
    rules: WorkflowRule[];
    criteriaPattern: string;
  }) => void;
}

export interface FlowStepTwoHandle {
  saveRulesData: () => Promise<boolean>;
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

const FlowStepTwo = forwardRef<FlowStepTwoHandle, Props>(
  (
    {
      workflowId,
      triggerEvent,
      rules,
      criteriaPattern,
      originalRulesData,
      onChange,
    },
    ref
  ) => {
    const [updateRules, { isLoading: isSubmitting }] =
      useUpdateWorkflowRulesMutation();

    const handleRulesChange = useCallback(
      (newRules: WorkflowRule[]) => {
        const newPattern = generatePatternFromRules(newRules);
        onChange({
          triggerEvent,
          rules: newRules,
          criteriaPattern: newPattern,
        });
      },
      [onChange, triggerEvent]
    );

    const handlePatternChange = useCallback(
      (newPattern: string) => {
        const operatorsInPattern = newPattern.match(/\b(AND|OR)\b/gi) || [];
        const updatedRules = rules.map((rule, index) => {
          if (index === 0) {
            return rule;
          }
          const newOperator = operatorsInPattern[index - 1]?.toUpperCase();
          if (newOperator && (newOperator === "AND" || newOperator === "OR")) {
            return { ...rule, logical_operator: newOperator as "AND" | "OR" };
          }
          return rule;
        });

        onChange({
          triggerEvent,
          rules: updatedRules,
          criteriaPattern: newPattern,
        });
      },
      [onChange, triggerEvent, rules]
    );

    const validateRuleValues = useCallback(
      (rulesToValidate: WorkflowRule[]): boolean => {
        if (rulesToValidate.length === 0) {
          return true;
        }

        for (let i = 0; i < rulesToValidate.length; i += 1) {
          const rule = rulesToValidate[i];
          if ((!rule.column_name && !rule.column_id) || !rule.operator) {
            toastApi.error(
              `Rule ${
                i + 1
              } is incomplete. Please select a field and an operator.`
            );
            return false;
          }
          if (!rule.values || rule.values.length === 0) {
            toastApi.error(
              `Values are missing for rule ${
                i + 1
              } (Field: ${generateLabelFromEnumValue(rule.column_name ?? "")}).`
            );
            return false;
          }
          if (
            Array.isArray(rule.values) &&
            rule.values.some(
              (val) =>
                val === null ||
                val === undefined ||
                (typeof val === "string" && val.trim() === "")
            )
          ) {
            toastApi.error(
              `Rule ${i + 1} (Field: ${generateLabelFromEnumValue(
                rule.column_name ?? ""
              )}) contains empty or invalid selected values.`
            );
            return false;
          }
        }
        return true;
      },
      [generateLabelFromEnumValue]
    );

    const saveRulesData = useCallback(async (): Promise<boolean> => {
      if (!workflowId) {
        toastApi.error("Cannot save rules: Workflow ID is missing.");
        return false;
      }

      if (!validateRuleValues(rules)) {
        console.error("Rule validation failed before submission.");
        return false;
      }

      if (!criteriaPattern && rules.length > 0) {
        toastApi.error("Criteria pattern is required when rules are defined.");
        return false;
      }
      if (
        criteriaPattern &&
        criteriaPattern.trim() === "" &&
        rules.length > 0
      ) {
        toastApi.error(
          "Criteria pattern cannot be empty when rules are defined."
        );
        return false;
      }

      if (
        rules.length === 0 &&
        criteriaPattern &&
        criteriaPattern.trim() !== ""
      ) {
        toastApi.warning("Criteria pattern ignored as no rules are defined.");
      }

      let hasChanged = false;
      if (originalRulesData) {
        const triggerChanged = triggerEvent !== originalRulesData.triggerEvent;
        const patternChanged =
          criteriaPattern !== originalRulesData.criteriaPattern;
        const rulesChanged = !ruleChangeDetection(
          rules,
          originalRulesData.rules || []
        );
        hasChanged = triggerChanged || patternChanged || rulesChanged;
      } else if (
        rules.length > 0 ||
        (criteriaPattern && criteriaPattern.trim() !== "")
      ) {
        hasChanged = true;
      } else {
        return true;
      }

      if (!hasChanged) {
        return true;
      }

      if (isSubmitting) {
        return false;
      }
      try {
        const transformedRulesForPayload = rules
          .map((rule, index) => {
            const baseRulePayload: any = {
              logical_operator:
                rule.logical_operator || (index > 0 ? "AND" : undefined),
              operator: rule.operator,
              values: rule.values,
              sequence_order: rule.sequence_order || index + 1,
            };

            if (
              rule.column_name &&
              typeof rule.column_name === "string" &&
              rule.column_name.startsWith("level_")
            ) {
              const [, levelHierarchy] = rule.column_name.split("_");
              if (
                levelHierarchy !== undefined &&
                levelHierarchy !== null &&
                levelHierarchy !== "" &&
                !isNaN(Number(levelHierarchy))
              ) {
                return {
                  ...baseRulePayload,
                  column_id: levelHierarchy,
                };
              }
              console.error(
                "Invalid level ID in column_name:",
                rule.column_name
              );
              return null;
            } else if (rule.column_name) {
              return {
                ...baseRulePayload,
                column_name: rule.column_name,
              };
            }
            console.error(
              "Rule is missing column_name during transformation:",
              rule
            );
            return null;
          })
          .filter((rule) => rule !== null);

        const payload = {
          workflow_id: workflowId,
          trigger_event: triggerEvent,
          criteria_pattern:
            transformedRulesForPayload.length > 0
              ? criteriaPattern?.trim()
              : "",
          isUpdate: originalRulesData?.isUpdateForPayload ?? false,
          rules: transformedRulesForPayload,
        };
        const response = await updateRules(payload).unwrap();
        toastApi.success(
          response.message || "Workflow rules saved successfully."
        );
        return true;
      } catch (error: any) {
        handleError(error);
        return false;
      }
    }, [
      workflowId,
      triggerEvent,
      rules,
      criteriaPattern,
      originalRulesData,
      isSubmitting,
      validateRuleValues,
    ]);

    useImperativeHandle(
      ref,
      () => ({
        saveRulesData,
      }),
      [saveRulesData]
    );

    return (
      <div className="space-y-6 overflow-y-auto pb-[50px]">
        <div>
          <h2 className="text-lg">Filter the triggers</h2>
          <p className="text-xs text-muted">
            Once Case is &nbsp;
            {triggerEvent === "CASE_CREATED" ? "created" : "updated"}.
          </p>
        </div>

        <RuleBuilder rules={rules} onChange={handleRulesChange} />
        <CriteriaPatternEditor
          pattern={criteriaPattern}
          ruleCount={rules?.length ?? 0}
          onChange={handlePatternChange}
        />
      </div>
    );
  }
);

export default FlowStepTwo;
