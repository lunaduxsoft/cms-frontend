import { useEffect, useState, useRef, useMemo } from "react";
import { ParsedFieldDF } from "../core/useFormEngine";

interface Props {
  watchedValues?: { fields?: Record<string, any> };
  setValue?: any;
}

export const useDependencies = (
  fields: ParsedFieldDF[],
  { watchedValues, setValue }: Props
) => {
  const [processed, setProcessed] = useState(fields);
  const currentFields = watchedValues?.fields || {};
  const fieldDefaultMap = useMemo(() => {
    return fields.reduce((acc, field) => {
      acc[field.id] =
        field.submittedValue ??
        field.defaultValue ??
        (field as any).default_value ??
        "";
      return acc;
    }, {} as Record<string, any>);
  }, [fields]);
  const prevFieldsRef = useRef<Record<string, any>>({});
  const processedRef = useRef(fields);
  const prevTriggerValues = useRef<Record<string, any>>({});
  const prevVisibilityRef = useRef<Record<string, boolean>>({});
  const initializedControls = useRef<Set<string>>(new Set());
  const hasWatchedValuesChanged = () => {
    const prev = prevFieldsRef.current;
    const curr = currentFields;
    const prevKeys = Object.keys(prev);
    const currKeys = Object.keys(curr);
    if (prevKeys.length !== currKeys.length) return true;
    return currKeys.some((key) => (prev[key] ?? "") !== (curr[key] ?? ""));
  };
  useEffect(() => {
    const fieldsChanged =
      JSON.stringify(fields.map((f) => f.id)) !==
      JSON.stringify(processedRef.current.map((f) => f.id));
    const watchedChanged = hasWatchedValuesChanged();
    if (!fieldsChanged && !watchedChanged) return;
    prevFieldsRef.current = { ...currentFields };
    let hasLayoutChanges = false;
    const nextTriggerValues: Record<string, any> = {};
    const nextVisibility: Record<string, boolean> = {};
    const updated = fields.map((field) => {
      const deps = field.form_field_dependency;
      if (!deps || deps.length === 0) {
        nextVisibility[field.id] = !field.hidden;
        return { ...field };
      }
      const dependency = deps[0];
      const controlId = dependency.control_field_id;
      const dependentFieldId = dependency.dependent_field_id;
      let controlValue = currentFields[controlId];
      if (controlValue === undefined) controlValue = fieldDefaultMap[controlId];
      const controlValueStr = String(controlValue ?? "")
        .trim()
        .toLowerCase();
      const triggerValues = (dependency.trigger_value || []).map((v: string) =>
        String(v).trim().toLowerCase()
      );
      const prevValue = prevTriggerValues.current[controlId];
      const controlChanged = String(controlValue) !== String(prevValue);
      const isControlInitialized = initializedControls.current.has(controlId);
      let shouldShow = false;
      if (dependency.trigger_operator === "EQUALS") {
        shouldShow = triggerValues.includes(controlValueStr);
      } else if (dependency.trigger_operator === "NOTEQUALS") {
        shouldShow = !triggerValues.includes(controlValueStr);
      }
      const prevVisible = prevVisibilityRef.current[field.id] ?? !field.hidden;
      const justBecameVisible = !prevVisible && shouldShow;
      nextVisibility[field.id] = shouldShow;
      const newField = { ...field };
      const isHidden = !shouldShow;
      if (newField.hidden !== isHidden) {
        newField.hidden = isHidden;
        hasLayoutChanges = true;
      }
      if (shouldShow && dependency.is_mandatory) {
        if (!newField.required) {
          newField.required = true;
          newField.rules = {
            ...(newField.rules || {}),
            required: "This field is required.",
          };
          hasLayoutChanges = true;
        }
      } else {
        if (newField.required) {
          newField.required = false;
          if (newField.rules?.required) {
            delete newField.rules.required;
          }
          hasLayoutChanges = true;
        }
      }
      if (setValue) {
        const path = `fields.${dependentFieldId}`;
        if (shouldShow) {
          const currentDependentValue = currentFields[dependentFieldId];
          const isEmpty =
            currentDependentValue === undefined ||
            currentDependentValue === null ||
            currentDependentValue === "";
          const hasSubmittedValue =
            field.submittedValue !== undefined &&
            field.submittedValue !== null &&
            field.submittedValue !== "";
          if (justBecameVisible) {
            if (hasSubmittedValue) {
              setValue(path, field.submittedValue, {
                shouldValidate: true,
                shouldDirty: false,
              });
            } else if (isEmpty && dependency.set_value?.length > 0) {
              setValue(path, dependency.set_value[0], {
                shouldValidate: true,
                shouldDirty: true,
              });
            }
          } else if (
            controlChanged &&
            isControlInitialized &&
            isEmpty &&
            dependency.set_value?.length > 0
          ) {
            setValue(path, dependency.set_value[0], {
              shouldValidate: true,
              shouldDirty: true,
            });
          }
        } else {
          if (prevVisible) {
            setValue(path, "", {
              shouldValidate: false,
              shouldDirty: true,
            });
          }
        }
      }
      nextTriggerValues[controlId] = controlValue;
      if (!isControlInitialized && controlValue !== undefined) {
        initializedControls.current.add(controlId);
      }
      return newField;
    });
    prevTriggerValues.current = nextTriggerValues;
    prevVisibilityRef.current = nextVisibility;
    if (hasLayoutChanges || fieldsChanged) {
      setProcessed(updated);
      processedRef.current = updated;
    }
  }, [fields, setValue, fieldDefaultMap, watchedValues]);
  return processed;
};
