export interface DepartmentGroup {
  id: string;
  name: string;
  description: string;
  group_head_id: string;
  is_active: boolean;
}

export interface DepartmentGroupFormData {
  name: string;
  description: string;
  group_head_id: string;
}

export interface DepartmentGroupDetail {
  id: string;
  name: string;
  description: string;
  reference_id: string | null;
  group_head: UserWithId;
  is_active: boolean;
  users: User[];
  created: User;
  created_at: string;
  updated: User;
  updated_at: string;
  deleted_at: string | null;
}

interface User {
  first_name: string;
  middle_name: string;
  last_name: string;
}

interface UserWithId extends User {
  id: string;
}
