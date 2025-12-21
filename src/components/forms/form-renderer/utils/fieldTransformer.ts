import { FieldDF } from "@/features/masters/forms/types/forms.types";
import { FieldMasterType } from "@/data/enums/forms.enums";

const normalizeType = (
  type: string | undefined
): FieldMasterType | "SECTION" => {
  if (!type) return "SECTION";

  const cleaned = type.toUpperCase().trim();

  switch (cleaned) {
    case "TEXT AREA":
      return FieldMasterType.TEXT_AREA;
    case "DROPDOWN SINGLE":
      return FieldMasterType.DROPDOWN_SINGLE;
    case "DROPDOWN MULTI":
      return FieldMasterType.DROPDOWN_MULTI;
    case "CHECKBOX SINGLE":
      return FieldMasterType.CHECKBOX_SINGLE;
    case "CHECKBOX MULTI":
      return FieldMasterType.CHECKBOX_MULTI;
    case "FILE UPLOAD":
      return FieldMasterType.FILE_UPLOAD;
    default:
      return cleaned as FieldMasterType;
  }
};

export const transformFieldsForRenderer = (
  fields: any[],
  formEntryType: string,
  gridCols?: number
): FieldDF[] => {
  const allowedGridCols: (1 | 2 | 3 | 4 | "full")[] = [1, 2, 3, 4, "full"];
  const computedGrid = gridCols ?? (formEntryType === "SINGLE" ? 2 : 4);
  const defaultGrid: 1 | 2 | 3 | 4 | "full" = allowedGridCols.includes(
    computedGrid as any
  )
    ? (computedGrid as any)
    : 4;

  return fields.map((f): FieldDF => {
    let parsedRules: any = {};
    if (typeof f.validation_rules === "string") {
      try {
        parsedRules = JSON.parse(f.validation_rules);
      } catch {
        parsedRules = {};
      }
    } else {
      parsedRules = f.validation_rules || {};
    }

    const required = Boolean(parsedRules.required || parsedRules.mandatory);
    const type = f.field ? normalizeType(f.field.type) : "SECTION";
    const resolvedGrid: 1 | 2 | 3 | 4 | "full" = f.field ? defaultGrid : 4;
    const shouldHaveOptions =
      type === FieldMasterType.DROPDOWN_SINGLE ||
      type === FieldMasterType.DROPDOWN_MULTI ||
      type === FieldMasterType.RADIO;

    const options = shouldHaveOptions
      ? (f.field?.options || []).map((opt: any) => ({
          label: opt.name || opt.label,
          value: opt.id || opt.value,
        }))
      : undefined;

    let defaultValue = f.submittedValue ?? f.default_value ?? "";

    if (type === FieldMasterType.CHECKBOX_SINGLE) {
      defaultValue =
        defaultValue === true ||
        defaultValue === "yes" ||
        defaultValue === "true";
    }
    return {
      id: f.id,
      field_id: f.id,
      name: f.name,
      label: f.name,
      placeholder: `Enter ${f.name}`,
      required,
      type,
      options,
      gridCols: resolvedGrid,
      defaultValue,
      validation_rules: f.validation_rules,
      tooltip: f.tooltip,
      form_field_dependency: f.form_field_dependency,
      form_field_copy_down_to: f.form_field_copy_down_to,
      attachments: f.attachments || [],
      submittedValue: f.submittedValue ?? null,
      entity_value: f.entity_value ?? null,
      is_quick_view: f.is_quick_view,
    };
  });
};
