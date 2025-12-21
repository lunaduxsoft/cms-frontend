export interface UserRole {
  id: string;
  name: string;
}

export interface User {
  id: string;
  email_id: string;
  first_name: string;
  middle_name: string;
  last_name: string;
  roles: UserRole[];
  designation: string;
  groups: any[];
  invite_status: string;
  invite_link: string;
  is_active: boolean;
}
export interface UpdateUserApiResponse {
  statusCode: number;
  message: string;
  timestamp: string;
}
