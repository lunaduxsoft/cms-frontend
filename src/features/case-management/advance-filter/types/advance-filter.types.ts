export type Operator =
  | "EQUALS"
  | "NOTEQUALS"
  | "IS_ANY_OF"
  | "IS_NOT_ANY_OF"
  | "LESS_THAN"
  | "GREATER_THAN"
  | "BETWEEN"
  | "NOT_BETWEEN"
  | "GREATER_THAN_OR_EQUAL"
  | "LESS_THAN_OR_EQUAL";

export type DateFilterType =
  | "Before"
  | "After"
  | "Between"
  | "Not Between"
  | "On"
  | "Not On"
  | "Today"
  | "Tomorrow"
  | "Yesterday"
  | "Tomorrow Onwards"
  | "Till Yesterday"
  | "Last Month"
  | "This Month"
  | "Next Month"
  | "Last Week"
  | "This Week"
  | "Next Week";

export interface DateFilter {
  type: DateFilterType;
  operator?: Operator;
  startDate?: string;
  endDate?: string;
}

export interface DropdownFilter {
  type: Operator;
  values: string[];
}

export interface TextInputFilter {
  type: "EQUALS" | "NOTEQUALS" | "CONTAINS" | "NOT_CONTAINS";
  value: string;
}

export type FilterValue =
  | DateFilter
  | DropdownFilter
  | TextInputFilter
  | string[];

export type ActiveFilters = Record<string, FilterValue | null>;

export interface FilterGroup {
  id: string;
  filters: ActiveFilters;
}

export interface FilterMetadata {
  name: string;
  api_key?: string;
  type: string;
  reference?: string;
  values?: Array<{ id: string; name: string }>;
  entity_levels?: Array<{
    id: string;
    name: string;
    is_active: boolean;
    level_hierarchy: number | string;
    values?: Array<{
      id: string;
      name: string;
      first_name?: string;
      last_name?: string;
    }>;
  }>;
}
