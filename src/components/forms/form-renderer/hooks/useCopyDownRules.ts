import { useEffect } from "react";
import { ParsedFieldDF } from "../core/useFormEngine";
import { VALIDATION_KEY_MAP } from "../config/fieldValidations";
import {
  isValueEmpty,
  normalizeDateToString,
  normalizeForComparison,
} from "../utils/normalize";
import { FieldMasterType } from "@/data/enums/forms.enums";

interface Props {
  watchedValues?: { fields?: Record<string, any> };
  getValues?: any;
  setValue: any;
  dependencyApplied: React.MutableRefObject<Set<string>>;
  initializedWithDefault: React.MutableRefObject<Set<string>>;
}

export const useCopyDownRules = (
  fields: ParsedFieldDF[],
  {
    watchedValues,
    getValues,
    setValue,
    dependencyApplied,
    initializedWithDefault,
  }: Props
) => {
  const currentFields = watchedValues?.fields || {};
  const resolveFieldValue = (fieldId: string) => {
    if (currentFields[fieldId] !== undefined) {
      return currentFields[fieldId];
    }
    const formValue = getValues(fieldId);
    if (!isValueEmpty(formValue)) {
      return formValue;
    }
    const fieldConfig = fields.find((f) => f.id === fieldId);
    return fieldConfig?.submittedValue ?? fieldConfig?.defaultValue;
  };

  useEffect(() => {
    if (!getValues) return;
    fields.forEach((field) => {
      if (!field.form_field_dependency?.length) return;
      const [dependency] = field.form_field_dependency;
      const controlValue = resolveFieldValue(dependency.control_field_id);

      let dependencyMet = false;

      if (!isValueEmpty(controlValue)) {
        if (dependency.trigger_operator === "EQUALS") {
          dependencyMet = dependency.trigger_value.includes(
            String(controlValue)
          );
        } else if (dependency.trigger_operator === "NOTEQUALS") {
          dependencyMet = !dependency.trigger_value.includes(
            String(controlValue)
          );
        }
      }

      if (dependencyMet && dependency.set_value?.length > 0) {
        if (dependencyApplied.current.has(field.id)) return;

        const dependentFieldName = `fields.${field.id}`;
        const [newValue] = dependency.set_value;
        const currentValue = getValues(dependentFieldName);

        const normalizedNew = normalizeForComparison(newValue);
        const normalizedCurrent = normalizeForComparison(currentValue);

        if (normalizedCurrent !== normalizedNew) {
          setValue(dependentFieldName, newValue, {
            shouldValidate: true,
            shouldDirty: true,
          });
          dependencyApplied.current.add(field.id);
        }
      }
    });

    fields.forEach((field) => {
      const copyRule = field.copy_down_rule;
      if (!copyRule?.rule) return;

      const copyFromFieldId = copyRule.copy_from_field_id;
      const copyToFieldName = `fields.${field.id}`;

      const resolvedSourceValue = resolveFieldValue(copyFromFieldId);
      const currentTargetValue = getValues(copyToFieldName);

      if (copyRule.rule === VALIDATION_KEY_MAP.copy_as_is) {
        if (initializedWithDefault.current.has(field.id)) {
          initializedWithDefault.current.delete(field.id);
          return;
        }

        let effectiveSourceValue = resolvedSourceValue;

        if (
          isValueEmpty(effectiveSourceValue) &&
          !isValueEmpty(copyRule.copy_down_value)
        ) {
          effectiveSourceValue = copyRule.copy_down_value;
        }

        const normalizedSource = normalizeForComparison(effectiveSourceValue);
        const normalizedTarget = normalizeForComparison(currentTargetValue);

        if (normalizedSource !== normalizedTarget) {
          let valueToSet = effectiveSourceValue;
          const copyFromField = fields.find((f) => f.id === copyFromFieldId);
          if (copyFromField?.type === FieldMasterType.DATE) {
            valueToSet = normalizeDateToString(effectiveSourceValue);
          }

          setValue(copyToFieldName, valueToSet || null, {
            shouldValidate: true,
            shouldDirty: true,
          });
        }
      } else if (copyRule.rule === VALIDATION_KEY_MAP.set_value) {
        if (initializedWithDefault.current.has(field.id)) {
          initializedWithDefault.current.delete(field.id);
          return;
        }

        const daysToAdd = copyRule.value;

        if (
          resolvedSourceValue &&
          !isNaN(new Date(resolvedSourceValue).getTime()) &&
          typeof daysToAdd === "number"
        ) {
          const sourceDate = new Date(resolvedSourceValue);
          const newTargetDate = new Date(sourceDate);
          newTargetDate.setDate(sourceDate.getDate() + daysToAdd);

          const normalizedNewTargetString =
            normalizeDateToString(newTargetDate);

          if (normalizedNewTargetString !== currentTargetValue) {
            setValue(copyToFieldName, normalizedNewTargetString, {
              shouldValidate: true,
              shouldDirty: true,
            });
          }
        }
      }
    });
  }, [fields, currentFields, getValues, setValue]);
};
