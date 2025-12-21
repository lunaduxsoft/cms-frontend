export interface DateFilter {
  type: string;
  operator:
    | "EQUALS"
    | "NOTEQUALS"
    | "CONTAINS"
    | "NOT_CONTAINS"
    | "LESS_THAN"
    | "GREATER_THAN"
    | "BETWEEN"
    | "NOT_BETWEEN"
    | "GREATER_THAN_OR_EQUAL"
    | "LESS_THAN_OR_EQUAL";
  startDate?: string;
  endDate?: string;
}

export interface DropdownFilter {
  type: "EQUALS" | "NOTEQUALS" | "IS_ANY_OF" | "IS_NOT_ANY_OF";
  values: string[];
}

export interface TextInputFilter {
  type: "EQUALS" | "NOTEQUALS" | "CONTAINS" | "NOT_CONTAINS";
  value: string;
}

export type ActiveFilters = Record<string, any>;

export interface DropdownOption {
  id: string;
  name: string;
}

export enum FilterView {
  Initial = 0,
  AddFilterList = 1,
  DateFilter = 2,
  DropdownFilter = 3,
}
