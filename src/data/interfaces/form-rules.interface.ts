export interface IFormRules {
  id: string;
  name: string;
  description: string;
  is_active: boolean;
  rules?: any[];
  sequence_order: number;
}

export interface AvailableForm {
  id: string;
  name: string;
}

export interface AvailableFormType {
  id: string;
  name: string;
  forms: AvailableForm[];
}

export interface SelectedForm {
  form_id: string;
  name: string;
  sequence_order: number;
}

export interface ConfiguredFormType {
  id: string;
  name: string;
  sequence_order: number;
  selected_forms: SelectedForm[];
  all_available_forms_for_type: AvailableForm[];
}

export interface FormMapping {
  form_id: string;
  sequence_order: number;
}

export interface FormTypeMappingPayload {
  form_type_id: string;
  sequence_order: number;
  form_mapping: FormMapping[];
}
export interface FormTypeMapping {
  form_type_id: string;
  sequence_order: number;
  form_mapping: FormMapping[];
}
