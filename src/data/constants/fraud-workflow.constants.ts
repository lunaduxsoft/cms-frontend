import { WorkflowGroupConfig } from "../enums/workflows.enums";

export const CTA_TOOLTIPS: Record<string, string> = {
  ASSIGN_GROUP:
    "Assigns the task to a group bucket and keeps it in 'Unassigned' status.",
  ASSIGN_USER:
    "Assigns the task to a user within the same department involved in the workflow.",
  SEND_FOR_APPROVAL:
    "Routes the task to the mapped approver unless a different user is specified.",
  SEND_BACK:
    "Returns the task to the previous user unless a different user is specified.",
  APPROVE_AND_FORWARD:
    "Approves the task and sends it back to the previous user unless redirected.",
  APPROVE_AND_PUSH_TO_NEXT_DEPARTMENT:
    "Approves the task and pushes it to the next department. A group or user can be selected, otherwise it follows the configured workflow.",
};
export const CONFIG_LABELS: Record<WorkflowGroupConfig, string> = {
  [WorkflowGroupConfig.ALLOW_MULTIPLE_USERS]:
    "Allow multiple users to work on a case simultaneously.",
  [WorkflowGroupConfig.ASSIGN_GROUP_BUCKET]:
    "Assign the case to a group bucket.",
};
