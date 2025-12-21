import { RulesLogicalOperator } from "@/data/enums/workflows.enums";
import { sharedFormsService } from "@/shared/services/sharedForms.service";
import { useCallback, useEffect, useState } from "react";
import { generateCriteriaPattern } from "../../bulk-assign/utils/caseBulkAssign.utils";

export const useCaseFilter = (isModalOpen: boolean) => {
  const [rules, setRules] = useState<any[]>([]);
  const [criteriaPattern, setCriteriaPattern] = useState("");
  const [formTypes, setFormTypes] = useState<any[]>([]);
  const [forms, setForms] = useState<any[]>([]);
  const [formData, setFormData] = useState({
    formType: "",
    formId: "",
  });
  const [formFields, setFormFields] = useState<any[]>([]);

  useEffect(() => {
    if (!isModalOpen) return;

    const loadFormTypes = async () => {
      const types = await sharedFormsService.getFormTypes();
      setFormTypes(types?.data);
    };

    loadFormTypes();
  }, [isModalOpen]);

  useEffect(() => {
    if (!isModalOpen) return;
    if (!formData.formType) {
      setForms([]);
      return;
    }

    const loadForms = async () => {
      const formsResp = await sharedFormsService.getFormsByFormType(
        formData.formType
      );
      setForms(formsResp?.data);
    };

    loadForms();
  }, [isModalOpen, formData.formType]);

  useEffect(() => {
    if (!isModalOpen) return;
    if (!formData.formId) {
      setFormFields([]);
      return;
    }

    const loadFormFields = async () => {
      const resp = await sharedFormsService.getFormFields(formData.formId);
      const fields = resp?.pages?.[0]?.formFields || [];
      setFormFields(fields);
    };

    loadFormFields();
  }, [isModalOpen, formData.formId]);

  const formTypeOptions = formTypes.map((ft: any) => ({
    id: ft.id,
    name: ft.name,
  }));

  const formOptions = forms.map((f: any) => ({
    id: f.id,
    name: f.version ? `${f.name} (v${f.version})` : f.name,
  }));

  const handleFormInputChange = (key: string, value: string) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
  };

  const generateDefaultPattern = useCallback((count: number): string => {
    if (count === 0) return "";
    if (count === 1) return "1";
    return Array.from({ length: count }, (_, i) => i + 1).join(" AND ");
  }, []);

  const handleRulesChange = useCallback(
    (newRules: any[]) => {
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

      const newPattern = generateCriteriaPattern(
        updatedRules,
        criteriaPattern,
        generateDefaultPattern
      );
      setCriteriaPattern(newPattern);
    },
    [criteriaPattern, generateDefaultPattern]
  );

  const handlePatternChange = useCallback((newPattern: string) => {
    setCriteriaPattern(newPattern);
  }, []);

  const handleFilterCases = () => {
    console.log("filter cases");
  };

  return {
    rules,
    criteriaPattern,
    formData,
    formOptions,
    formTypeOptions,
    formFields,
    handleFormInputChange,
    handleRulesChange,
    handlePatternChange,
    handleFilterCases,
  };
};
