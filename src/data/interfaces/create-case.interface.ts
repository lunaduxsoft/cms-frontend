import { FieldMasterType } from "../enums/shared.enums";

export type ValidationRules = {
  required?: boolean;
  minLength?: number;
  maxLength?: number;
  [key: string]: any;
};

export type OriginalFieldOption = {
  id: string;
  name: string;
  [key: string]: any;
};

export type TransformedFieldOption = {
  value: string;
  label: string;
  [key: string]: any;
};

export type FormField = {
  id: string;
  label: string;
  name: string;
  placeholder: string;
  field: any | null;
  type?:
    | "text"
    | "number"
    | "date"
    | "email"
    | "tel"
    | "textarea"
    | "select"
    | "multiSelect"
    | "dualInput"
    | "password"
    | "checkbox"
    | FieldMasterType.ALPHA_NUMERIC
    | FieldMasterType.FILE_UPLOAD;

  required?: boolean;
  minLength?: number;
  maxLength?: number;
  min?: number;
  max?: number;
  options?: TransformedFieldOption[];
  gridCols: 4;
  sequence_order?: number;
  validation_rules?: string;
  rawValue?: string | number | null;
  [key: string]: any;
  form_field_dependency: any;
  attachments?: any[];
};

export type Section = {
  title: string;
  fields: FormField[];
};

export type EntityHierarchyPayload = {
  level_hierarchy_id: number;
  entity_id: string;
};

export type FormFieldPayload = {
  form_field_id: string;
  rawValue: string | null;
  filenames?: string[];
};
export interface FormPayload {
  id: string;
  sequence_order: string;
}
export type FormDataPayload = {
  form_id: string;
  form_type_id: string;
  sequence_order: number;
  formFields: FormFieldPayload[];
};
export type RemainingFormsPayload = {
  form_type_id: string;
  sequence_order: number;
  forms: FormPayload[];
};

export interface MainFormData {
  form_type_id: string;
  form_id: string;
  sequence_order: number;
  formFields: FormFieldPayload[];
}

export interface RemainingFormDetail {
  id: string;
  sequence_order: number;
}

export interface RemainingFormEntry {
  form_type_id: string;
  sequence_order: number;
  forms: RemainingFormDetail[];
}

export interface CaseSubmissionPayload {
  entity_hierarchy: EntityHierarchyPayload[];
  product_type_id: string | undefined;
  is_quick_add: boolean;
  form_data: MainFormData | null;
  remaining_forms: RemainingFormEntry[];
}
export interface PayloadField {
  form_field_id: string;
  rawValue: string | number | null;
  filenames?: string[];
}
