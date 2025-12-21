export interface FilterMetadata {
  entity_levels?: Array<{
    id: string;
    name: string;
    level_hierarchy: number;
    is_active: boolean;
    values: Array<{
      id: string;
      name: string;
      is_active: boolean;
      level_hierarchy_id: number;
    }>;
  }>;
  name?: string;
  label?: string;
  type?: string;
  api_key?: string;
  foreign_key?: boolean;
  reference?: string;
  selectKey?: string[];
  values?: Array<{
    id: string;
    name?: string;
    first_name?: string;
    middle_name?: string;
    last_name?: string;
    is_active: boolean;
  }>;
}

export interface Report {
  id: string;
  name: string;
  description: string;
  formType?: string;
  form?: string;
  created: {
    first_name: string;
    middle_name?: string;
    last_name: string;
  };
  created_at: string;
  filters?: any[];
  columns?: string[];
}
