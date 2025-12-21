import { LogsUser } from "@/data/interfaces/shared.interface";

export interface CaseAuditLog {
  id: string;
  case_id: string;
  action_category: string;
  action_type: string;
  cta_type: string | null;
  group: string | null;
  performed_by_user: LogsUser;
  assigned_to_user: LogsUser;
  created_at: string;
}
