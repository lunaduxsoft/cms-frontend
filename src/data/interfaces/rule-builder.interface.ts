export interface RuleData {
  id: string;
  sequence_order: number;
  logical_operator: string;
  column_name?: string;
  column_id?: string;
  field_type?: string;
  operator: string;
  values: string[];
  selected_values_display?: { id: string; name: string }[];
}

export interface FieldOption {
  value: string;
  label: string;
  type: "select_multiple" | "text" | "number";
  isLevel?: boolean;
  id?: string;
}

export interface ValueOptionsMap {
  [fieldType: string]: { id: string; name: string }[];
}
