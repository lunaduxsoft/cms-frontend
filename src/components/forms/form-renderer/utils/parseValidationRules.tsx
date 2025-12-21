import { FieldDF } from "@/features/masters/forms/types/forms.types";
import { getSafePattern } from "@/utils/shared.utils";

export const getParsedValidationRules = (field: FieldDF) => {
  const rules: any = {};
  const fieldName = `fields.${field.id}`;
  const label = fieldName;
  let parsedRules: any = {};

  if (field.validation_rules) {
    try {
      parsedRules =
        typeof field.validation_rules === "string"
          ? JSON.parse(field.validation_rules)
          : field.validation_rules || {};
    } catch (e) {
      console.error(
        `Failed to parse validation_rules for field "${label}":`,
        e
      );
    }
  }

  const isDependentField =
    Array.isArray(field.form_field_dependency) &&
    field.form_field_dependency.length > 0;

  if (parsedRules.required && !isDependentField) {
    rules.required =
      typeof parsedRules.required === "string"
        ? parsedRules.required
        : `This Field is required`;
  }
  if (parsedRules.mandatory && !isDependentField) {
    rules.required =
      typeof parsedRules.mandatory === "string"
        ? parsedRules.mandatory
        : `Field is required`;
  }
  if (parsedRules.disable) {
    rules.disabled = true;
  }

  if (parsedRules.minLength !== undefined) {
    rules.minLength = {
      value: parsedRules.minLength,
      message: `This Field must be at least ${parsedRules.minLength} characters`,
    };
  }

  if (parsedRules.maxLength !== undefined) {
    rules.maxLength = {
      value: parsedRules.maxLength,
      message: `This Field must be no more than ${parsedRules.maxLength} characters`,
    };
  }

  const fieldType = field?.type?.toLowerCase();

  if (fieldType === "number" && parsedRules.min !== undefined) {
    rules.min = {
      value: parsedRules.min,
      message: `This Field must be at least ${parsedRules.min}`,
    };
  }

  if (fieldType === "number" && parsedRules.max !== undefined) {
    rules.max = {
      value: parsedRules.max,
      message: `This Field must be no more than ${parsedRules.max}`,
    };
  }

  if (parsedRules.pattern && parsedRules.pattern.value) {
    const safePattern = getSafePattern(parsedRules.pattern.value);
    if (safePattern) {
      rules.pattern = {
        value: safePattern,
        message: parsedRules.pattern.message || `This Field format is invalid`,
      };
    } else {
      console.warn(
        "Rejected potentially unsafe regex pattern:",
        parsedRules.pattern.value
      );
    }
  } else if (fieldType === "email") {
    rules.pattern = {
      value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
      message: `This Field must be a valid email address`,
    };
  }

  return rules;
};
