import { JSX, ReactNode } from "react";
import { FieldMasterType } from "../enums/shared.enums";

export interface PaginationInfo {
  limit: number;
  currentPage: number;
  totalRecords: number;
  totalPages: number;
}

export type SelectOption = {
  label: string;
  value: string;
  [key: string]: any;
};

type FieldType =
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
  | "radioGroup"
  | "checkbox"
  | "checkboxGroup"
  | "file"
  | "radio"
  | "richtext"
  | "section"
  | "subForm"
  | FieldMasterType.ALPHA_NUMERIC
  | FieldMasterType.FILE_UPLOAD;

export interface Field {
  id?: string;
  label?: string;
  name: string;
  placeholder: string;
  required?: boolean;
  type?: FieldType;
  options?: SelectOption[];
  gridCols?: 1 | 2 | 3 | 4 | "full";
  disabled?: boolean;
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
  placeholders?: Array<{
    key: string;
    label: string;
    description: string;
    example: string;
  }>;
  onPlaceholderInsert?: (placeholder: string) => void;
  afterLabel?: ReactNode;
  attachments?: any[];
}

export interface RoleTableColumn {
  name: string;
  description: string;
  accessorKey?: string;
  header?: string;
}
export interface Step {
  label: string;
  content: ReactNode;
}

export interface ClientsList {
  id: string;
  name: string;
  client_code: string;
  domain_name: string;
  infrastructure: string;
  status: string;
}

export type MasterKey =
  | "Tags"
  | "Status"
  | "Priority"
  | "Impact"
  | "Region"
  | "Zone"
  | "Territory"
  | "State"
  | "City"
  | "Branch"
  | "Timezones"
  | "CaseStatus"
  | "InvestigationStatus"
  | "InvestigationType"
  | "InvestigationStage"
  | "NoticeType"
  | "NoticeChannel"
  | "FraudType"
  | string;

export type MasterListData = {
  icon: any;
  name: string;
  color: string;
  desc: string;
  fields?: Field[];
};

export interface MasterDataItem {
  id: string;
  name: string;
}

export interface TabInfo {
  icon: JSX.Element;
  label: string;
}
export interface FormName {
  id: string;
  name: string;
  formTypeId: string;
}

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
  form_field_submission_restriction?: any;
}

export interface FormDetailsRightTabItem {
  key: string;
  label: string;
  icon: ReactNode;
}

export type statusFilter = "all" | "active" | "inactive";

export interface ChartDataItem {
  label: string;
  value: number;
}

export interface ChartDataset {
  label: string;
  data: number[];
  stack_data: Record<string, number>;
}

export interface StackedChartData {
  labels: string[];
  datasets: ChartDataset[];
}

export interface TableChartData {
  column_name: string;
  measure_type: string;
  rows: Array<{
    label: string;
    value: string;
  }>;
  total: string;
}

export interface LogsUser {
  id?: string;
  first_name: string;
  middle_name: string;
  last_name: string;
  email_id?: string;
}
