import React from "react";
import { WorkflowRule } from "@/data/interfaces/workflow.interface";
import SearchSelect from "@/components/ui/custom/search-select";
import CriteriaPatternEditor from "@/components/forms/rule-builder/CriteriaPatternEditor";
import CaseFilterRuleBuilder from "../../components/CaseFilterRuleBuilder";
import { Label } from "@/components/ui/label";

type Props = {
  rules: WorkflowRule[];
  criteriaPattern: string;
  formData: { formType: string; formId: string };
  formTypeOptions: { id: string; name: string }[];
  formOptions: { id: string; name: string }[];
  formFields: any;
  onRulesChange: (rules: WorkflowRule[]) => void;
  onPatternChange: (pattern: string) => void;
  onFormInputChange: (key: string, value: string) => void;
};

const CaseBulkAssignFilterStep: React.FC<Props> = ({
  rules,
  criteriaPattern,
  formData,
  formTypeOptions,
  formOptions,
  formFields,
  onRulesChange,
  onPatternChange,
  onFormInputChange,
}) => {
  return (
    <>
      <div className="flex gap-4 mb-4 hidden">
        <div className="flex-1">
          <Label>Form Type</Label>
          <SearchSelect
            value={formData.formType}
            onValueChange={(val) => {
              onFormInputChange("formType", val as string);
              onFormInputChange("formId", "");
            }}
            placeholder="Select Form Type"
            options={formTypeOptions}
            search
          />
        </div>

        <div className="flex-1">
          <Label>Form</Label>
          <SearchSelect
            value={formData.formId}
            onValueChange={(val) => onFormInputChange("formId", val as string)}
            placeholder="Select Form"
            options={formOptions}
            search
            disabled={!formData.formType}
          />
        </div>
      </div>

      <CaseFilterRuleBuilder
        rules={rules}
        onChange={onRulesChange}
        formFields={formFields}
      />

      {rules.length > 0 && (
        <div className="my-4">
          <CriteriaPatternEditor
            pattern={criteriaPattern}
            ruleCount={rules.length}
            onChange={onPatternChange}
          />
        </div>
      )}
    </>
  );
};

export default CaseBulkAssignFilterStep;
