import { FieldMasterType } from "@/data/enums/forms.enums";

type FieldType =
  | FieldMasterType.TEXT
  | FieldMasterType.NUMBER
  | FieldMasterType.DATE
  | FieldMasterType.EMAIL
  | FieldMasterType.TEXT_AREA
  | FieldMasterType.DROPDOWN_SINGLE
  | FieldMasterType.DROPDOWN_MULTI
  | FieldMasterType.PASSWORD
  | FieldMasterType.CHECKBOX_SINGLE
  | FieldMasterType.CHECKBOX_MULTI
  | FieldMasterType.RADIO
  | FieldMasterType.ALPHA_NUMERIC
  | FieldMasterType.FILE_UPLOAD
  | "richtext"
  | "SECTION"
  | "SUBFORM"
  | "dualInput";

export interface FormItem {
  id: string;
  name: string;
  description: string;
  form_entry_type: string;
  form_types?: Array<{ id: string }>;
  is_active: boolean;
}

export interface FormData {
  name: string;
  description: string;
  form_type_ids: string | string[];
  form_entry_type: string;
}

export type SelectOption = {
  label: string;
  value: string;
  [key: string]: any;
};

export interface FieldDF {
  id: string;
  label?: string;
  name: string;
  placeholder: string;
  required?: boolean;
  type?: FieldType;
  options?: SelectOption[];
  gridCols?: 1 | 2 | 3 | 4 | "full";
  dualInputValue?: string;
  minLenght?: string;
  maxLength?: number;
  validate?: (value: string) => string | null;
  search?: boolean;
  validation_rules?: string | null;
  defaultValue?: boolean;
  field?: any;
  tooltip?: string;
  form_field_dependency?: any;
  default_value?: any;
  copy_down_rule?: any;
  form_field_copy_down_to?: any;
  disabled?: boolean;
  attachments?: any[];
  subFormId?: string;
  field_id?: string;
  entity_value?: string;
  submittedValue?: string;
  is_quick_view?: boolean;
}
