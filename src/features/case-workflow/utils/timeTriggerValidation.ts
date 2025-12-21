import { WorkflowAction } from "@/data/interfaces/workflow.interface";
import {
  NotificationActionType,
  TriggerType,
} from "../types/case-workflow.types";
import { RulesOperator, TatType } from "@/data/enums/workflows.enums";
import { toastApi } from "@/components/toast/ToastProvider";
import { WORKFLOW_MESSAGES } from "@/data/constants/case-workflow.constants";

export type ValidationErrorKey = keyof typeof WORKFLOW_MESSAGES;

export interface ValidationResult {
  ok: boolean;
  errors: ValidationErrorKey[];
}

const isPositiveInt = (n: unknown) =>
  typeof n === "number" && Number.isInteger(n) && n >= 0;

export function validateActions(
  actions: WorkflowAction[],
  showToast = false
): ValidationResult {
  const errors: ValidationErrorKey[] = [];
  if (!actions.length) {
    errors.push("ACTION_REQUIRED");
    if (showToast) toastApi.error(WORKFLOW_MESSAGES.ACTION_REQUIRED);
    return { ok: false, errors };
  }
  for (const a of actions) {
    if (!a.subject || !a.body) {
      errors.push("ACTION_SUBJECT_BODY_REQUIRED");
      if (showToast)
        toastApi.error(WORKFLOW_MESSAGES.ACTION_SUBJECT_BODY_REQUIRED);
      break;
    }
    if (a.notification_action_type === NotificationActionType.EMAIL) {
      const hasRecipients =
        Boolean(a.notify_assigned_user) ||
        Boolean(a.notify_department_head) ||
        (a.user_ids?.length ?? 0) > 0 ||
        (Array.isArray(a.custom_email) && a.custom_email.length > 0);
      if (!hasRecipients) {
        errors.push("EMAIL_RECIPIENT_REQUIRED");
        if (showToast)
          toastApi.error(WORKFLOW_MESSAGES.EMAIL_RECIPIENT_REQUIRED);
        break;
      }
    }
  }
  return { ok: errors.length === 0, errors };
}

export function validateWhenClause(
  operator: RulesOperator | "",
  values: string[],
  showToast = false
): ValidationResult {
  const errors: ValidationErrorKey[] = [];
  if (!operator) {
    errors.push("WHEN_OPERATOR_REQUIRED");
    if (showToast) toastApi.error(WORKFLOW_MESSAGES.WHEN_OPERATOR_REQUIRED);
  }
  if (!values || values.length === 0) {
    errors.push("WHEN_VALUES_REQUIRED");
    if (showToast) toastApi.error(WORKFLOW_MESSAGES.WHEN_VALUES_REQUIRED);
  }
  return { ok: errors.length === 0, errors };
}

export function validateTrigger(
  triggerType: TriggerType | "",
  tatOffsetDirection: string,
  tatOffsetDays: number | undefined,
  formTypeId: string,
  formNameId: string,
  formFieldId: string,
  showToast = false
): ValidationResult {
  const errors: ValidationErrorKey[] = [];
  if (!triggerType) {
    errors.push("TRIGGER_REQUIRED");
    if (showToast) toastApi.error(WORKFLOW_MESSAGES.TRIGGER_REQUIRED);
    return { ok: false, errors };
  }
  if (!tatOffsetDirection) {
    errors.push("TAT_DIRECTION_REQUIRED");
    if (showToast) toastApi.error(WORKFLOW_MESSAGES.TAT_DIRECTION_REQUIRED);
  }
  if (!isPositiveInt(tatOffsetDays)) {
    errors.push("TAT_DAYS_REQUIRED");
    if (showToast) toastApi.error(WORKFLOW_MESSAGES.TAT_DAYS_REQUIRED);
  }
  if (triggerType === "FORM_FIELD") {
    if (!formTypeId) {
      errors.push("FORM_TYPE_REQUIRED");
      if (showToast) toastApi.error(WORKFLOW_MESSAGES.FORM_TYPE_REQUIRED);
    }
    if (!formNameId) {
      errors.push("FORM_NAME_REQUIRED");
      if (showToast) toastApi.error(WORKFLOW_MESSAGES.FORM_NAME_REQUIRED);
    }
    if (!formFieldId) {
      errors.push("FORM_FIELD_REQUIRED");
      if (showToast) toastApi.error(WORKFLOW_MESSAGES.FORM_FIELD_REQUIRED);
    }
  }
  return { ok: errors.length === 0, errors };
}

export function validateBasics(
  name: string,
  tatType: TatType | "",
  showToast = false
): ValidationResult {
  const errors: ValidationErrorKey[] = [];
  if (!name?.trim()) {
    errors.push("WORKFLOW_NAME_REQUIRED");
    if (showToast) toastApi.error(WORKFLOW_MESSAGES.WORKFLOW_NAME_REQUIRED);
  }
  if (!tatType) {
    errors.push("TAT_TYPE_REQUIRED");
    if (showToast) toastApi.error(WORKFLOW_MESSAGES.TAT_TYPE_REQUIRED);
  }
  return { ok: errors.length === 0, errors };
}
