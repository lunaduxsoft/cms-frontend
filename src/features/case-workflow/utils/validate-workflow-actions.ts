import { WorkflowAction } from "@/data/interfaces/workflow.interface";
import { NotificationActionType } from "@/data/enums/workflows.enums";
import { toastApi } from "@/components/toast/ToastProvider";

/**
 * Validates workflow actions before submission.
 * Ensures each action has at least one recipient, subject, and body.
 * @param actions - The list of workflow actions to validate.
 * @returns {boolean} - true if all actions are valid, false otherwise.
 */
export const validateWorkflowActions = (actions: WorkflowAction[]): boolean => {
  for (const [index, action] of actions.entries()) {
    const hasRecipient =
      action.notify_assigned_user ||
      action.notify_department_head ||
      (Array.isArray(action.user_ids) && action.user_ids.length > 0) ||
      (action.notification_action_type === NotificationActionType.EMAIL &&
        Array.isArray((action as any).custom_email) &&
        (action as any).custom_email.length > 0);

    if (!hasRecipient) {
      toastApi.error(
        `Action ${
          index + 1
        }: Please select at least one recipient (Assigned User, Department Head, Select Users, or Custom Email).`
      );
      return false;
    }

    if (!action.subject?.trim()) {
      toastApi.error(`Action ${index + 1}: Subject is required.`);
      return false;
    }

    if (!action.body?.trim()) {
      toastApi.error(`Action ${index + 1}: Body is required.`);
      return false;
    }
  }

  return true;
};
