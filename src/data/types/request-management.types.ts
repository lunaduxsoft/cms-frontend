export interface RequestAuditLog {
  id: string;
  request_id: string;
  action_category: string;
  action_type: string;
  cta_type: string | null;
  status: string | null;
  remark: string | null;
  performed_by_user: {
    first_name: string;
    middle_name?: string | null;
    last_name: string;
  };
  created_at?: string;
}
