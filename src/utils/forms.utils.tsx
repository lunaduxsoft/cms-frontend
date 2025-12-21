import { toastApi } from "@/components/toast/ToastProvider";
import { deleteRequest } from "./api-functions";
import { handleError } from "./shared.utils";
import {
  BackendFieldType,
  FormattedValue,
  FormField,
} from "@/data/interfaces/form-submissions.interface";
import { FieldDF } from "@/data/interfaces/shared.interface";

export const handleFormDocumentDelete = async (id: string) => {
  try {
    const deleteUrl = `/form-utils/attachment/delete?formFieldAttachmentId=${id}`;
    const response = await deleteRequest(deleteUrl);
    if (response.success) {
      toastApi.success(
        response.data.message || "Document deleted successfully!"
      );
    } else {
      const errorMessage =
        response.error ||
        response.error?.message ||
        "Failed to delete document. Unexpected response.";
      toastApi.error(errorMessage);
    }
    return response;
  } catch (error) {
    handleError(error);
  }
};

/**
 * Converts a raw form value to the appropriate type based on the backend field type
 * @param rawValue - The raw value from the form
 * @param backendFieldType - The expected backend field type
 * @returns The formatted value according to the field type
 */

export const convertValueByFieldType = (
  rawValue: any,
  backendFieldType: BackendFieldType
): FormattedValue => {
  switch (backendFieldType) {
    case "NUMBER":
      if (rawValue !== null && rawValue !== "" && rawValue !== undefined) {
        const num = Number(rawValue);
        return isNaN(num) ? null : num;
      }
      return null;

    case "DATE":
      if (rawValue instanceof Date) {
        return rawValue.toISOString();
      } else if (typeof rawValue === "string" && rawValue) {
        const date = new Date(rawValue);
        return isNaN(date.getTime()) ? null : date.toISOString();
      }
      return null;

    case "DROPDOWN SINGLE":
      return rawValue !== null && rawValue !== "" && rawValue !== undefined
        ? String(rawValue)
        : null;

    case "DROPDOWN MULTI":
      if (Array.isArray(rawValue)) {
        return rawValue
          .map((item) => String(item))
          .filter((item) => item !== null && item !== undefined && item !== "");
      }
      return [];

    case "BOOLEAN":
      if (typeof rawValue === "boolean") {
        return rawValue;
      } else if (typeof rawValue === "string") {
        return rawValue.toLowerCase() === "true";
      }
      return false;

    case "TEXT":
    case "TEXT AREA":
    case "EMAIL":
    case "TEL":
    case "PASSWORD":
      return rawValue !== null && rawValue !== undefined
        ? String(rawValue)
        : "";

    default:
      return rawValue;
  }
};

/**
 * Formats form fields by converting raw values to appropriate types
 * @param formData - Object containing form field IDs and their raw values
 * @param fieldTypeMap - Map of field IDs to their backend field types
 * @returns Array of formatted form fields
 */
export const formatFormFields = (
  formData: Record<string, any>,
  fieldTypeMap: Record<string, BackendFieldType>
): FormField[] => {
  return Object.entries(formData)
    .filter(
      ([_, rawValue]) =>
        rawValue !== "" && rawValue !== null && rawValue !== undefined
    )
    .map(([form_field_id, rawValue]) => {
      const backendFieldType = fieldTypeMap[form_field_id];
      const formattedValue = backendFieldType
        ? convertValueByFieldType(rawValue, backendFieldType)
        : rawValue;

      return {
        form_field_id,
        rawValue: formattedValue,
      };
    });
};

export const renderUniqueError = (msg: string) => {
  if (!msg.includes(":")) {
    return <span className="text-muted-foreground">{msg}</span>;
  }

  const [prefix, cases] = msg.split(":");
  const caseList = cases.split(",").map((c) => c.trim());

  return (
    <span className="text-muted-foreground">
      {prefix}:{" "}
      {caseList.map((c, idx) => (
        <span key={idx} className="text-primary">
          {c}
          {idx < caseList.length - 1 ? ", " : ""}
        </span>
      ))}
    </span>
  );
};

export const applyCopyDownRules = (
  field: FieldDF,
  currentValues: Record<string, any>,
  getValues: any,
  setValue: any
) => {
  const rule = field.copy_down_rule;
  if (!rule) return;

  const toFieldName = `fields.${field.id}`;
  const targetValue = getValues(toFieldName);
  const fromFieldId = rule.copy_from_field_id;

  // Extract source value and fallback
  const sourceValue = currentValues[fromFieldId];
  const fallbackValue = rule.copy_down_value;

  const isEmpty = (v: any) =>
    v === null || v === undefined || v === "" || v === "null";

  const normalize = (v: any) => {
    if (isEmpty(v)) return null;
    const d = new Date(v);
    return !isNaN(d.getTime()) ? d.getTime() : v;
  };

  const setIfChanged = (newVal: any) => {
    if (normalize(newVal) !== normalize(targetValue)) {
      setValue(toFieldName, newVal, {
        shouldValidate: true,
        shouldDirty: true,
      });
    }
  };

  // ----------------------------------------
  // RULE 1: copy_as_is
  // ALWAYS use copy_down_value → ignore source
  // ----------------------------------------
  if (rule.rule === "copy_as_is") {
    if (!isEmpty(fallbackValue)) {
      setIfChanged(fallbackValue);
    }
    return;
  }

  // ----------------------------------------
  // RULE 2: value_to_be_selected (datepicker)
  // (just apply fallback if source empty)
  // ----------------------------------------
  if (rule.rule === "value_to_be_selected") {
    const valueToSet = !isEmpty(sourceValue) ? sourceValue : fallbackValue;

    if (!isEmpty(valueToSet)) {
      setIfChanged(valueToSet);
    }
    return;
  }

  // ----------------------------------------
  // RULE 3: set_value (date offset)
  // sourceValue + rule.value (days)
  // ----------------------------------------
  if (rule.rule === "set_value") {
    const days = parseInt(rule.value, 10);
    if (isNaN(days) || isEmpty(sourceValue)) return;

    const date = new Date(sourceValue);
    date.setDate(date.getDate() + days);

    const iso = date.toISOString().split("T")[0]; // YYYY-MM-DD
    setIfChanged(iso);
    return;
  }

  // ----------------------------------------
  // RULE 4: Comparison rules (greater_than, less_than, etc)
  // Only set fallback when source empty
  // ----------------------------------------
  if (
    ["greater_than", "less_than", "greater_equal", "less_equal"].includes(
      rule.rule
    )
  ) {
    const valueToSet = !isEmpty(sourceValue) ? sourceValue : fallbackValue;

    if (!isEmpty(valueToSet)) {
      setIfChanged(valueToSet);
    }
    return;
  }
};

export const evaluateTriggerCondition = (
  operator: string,
  fieldValue: any,
  triggerValue: any,
  fieldType: string
): boolean => {
  if (fieldValue === null || fieldValue === undefined || fieldValue === "")
    return false;

  switch (fieldType) {
    case "TEXT":
    case "TEXT AREA": {
      const fv = String(fieldValue).toLowerCase();
      const tv = String(triggerValue).toLowerCase();
      if (operator === "EQUALS") return fv === tv;
      if (operator === "NOT_EQUALS") return fv !== tv;
      if (operator === "CONTAINS") return fv.includes(tv);
      return false;
    }

    case "NUMBER": {
      const fv = Number(fieldValue);
      const tv = Number(triggerValue);
      if (operator === "EQUALS") return fv === tv;
      if (operator === "LESS_THAN") return fv < tv;
      if (operator === "GREATER_THAN") return fv > tv;
      return false;
    }

    case "DATE": {
      const fv = new Date(fieldValue).getTime();
      const tv = new Date(triggerValue).getTime();
      if (operator === "EQUALS") return fv === tv;
      if (operator === "BEFORE") return fv < tv;
      if (operator === "AFTER") return fv > tv;
      return false;
    }

    case "DROPDOWN SINGLE":
    case "RADIO": {
      if (operator === "EQUALS")
        return String(fieldValue) === String(triggerValue);
      if (operator === "NOT_EQUALS")
        return String(fieldValue) !== String(triggerValue);
      return false;
    }

    default:
      return false;
  }
};
