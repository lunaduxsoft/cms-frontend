export const ROLES_CONFIG = {
  MESSAGES: {
    ALERT: "Roles determine user access—create and manage them as needed.",
    PERMISSIONS_ALERT:
      "Assign relevant permissions to clearly define what this role can access or manage.",
    TOGGLE_CONFIRM_TITLE: "Confirm Status Change",
    TOGGLE_CONFIRM_DESCRIPTION:
      "Are you sure you want to change the status of this role?",
    FETCH_ERROR: "Failed to fetch role details.",
    PERMISSIONS_ERROR: "Failed to load permissions configuration.",
  },
  LABELS: {
    PAGE_TITLE: "Roles",
    NEW_BUTTON: "New Role",
    NEW_MODAL: "New Role",
    UPDATE_MODAL: "Update Role",
    VIEW_MODAL: "View Role",
  },
  TABS: {
    PERMISSIONS: {
      key: "fraud",
      label: "Permissions",
    },
  },
} as const;
