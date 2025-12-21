import { NotificationActionType, UserLevelCta } from "../enums/workflows.enums";
import { RuleData } from "./rule-builder.interface";

export interface Workflow {
  id: number | string;
  name: string;
  description: string;
  is_active: boolean;
  workflow_rules?: any;
  workflow_groups?: any[];
  allowUserTranisiton?: boolean;
  sequence_order?: number;
}

export interface WorkflowState {
  id?: string;
  name: string;
  description: string;
  allowUserTranisiton: boolean;
  trigger_event: "CASE_CREATED" | "CASE_UPDATED";
  workflow_rules?: {
    criteria_pattern: string;
    isUpdate: boolean;
    rules: WorkflowRule[];
  } | null;
  workflow_group_level: StepThreeGroupItem[];
  sequence_order?: number;
}

export interface ReorderPayloadItem {
  id: number | string;
  sequence_order: number;
}

export interface WorkflowRule {
  id?: string;
  sequence_order: number;
  logical_operator: string;
  column_id?: string;
  column_name?: string;
  operator: string;
  values: string[];
  selected_values_display?: { id: string; name: string }[];
  rule_type?: string;
}
export interface WorkflowGroupPayload {
  group_id: string;
  sequence_order: number;
}
export interface FinalPayload {
  name: string;
  description: string;
  allowUserTranisiton: boolean;
  sequence_order: number;
  workflow_rules: {
    trigger_event: string;
    criteria_pattern: string;
    isUpdate: boolean;
    rules: WorkflowRule[];
  };
  workflow_groups: WorkflowGroupPayload[];
  id?: string;
}

export interface UserLevelState {
  id: string;
  originalId?: string;
  isEnabled: boolean;
  selectionType: "email" | "role";
  selectedUserId: string | null;
  selectedRoleId: string | null;
  ctas: any[];
  originalCtas: string[] | null;
  isNewlyAdded?: boolean;
  update_case_config?: {
    id: string;
  } | null;
}
export type InitialLevelData = {
  id: string;
  sequence_order: number;
  user_id?: string;
  role_id?: string;
  set_cta?: UserLevelCta[];
};
export interface GroupItem {
  id: string;
  name: string;
}
export interface SetWorkFlowGroupUserProps {
  workflow_group_id: string;
  initialUserLevels?: InitialLevelData[];
  group: GroupItem;
}

export interface SetCtaModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  availableCtas: UserLevelCta[];
  selectedCtas: UserLevelCta[];
  onUpdate: (newCtas: UserLevelCta[]) => void;
}
export interface SetCtaModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  levelIndex: number | null;
  availableCtas: UserLevelCta[];
  initialSelectedCtas: UserLevelCta[];
  onUpdate: (newCtas: UserLevelCta[]) => void;
}
export interface ConfiguredUserLevel {
  id: string;
  sequence_order: number;
  isEnabled: boolean;
  assigned_actor: "USER" | "ROLE";
  role_assigned: { id: string; name?: string } | null;
  user_assigned: { id: string; email_id?: string; first_name?: string } | null;
  set_cta: UserLevelCta[] | null;
}

export interface FetchedTatRecord {
  id: string;
  workflow_group_id: string;
  workflow_user_level: {
    id: string;
    sequence_order: number;
  };
  tat_days: number;
  created_at: string;
  updated_at: string;
  created: {
    first_name: string;
    middle_name: string;
    last_name: string;
  };
  updated: any | null;
}

export interface TatConfigState {
  userLevelId: string;
  userLevelSequence: number;
  primaryAssigneeIdForLevel?: string | null;
  assigneeIdForNextLevel?: string | null;
  tatId?: string;
  tatDays?: string;
  reminderDays?: string;
  missedTatDays?: string;
  escalateToAssignedUser: boolean;
  escalateToLevel2User: boolean;
  escalateToOtherUsers: boolean;
  selectedOtherUserIds: string[];
}
export interface StepTwoData {
  triggerEvent: "CASE_CREATED" | "CASE_UPDATED";
  isUpdate: boolean;
  rules: RuleData[];
  criteriaPattern: string;
}

export interface StepThreeGroupItem {
  id: string;
  sequence_order: number | null;
  created_at: string | null;
  updated_at: string | null;
  created: {
    first_name: string | null;
    middle_name: string | null;
    last_name: string | null;
  } | null;
  updated: {
    first_name: string | null;
    middle_name: string | null;
    last_name: string | null;
  } | null;
  group: {
    id: string;
    name: string;
  };
}

export interface ValueOption {
  id: string;
  name: string;
}

export interface CtaConfig {
  key: string;
  label?: string | undefined | null;
  allow_user_selection: boolean;
  allow_group_selection: boolean;
  allow_multiple_group_selection: boolean;
}

interface BaseWorkflowAction {
  notification_action_type: NotificationActionType;
}
export interface EmailAction extends BaseWorkflowAction {
  notification_action_type: NotificationActionType.EMAIL;
  notify_assigned_user?: boolean;
  notify_department_head?: boolean;
  user_ids?: string[];
  custom_email?: string[];
  subject: string;
  body: string;
}

export interface NotificationAction extends BaseWorkflowAction {
  notification_action_type: NotificationActionType.NOTIFICATION;
  subject: string;
  body: string;
  notify_assigned_user?: boolean;
  notify_department_head?: boolean;
  user_ids?: string[];
}

export type WorkflowAction = EmailAction | NotificationAction;
