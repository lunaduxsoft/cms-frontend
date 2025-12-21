import SheetModal from "@/components/ui/custom/sheet-modal";
import React from "react";
import { useCaseFilter } from "../hooks/useCaseFilter";
import CriteriaPatternEditor from "@/components/forms/rule-builder/CriteriaPatternEditor";
import { Label } from "@/components/ui/label";
import SearchSelect from "@/components/ui/custom/search-select";
import CaseFilterRuleBuilder from "./CaseFilterRuleBuilder";

interface CaseFilterProps {
  isOpen: boolean;
  onClose: () => void;
}

const CaseFilter: React.FC<CaseFilterProps> = ({ isOpen, onClose }) => {
  const {
    rules,
    criteriaPattern,
    formData,
    formTypeOptions,
    formOptions,
    formFields,
    handleRulesChange,
    handlePatternChange,
    handleFormInputChange,
    handleFilterCases,
  } = useCaseFilter(isOpen);

  return (
    <SheetModal
      title="Filter Case"
      isOpen={isOpen}
      onClose={onClose}
      maxWidth="max-w-[50%]"
      onSave={handleFilterCases}
      saveText="Filter"
    >
      <div className="p-6">
        <div className="flex gap-4 mb-4 border-b pb-4 mb-2">
          <div className="flex-1">
            <Label>Form Type</Label>
            <SearchSelect
              value={formData.formType}
              onValueChange={(val) => {
                handleFormInputChange("formType", val as string);
                handleFormInputChange("formId", "");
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
              onValueChange={(val) =>
                handleFormInputChange("formId", val as string)
              }
              placeholder="Select Form"
              options={formOptions}
              search
              disabled={!formData.formType}
            />
          </div>
        </div>
        <CaseFilterRuleBuilder
          rules={rules}
          onChange={handleRulesChange}
          formFields={formFields}
        />
        {rules.length > 0 && (
          <div className="my-4">
            <CriteriaPatternEditor
              pattern={criteriaPattern}
              ruleCount={rules.length}
              onChange={handlePatternChange}
            />
          </div>
        )}
      </div>
    </SheetModal>
  );
};

export default CaseFilter;
