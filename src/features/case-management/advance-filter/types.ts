export interface DateFilter {
  type: string;
  operator: "EQUALS" | "NOTEQUALS" | "CONTAINS" | "NOT_CONTAINS" | "LESS_THAN" | "GREATER_THAN" | "BETWEEN" | "NOT_BETWEEN" | "GREATER_THAN_OR_EQUAL" | "LESS_THAN_OR_EQUAL";
  startDate?: Date;
  endDate?: Date;
}

export interface DropdownFilter {
  type: "EQUALS" | "NOTEQUALS" | "IS_ANY_OF" | "IS_NOT_ANY_OF";
  values: string[];
}

export interface TextInputFilter {
  type: "EQUALS" | "NOTEQUALS" | "CONTAINS" | "NOT_CONTAINS";
  value: string;
}

export interface ActiveFilters {
  createdAt?: DateFilter;
  updatedAt?: DateFilter;
  productType?: DropdownFilter;
  department?: DropdownFilter;
  fraudNature?: DropdownFilter;
  caseId?: TextInputFilter;
  [key: string]: any;
}

export interface EntityData {
  id: string;
  name: string;
  active: boolean;
}

export interface DropdownOption {
  id: string;
  name: string;
}