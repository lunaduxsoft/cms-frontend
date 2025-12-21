import { useState, useCallback, useEffect } from "react";
import { useForm } from "react-hook-form";
import { useDispatch } from "react-redux";
import { AppDispatch } from "@/store/store";
import { changeEmptyToNull, handleError } from "@/utils/shared.utils";
import { fetchMasterDataUnpaginated } from "@/store/workspace_settings/customisation/masterListSlice";
import { WorkflowRule } from "@/data/interfaces/workflow.interface";
import { FormTypeMappingPayload } from "@/data/interfaces/form-rules.interface";
import {
  RulesLogicalOperator,
  TriggerFilterType,
} from "@/data/enums/workflows.enums";
import {
  useAddFormRuleMutation,
  useUpdateFormRuleMutation,
} from "@/store/workspace_settings/automation/formRulesApiSlice";
import { toastApi } from "@/components/toast/ToastProvider";

interface UseFormRuleProps {
  onClose: () => void;
  order: number;
  formRuleForEdit?: any;
}

const generateLabelFromEnumValue = (value: string): string => {
  if (!value) return "";
  return value
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(" ");
};

export const useFormRule = ({
  onClose,
  order,
  formRuleForEdit,
}: UseFormRuleProps) => {
  const dispatch = useDispatch<AppDispatch>();
  const [isLoading, setIsLoading] = useState(false);
  const [rules, setRules] = useState<WorkflowRule[]>([]);
  const [criteriaPattern, setCriteriaPattern] = useState<string>("");
  const [formTypeMappings, setFormTypeMappings] = useState<any[]>([]);
  const [filterType, setFilterType] = useState("all");

  const id = formRuleForEdit?.id || null;
  const isEditMode = Boolean(id);

  const [initialRules, setInitialRules] = useState<WorkflowRule[] | null>(null);
  const [initialFormTypeMappings, setInitialFormTypeMappings] = useState<
    FormTypeMappingPayload[] | null
  >(null);
  const [initialCriteriaPattern, setInitialCriteriaPattern] =
    useState<string>("");

  const [addFormRule] = useAddFormRuleMutation();
  const [updateFormRule] = useUpdateFormRuleMutation();

  const formMethods = useForm<{
    name: string;
    description: string;
  }>({
    defaultValues: {
      name: "",
      description: "",
    },
  });

  const { setValue, reset } = formMethods;

  useEffect(() => {
    dispatch(fetchMasterDataUnpaginated({ key: "FormType" }));
  }, [dispatch]);

  const generateDefaultPattern = useCallback((count: number): string => {
    if (count === 0) return "";
    if (count === 1) return "1";
    return Array.from({ length: count }, (_, i) => i + 1).join(" AND ");
  }, []);

  useEffect(() => {
    if (isEditMode && formRuleForEdit) {
      const ruleData = formRuleForEdit;
      const fetchedRules = ruleData.form_rule_condition || [];
      const transformedFetchedRules: WorkflowRule[] = fetchedRules
        .map((rule: any) => {
          const baseRule: WorkflowRule = {
            id: rule.id || crypto.randomUUID(),
            sequence_order: rule.sequence_order,
            logical_operator: rule.logical_operator,
            operator: rule.operator,
            values: rule.values || [],
            selected_values_display: [],
          };

          if (rule.column_id !== undefined && rule.column_id !== null) {
            baseRule.column_name = `level_${rule.column_id}`;
          } else if (rule.column_name) {
            baseRule.column_name = rule.column_name;
          } else {
            return null;
          }

          baseRule.selected_values_display = (rule.values || []).map(
            (val: any) => ({
              id: val,
              name: `ID: ${val}`,
            })
          );
          return baseRule;
        })
        .filter((rule: any) => rule !== null);

      const fetchedFormMappings = ruleData.form_type_mapping || [];
      const fetchedCriteriaPattern =
        ruleData.criteria_pattern ||
        generateDefaultPattern(transformedFetchedRules.length);
      const backendTriggerFilter = ruleData.trigger_filter;
      setFilterType(
        backendTriggerFilter === "FILTER_CRITERIA" ? "criteria" : "all"
      );

      setValue("name", ruleData.name || "");
      setValue("description", ruleData.description || "");
      setRules(transformedFetchedRules);
      setInitialRules(transformedFetchedRules);
      setFormTypeMappings(fetchedFormMappings);
      setInitialFormTypeMappings(fetchedFormMappings);
      setCriteriaPattern(fetchedCriteriaPattern);
      setInitialCriteriaPattern(fetchedCriteriaPattern);
    } else {
      reset({ name: "", description: "" });
      setRules([]);
      setFormTypeMappings([]);
      setCriteriaPattern("");
    }
  }, [formRuleForEdit, isEditMode, setValue, reset, generateDefaultPattern]);

  const handleRulesChange = useCallback(
    (newRules: WorkflowRule[]) => {
      const oldRuleCount = rules.length;
      const operatorsChanged =
        rules.length === newRules.length &&
        rules.some(
          (oldRule, idx) =>
            oldRule.logical_operator !== newRules[idx].logical_operator
        );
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

      if (
        updatedRules.length !== oldRuleCount ||
        criteriaPattern === "" ||
        operatorsChanged
      ) {
        let newPattern = "1";
        for (let i = 1; i < updatedRules.length; i += 1) {
          const operator =
            updatedRules[i].logical_operator === RulesLogicalOperator.OR
              ? "OR"
              : "AND";
          newPattern += ` ${operator} ${i + 1}`;
        }
        setCriteriaPattern(
          updatedRules.length > 0
            ? newPattern
            : generateDefaultPattern(updatedRules.length)
        );
      }
    },
    [generateDefaultPattern, rules, criteriaPattern]
  );

  const handlePatternChange = useCallback((newPattern: string) => {
    setCriteriaPattern(newPattern);
  }, []);

  const handleFormTypeMappingsSave = useCallback(
    (payload: FormTypeMappingPayload[]) => {
      setFormTypeMappings(payload);
    },
    []
  );

  const validateRuleValues = (rulesToValidate: WorkflowRule[]): boolean => {
    for (let i = 0; i < rulesToValidate.length; i += 1) {
      const rule = rulesToValidate[i];
      if (!rule.column_name || !rule.operator) {
        toastApi.error(
          `Rule ${i + 1} is incomplete. Please select a field and an operator.`
        );
        return false;
      }
      if (
        !rule.values ||
        rule.values.length === 0 ||
        rule.values.some(
          (val) =>
            val === null || val === undefined || String(val).trim() === ""
        )
      ) {
        toastApi.error(
          `Values are missing or invalid for rule ${
            i + 1
          } (Field: ${generateLabelFromEnumValue(rule.column_name)}).`
        );
        return false;
      }
    }
    return true;
  };

  const onSubmit = async (formValues: {
    name: string;
    description: string;
  }) => {
    if (!formValues.name.trim()) {
      toastApi.error("Rule name is required.");
      return;
    }
    if (filterType === "criteria") {
      if (rules.length === 0) {
        toastApi.error("Please add at least one rule for filter criteria.");
        return;
      }
      if (!validateRuleValues(rules)) {
        return;
      }
    }
    if (formTypeMappings.length === 0) {
      toastApi.error("Please select at least one form type.");
      return;
    }

    const invalidMapping = formTypeMappings.find(
      (item) => !item.form_mapping || item.form_mapping.length === 0
    );

    if (invalidMapping) {
      toastApi.error(
        "Each mapped form type must have at least one form selected."
      );
      return;
    }
    setIsLoading(true);
    try {
      const transformedRulesForPayload = rules.map((rule) => {
        const baseRulePayload: any = {
          logical_operator: rule.logical_operator,
          operator: rule.operator,
          values: rule.values,
          sequence_order: rule.sequence_order,
        };
        if (rule.column_name?.startsWith("level_")) {
          return {
            ...baseRulePayload,
            column_id: rule.column_name.split("_")[1],
          };
        }
        return { ...baseRulePayload, column_name: rule.column_name };
      });

      const transformedFormTypeMappings = (formTypeMappings || []).map(
        (item) => ({
          form_type_id: item.form_type.id,
          sequence_order: item.sequence_order,
          form_mapping: (item.form_mapping || []).map((fm: any) => ({
            form_id: fm.form.id,
            sequence_order: fm.sequence_order,
          })),
        })
      );

      const rawPayload: any = {
        name: formValues.name,
        description: formValues.description || "",
        trigger_filter:
          filterType === "all"
            ? TriggerFilterType.ALL_CASES
            : TriggerFilterType.FILTER_CRITERIA,
        form_type_mapping: transformedFormTypeMappings,
        sequence_order: isEditMode ? formRuleForEdit.sequence_order : order,
      };

      if (filterType === "criteria") {
        rawPayload.criteria_pattern = criteriaPattern;
        rawPayload.rules = transformedRulesForPayload;
      }

      const payload = changeEmptyToNull(rawPayload);

      if (isEditMode && id) {
        payload.isRuleUpdated =
          JSON.stringify(rules) !== JSON.stringify(initialRules) ||
          criteriaPattern !== initialCriteriaPattern;
        payload.isFormMappingUpdated =
          JSON.stringify(formTypeMappings) !==
          JSON.stringify(initialFormTypeMappings);
        await updateFormRule({ id, ...payload }).unwrap();
        toastApi.success("Form rule updated successfully");
      } else {
        await addFormRule(payload).unwrap();
        toastApi.success("Form rule added successfully");
      }
      onClose();
    } catch (err) {
      handleError(err);
    } finally {
      setIsLoading(false);
    }
  };

  return {
    formMethods,
    isLoading,
    rules,
    criteriaPattern,
    formTypeMappings,
    isEditMode,
    filterType,
    setFilterType,
    handleRulesChange,
    handlePatternChange,
    handleFormTypeMappingsSave,
    onSubmit,
  };
};
