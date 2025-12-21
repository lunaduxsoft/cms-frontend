export interface MyAccountUser {
  first_name?: string;
  last_name?: string;
  email_id: string;
  profile_pic_url: string;
  employee_id?: string;
  designation?: string;
  mobile_number?: string;
  created_at?: string;
  groups?: { id: string; name: string }[];
  roles?: { id: string; name: string }[];
  reporting_manager?: any;
}
