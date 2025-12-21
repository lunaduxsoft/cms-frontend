import { useMemo, useRef, useState } from "react";
import { useDependencies } from "../hooks/useDependencies";
import { useCopyDownRules } from "../hooks/useCopyDownRules";
import { FieldMasterType } from "@/data/enums/shared.enums";
import { useEntityDefaults } from "../hooks/useEntityDefaults";
import { useUniqueValidation } from "../hooks/useUniqueValidation";
import { FieldDF } from "@/features/masters/forms/types/forms.types";
import { getParsedValidationRules } from "../utils/parseValidationRules";

export type ParsedFieldDF = FieldDF & {
  parsedValidationRules?: any;
  rules?: any;
  hidden?: boolean;
};

type Props = {
  getValues?: any;
  setValue: any;
  watchedValues?: { fields?: Record<string, any> };
  setError?: any;
  clearErrors?: any;
  caseSystemId?: string;
  caseId?: string;
};

export const useFormEngine = (fields: FieldDF[], props: Props) => {
  const [uniqueErrors, setUniqueErrors] = useState<Record<string, string>>({});
  const uniqueCache = useRef<
    Record<string, { value: any; valid: boolean; msg: string }>
  >({});
  const dependencyApplied = useRef(new Set<string>());
  const initializedWithDefault = useRef(new Set<string>());
  const hasProcessedInitialDefaults = useRef(false);

  const baseProcessedFields: ParsedFieldDF[] = useMemo(() => {
    const cloned: ParsedFieldDF[] = JSON.parse(JSON.stringify(fields || []));
    cloned.forEach((field) => {
      if (field.form_field_copy_down_to?.length) {
        const [rule] = field.form_field_copy_down_to;
        if (rule && rule.rules) {
          const ruleName = Object.keys(rule.rules).find(
            (key) => rule.rules[key] === true
          );
          if (ruleName) {
            field.copy_down_rule = {
              ...rule,
              rule: ruleName,
            };
          }
        }
      }

      field.parsedValidationRules =
        typeof field.validation_rules === "string"
          ? (() => {
              try {
                return JSON.parse(field.validation_rules);
              } catch {
                return {};
              }
            })()
          : field.validation_rules || {};

      let rules = getParsedValidationRules(field);

      if (field?.type === FieldMasterType.FILE_UPLOAD) {
        const hasExistingAttachments =
          Array.isArray(field.attachments) && field.attachments.length > 0;

        if (hasExistingAttachments) {
          rules = { ...rules, required: false };
          field.required = false;
        }
      }

      if (field.parsedValidationRules?.validate_unique === "HARD_STOP") {
        rules.validate = {
          ...(rules.validate || {}),
          uniqueCheck: (currentValue: any) => {
            const cache = uniqueCache.current[field.id];
            if (!cache) return true;
            if (cache.value !== currentValue) return true;
            return cache.valid || cache.msg;
          },
        };
      }

      field.rules = rules;
    });

    return cloned;
  }, [fields]);

  if (!hasProcessedInitialDefaults.current) {
    baseProcessedFields.forEach((field) => {
      const defaultVal = field.defaultValue ?? field.default_value ?? "";
      const hasDefault =
        defaultVal !== "" && defaultVal !== null && defaultVal !== undefined;
      if (hasDefault && field.copy_down_rule?.rule) {
        initializedWithDefault.current.add(field.id);
      }
    });
    hasProcessedInitialDefaults.current = true;
  }

  const fieldsWithDeps = useDependencies(baseProcessedFields, {
    watchedValues: props.watchedValues,
    setValue: props.setValue,
  });

  useCopyDownRules(fieldsWithDeps, {
    watchedValues: props.watchedValues,
    getValues: props.getValues,
    setValue: props.setValue,
    dependencyApplied,
    initializedWithDefault,
  });

  useEntityDefaults(fieldsWithDeps, {
    getValues: props.getValues,
    setValue: props.setValue,
  });

  useUniqueValidation(fieldsWithDeps, {
    watchedValues: props.watchedValues,
    setError: props.setError,
    clearErrors: props.clearErrors,
    setUniqueErrors,
    caseSystemId: props.caseSystemId,
    caseId: props.caseId,
    uniqueCache,
  });

  return {
    processedFields: fieldsWithDeps,
    uniqueErrors,
  };
};
