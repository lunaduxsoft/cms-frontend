import { WorkflowRule } from "@/data/interfaces/workflow.interface";
import { RulesLogicalOperator, RuleType } from "@/data/enums/workflows.enums";

export type CleanedWorkflowRule = {
  logical_operator: RulesLogicalOperator;
  column_id?: string;
  column_name?: string | null;
  operator?: string | null;
  values: any;
  rule_type: RuleType;
};

export const mapRulesToPayload = (
  rules: WorkflowRule[]
): CleanedWorkflowRule[] => {
  return rules.map((r) => {
    let rule_type: RuleType = RuleType.ENTITY_MAPPING;

    const col = r.column_name ?? "";

    const isStatic = ["product_type_id", "incident_categorization_id"].includes(
      col
    );
    const isFormField = col === "form_field_id";
    const isEntityField = col.startsWith("level_");

    if (isStatic) {
      rule_type = RuleType.STATIC;
    } else if (isFormField) {
      rule_type = RuleType.FORMFIELD;
    }

    if (isEntityField) {
      const column_id = col.replace("level_", "");

      return {
        logical_operator: r.logical_operator as RulesLogicalOperator,
        column_id,
        operator: r.operator,
        values: r.values,
        rule_type,
      };
    }

    return {
      logical_operator: r.logical_operator as RulesLogicalOperator,
      column_name: col,
      operator: r.operator,
      values: r.values,
      rule_type,
    };
  });
};

export const generateCriteriaPattern = (
  rules: WorkflowRule[],
  prevPattern: string,
  generateDefaultPattern: (count: number) => string
): string => {
  const oldRuleCount = rules.length;

  if (oldRuleCount === 0) {
    return generateDefaultPattern(0);
  }

  let newPattern = "1";
  for (let i = 1; i < oldRuleCount; i += 1) {
    const operator =
      rules[i].logical_operator === RulesLogicalOperator.OR ? "OR" : "AND";
    newPattern += ` ${operator} ${i + 1}`;
  }

  return oldRuleCount > 0 ? newPattern : prevPattern;
};
