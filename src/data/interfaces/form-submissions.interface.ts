export type FormattedValue = string | number | boolean | string[] | null;

export interface FormField {
  form_field_id: string;
  rawValue: FormattedValue;
}
export type BackendFieldType =
  | "NUMBER"
  | "DATE"
  | "DROPDOWN SINGLE"
  | "DROPDOWN MULTI"
  | "BOOLEAN"
  | "TEXT"
  | "TEXT AREA"
  | "EMAIL"
  | "TEL"
  | "PASSWORD";
