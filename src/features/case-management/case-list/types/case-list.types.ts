export interface User {
  first_name: string;
  middle_name: string;
  last_name: string;
}

interface CaseAssignment {
  id: string;
  assigned_user: User | null;
  assigned_group: {
    name: string;
  };
}

interface EntityHierarchyMapping {
  level_hierarchy: {
    name: string;
  };
  entity: {
    name: string;
  };
}

export interface CaseData {
  id: string;
  case_id: string;
  product_type: {
    id: string;
    name: string;
  };
  fraud_nature: {
    id: string;
    name: string;
  } | null;
  is_active: boolean;
  case_status: {
    id: string;
    name: string;
  } | null;
  case_assignment: CaseAssignment[];
  created: User;
  created_at: string;
  updated_at: string;
  entity_hierarchy_mapping: EntityHierarchyMapping[];
}
