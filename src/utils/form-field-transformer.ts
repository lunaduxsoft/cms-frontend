import { FieldDF, Field } from "@/data/interfaces/shared.interface";
import { FieldMasterType } from "@/data/enums/shared.enums";

export function transformFormFields(filteredFields: FieldDF[]): FieldDF[] {
  return filteredFields.map((f) => {
    let required = false;
    let parsedValidationRules: any = f.validation_rules;

    if (typeof f.validation_rules === "string") {
      try {
        parsedValidationRules = JSON.parse(f.validation_rules);
      } catch (error) {
        console.error(
          `Error parsing validation_rules for field ${f.id}:`,
          error
        );
        parsedValidationRules = {};
      }
    }

    if (Array.isArray(parsedValidationRules)) {
      required = parsedValidationRules.some(
        (rule: any) =>
          (rule.rule === "required" && rule.value === true) ||
          rule === "required"
      );
    } else if (parsedValidationRules?.required === true) {
      required = true;
    }

    let type: Field["type"] = "text";

    if (f.field?.type) {
      switch (f.field.type.toUpperCase()) {
        case FieldMasterType.TEXT:
          type = "text";
          break;
        case FieldMasterType.TEXT_AREA:
          type = "textarea";
          break;
        case FieldMasterType.DATE:
          type = "date";
          break;
        case FieldMasterType.DROPDOWN_SINGLE:
          type = "select";
          break;
        case FieldMasterType.DROPDOWN_MULTI:
          type = "multiSelect";
          break;
        case FieldMasterType.RADIO:
          type = "radioGroup";
          break;
        case FieldMasterType.CHECKBOX_SINGLE:
          type = "checkbox";
          break;
        case FieldMasterType.CHECKBOX_MULTI:
          type = "checkboxGroup";
          break;
        case FieldMasterType.NUMBER:
          type = "number";
          break;
        case FieldMasterType.EMAIL:
          type = "email";
          break;
        case FieldMasterType.PASSWORD:
          type = "password";
          break;
        case FieldMasterType.FILE_UPLOAD:
          type = FieldMasterType.FILE_UPLOAD;
          break;
        default:
          type = "text";
      }
    }

    let options: any[] | undefined = undefined;

    if (
      f.field?.options &&
      (type === "select" || type === "multiSelect" || type === "radioGroup")
    ) {
      options = f.field.options.map((opt: any) => ({
        id: opt.id,
        name: opt.name,
        label: opt.name,
        value: opt.id,
      }));
    }

    let defaultValueForField: any =
      f.submittedValue !== null && f.submittedValue !== undefined
        ? f.submittedValue
        : "";

    if (f.field?.type.toUpperCase() === FieldMasterType.CHECKBOX_SINGLE) {
      defaultValueForField = f.submittedValue?.toLowerCase() === "yes";
    }

    return {
      id: f.id,
      label: f.name || "",
      name: f.name,
      placeholder: `Enter ${f.name}`,
      required,
      type,
      options,
      gridCols: 4,
      defaultValue: defaultValueForField,
      validation_rules: f.validation_rules,
      tooltip: f.tooltip,
      form_field_dependency: f.form_field_dependency,
      form_field_copy_down_to: f.form_field_copy_down_to,
      attachments: f.attachments || [],
      field_id: f?.id,
      is_quick_view: f?.is_quick_view,
      submittedValue: f?.submittedValue,
    };
  });
}
