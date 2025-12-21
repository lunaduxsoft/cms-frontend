export const WORKFLOW_MESSAGES = {
  WORKFLOW_NAME_REQUIRED: "Please enter a workflow name.",
  WORKFLOW_DESC_REQUIRED: "Please enter a workflow description.",
  TAT_TYPE_REQUIRED: "Please select a valid TAT type.",

  RULE_REQUIRED: "Please add at least one rule before submitting.",
  RULE_INCOMPLETE: "Please complete all required fields for each rule.",

  TRIGGER_REQUIRED: "Please select a trigger type.",
  TAT_DIRECTION_REQUIRED: "Please select a valid direction for the trigger.",
  TAT_DAYS_REQUIRED: "Please enter a valid number of days for the trigger.",
  FORM_TYPE_REQUIRED: "Please select a form type.",
  FORM_NAME_REQUIRED: "Please select a form name.",
  FORM_FIELD_REQUIRED: "Please select a form date field.",

  ACTION_REQUIRED: "Please add at least one action (Email or Notification).",
  ACTION_SUBJECT_BODY_REQUIRED:
    "Please complete subject and body for all actions.",
  EMAIL_RECIPIENT_REQUIRED:
    "Please select at least one email recipient (Assigned User, Department Head, Custom Email, or Specific Users).",

  WHEN_OPERATOR_REQUIRED: "Please select an operator for the WHEN condition.",
  WHEN_VALUES_REQUIRED:
    "Please select at least one value for the WHEN condition.",

  SAVE_SUCCESS: "Rule saved successfully.",
  UPDATE_SUCCESS: "Rule updated successfully.",
  DELETE_SUCCESS: "Rule deleted successfully.",
  FETCH_ERROR: "Failed to fetch data. Please try again.",
  UNKNOWN_ERROR: "An unknown error occurred. Please try again.",
} as const;
