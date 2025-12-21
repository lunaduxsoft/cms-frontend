import {
  forwardRef,
  useEffect,
  useState,
  useImperativeHandle,
  useCallback,
} from "react";
import { Label } from "@/components/ui/label";
import { RulesLogicalOperator } from "@/data/enums/workflows.enums";
import { getRequest } from "@/utils/api-functions";
import { handleFetchError } from "@/utils/shared.utils";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

import RuleBuilder from "@/components/forms/rule-builder/RuleBuilder";
import CriteriaPatternEditor from "@/components/forms/rule-builder/CriteriaPatternEditor";
import { WorkflowRule } from "@/data/interfaces/workflow.interface";
import ApplyConditionsSkeleton from "@/components/ui/skeleton/ApplyConditionsSkeleton";
import { toastApi } from "@/components/toast/ToastProvider";

interface ConditionPayloadRule {
  sequence_order: number;
  logical_operator: string;
  column_name?: string;
  column_id?: string;
  operator: string;
  values: string[];
}

interface Props {
  workflow_group_id: string | null;
}

export interface ApplyConditionsHandle {
  preparePayload: () => {
    workflow_group_id: string;
    criteria_pattern: string | null;
    execute_group_action: string;
    rules: ConditionPayloadRule[];
    isUpdate: boolean;
  } | null;
}

const ApplyConditions = forwardRef<ApplyConditionsHandle, Props>(
  ({ workflow_group_id }, ref) => {
    const [rules, setRules] = useState<WorkflowRule[]>([]);
    const [criteriaPattern, setCriteriaPattern] = useState<string>("");
    const [isLoading, setIsLoading] = useState(false);
    const [isUpdating, setIsUpdating] = useState(false);

    const generateDefaultPattern = useCallback((count: number): string => {
      if (count === 0) return "";
      if (count === 1) return "1";

      return Array.from({ length: count }, (_, i) => i + 1).join(" AND ");
    }, []);

    const fetchDataForGroup = useCallback(async () => {
      if (!workflow_group_id) {
        setRules([]);
        setCriteriaPattern("");
        setIsUpdating(false);
        return;
      }
      setIsLoading(true);
      setIsUpdating(false);
      try {
        const response = await getRequest(
          `/workflows/set-group-condition/${workflow_group_id}`
        );

        if (
          response.success &&
          response.data?.data &&
          Array.isArray(response.data.data)
        ) {
          const fetchedRules = response.data.data;

          if (fetchedRules.length > 0) {
            const [{ workflow_group }] = fetchedRules;
            const fetchedPattern = workflow_group?.criteria_pattern || "";

            const mappedRules: WorkflowRule[] = fetchedRules.map(
              (rule: any, index: number) => ({
                id: rule.id || crypto.randomUUID(),
                sequence_order: rule.sequence_order || index + 1,
                logical_operator:
                  rule.logical_operator ||
                  (index === 0
                    ? RulesLogicalOperator.WHEN
                    : RulesLogicalOperator.AND),
                column_name: rule.column_name,
                column_id: rule.column_id,
                operator: rule.operator,
                values: Array.isArray(rule.values)
                  ? rule.values
                  : rule.values
                  ? [rule.values]
                  : [],
                field_type: rule.column_name || rule.column_id,
              })
            );

            setRules(mappedRules);
            setCriteriaPattern(
              fetchedPattern || generateDefaultPattern(mappedRules.length)
            );
            setIsUpdating(true);
          } else {
            setRules([]);
            setCriteriaPattern("");
            setIsUpdating(false);
          }
        } else if (!response.success) {
          toastApi.error(
            response.data?.message || "Failed to fetch conditions."
          );
          setRules([]);
          setCriteriaPattern("");
          setIsUpdating(false);
        } else {
          toastApi.warning(
            "Could not read existing conditions (unexpected format)."
          );
          setRules([]);
          setCriteriaPattern("");
          setIsUpdating(false);
        }
      } catch (error) {
        handleFetchError(error);
        setRules([]);
        setCriteriaPattern("");
        setIsUpdating(false);
      } finally {
        setIsLoading(false);
      }
    }, [workflow_group_id, generateDefaultPattern]);
    useEffect(() => {
      fetchDataForGroup();
    }, [fetchDataForGroup]);

    const handleRulesChange = useCallback(
      (newRules: WorkflowRule[]) => {
        const oldRuleCount = rules.length;

        const updatedRules = newRules.map((rule, index) => ({
          ...rule,
          sequence_order: index + 1,
          logical_operator:
            index === 0
              ? RulesLogicalOperator.WHEN
              : rule.logical_operator === RulesLogicalOperator.WHEN
              ? RulesLogicalOperator.AND
              : rule.logical_operator || RulesLogicalOperator.AND,
        }));
        setRules(updatedRules);

        if (updatedRules.length !== oldRuleCount) {
          setCriteriaPattern(generateDefaultPattern(updatedRules.length));
        }
      },
      [generateDefaultPattern, rules.length]
    );

    const handlePatternChange = useCallback((newPattern: string) => {
      setCriteriaPattern(newPattern);
    }, []);

    useImperativeHandle(
      ref,
      () => ({
        preparePayload: () => {
          if (!workflow_group_id) {
            toastApi.error(
              "Workflow Group ID is missing. Cannot prepare payload."
            );
            return null;
          }

          if (rules.length > 0 && !criteriaPattern.trim()) {
            toastApi.error(
              "Criteria Pattern cannot be empty when conditions are defined."
            );

            return null;
          }

          if (rules.length === 0 && criteriaPattern.trim() !== "") {
            toastApi.error(
              "Criteria Pattern must be empty when no conditions are defined."
            );

            return null;
          }

          const transformedRulesForPayload = rules.map((rule) => {
            const baseRulePayload: any = {
              logical_operator: rule.logical_operator || "AND",
              operator: rule.operator,
              values: rule.values,
              sequence_order: rule.sequence_order || rules.indexOf(rule) + 1,
            };

            if (rule.column_name && rule.column_name.startsWith("level_")) {
              const [, levelHierarchy] = rule.column_name.split("_");
              return {
                ...baseRulePayload,
                column_id: levelHierarchy,
              };
            }
            return {
              ...baseRulePayload,
              column_name: rule.column_name,
            };
          });
          const finalPayload = {
            workflow_group_id: workflow_group_id,
            criteria_pattern: rules.length > 0 ? criteriaPattern.trim() : null,
            execute_group_action: "SKIP",
            rules: transformedRulesForPayload,
            isUpdate: isUpdating,
          };

          return finalPayload;
        },
      }),
      [workflow_group_id, rules, criteriaPattern, isUpdating]
    );

    if (isLoading) {
      return <ApplyConditionsSkeleton />;
    }

    if (!workflow_group_id && !isLoading) {
      return (
        <div className="p-4 text-center text-muted-foreground">
          No workflow group selected. Please select a group to configure its
          conditions.
        </div>
      );
    }

    return (
      <div className="space-y-6 pb-10">
        <div>
          <h2 className="text-xl tracking-wide">Filter the triggers</h2>
          <p className="text-sm text-muted mt-1">
            Set the rules that must be met to skip this workflow group
            automatically.
          </p>
        </div>

        <RuleBuilder rules={rules} onChange={handleRulesChange} />

        {rules.length > 0 && (
          <CriteriaPatternEditor
            pattern={criteriaPattern}
            ruleCount={rules.length}
            onChange={handlePatternChange}
          />
        )}

        <div>
          <h2 className="text-xl tracking-wide">Actions</h2>
        </div>
        <div>
          <RadioGroup defaultValue="skip" value="skip">
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="skip" id="skip-step" disabled />
              <Label htmlFor="skip-step" className="font-medium cursor-pointer">
                Skip this step
              </Label>
            </div>
          </RadioGroup>
        </div>
      </div>
    );
  }
);

export default ApplyConditions;
