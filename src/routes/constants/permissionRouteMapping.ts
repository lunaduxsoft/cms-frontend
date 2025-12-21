export const routePermissions: Record<string, any> = {
  // General Routes
  "/": [],
  "/dashboard": [],
  "/notices": "modules.notice.read",
  "/notifications": [],
  "/settings/my-account": [],

  // Case Management
  "/cases": {
    AwaitingAction: "case_management.fraud_case_management.self_cases",
    MyActive: "case_management.fraud_case_management.self_cases",
    MyClosed: "case_management.fraud_case_management.self_cases",
    AllActive: "case_management.fraud_case_management.all_cases",
    AllClosed: "case_management.fraud_case_management.all_cases",
    UnAssignedCases: [
      "case_management.fraud_case_management.manage_other_group_unassigned_cases",
      "case_management.fraud_case_management.manage_own_group_unassigned_cases",
    ],
  },
  "/case-management/create-case":
    "case_management.fraud_case_management.create_quick_add",
  "/case-management/view/:id": [
    "case_management.fraud_case_management.self_cases",
    "case_management.fraud_case_management.all_cases",
  ],
  "/case-management/view-new/:id": [
    "case_management.fraud_case_management.self_cases",
    "case_management.fraud_case_management.all_cases",
  ],
  "/tat-extension-requests":
    "case_management.fraud_case_management.approve_tat_extension_request",

  // Workspace Settings
  "/workspace-settings/organisation-profile": [],

  // Workspace Settings - Teams
  "/workspace-settings/team/users": "teams.users.read",
  "/workspace-settings/team/users/:id": "teams.users.read",
  "/workspace-settings/team/users/entity-mapping/:id": "teams.users.read",
  "/workspace-settings/teams/roles": "teams.roles.read",
  "/workspace-settings/teams/roles/:action": "teams.roles.read",
  "/workspace-settings/teams/roles/:action/:roleId": "teams.roles.read",
  "/workspace-settings/team/department-groups": "teams.groups.read",

  // Workspace Settings - Automation
  "/workspace-settings/automation/form-rules": "automation.form_rules.read",
  "/workspace-settings/automation/entity-hierarchy":
    "automation.entity_hierarchy.read",
  "/workspace-settings/automation/fraud-workflow":
    "automation.fraud_workflow.read",
  "/workspace-settings/automation/fraud-workflow/:id":
    "automation.fraud_workflow.read",
  "/workspace-settings/automation/case-workflow":
    "automation.case_workflow.read",

  // Workspace Settings - Modules

  "/workspace-settings/modules/investigation":
    "modules.investigation.configuration",
  "/workspace-settings/modules/notices": "modules.notice.configuration",
  "/workspace-settings/modules/task-list": "modules.tasklist.write",

  // Workspace Settings - Emails

  "/workspace-settings/email/templates": "email.templates.read",
  "/workspace-settings/email/logs": "email.logs.read",

  // Workspace Settings - Masters
  "/workspace-settings/masters/product-types": "masters.product_type.read",
  "/workspace-settings/masters/forms": "masters.forms_and_fields.read",
  "/workspace-settings/master/masterlist": "masters.master_list.read",
  "/data/report-builder": "data.report_builder.write",
  "/request-management/submissions":
    "request_management.request_management.view_submissions",
  "/request-management/all-requests":
    "request_management.request_management.view_all_requests",
  "/request-management/approvals": [
    "request_management.request_management.view_all_approvals",
    "request_management.request_management.view_own_approvals",
  ],
};

export const actionPermissions = {
  //Dashboard

  VIEW_MY_DASHBOARD:
    "case_management.fraud_case_management.manage_my_dashboard",
  VIEW_ENTITY_DASHBOARD:
    "case_management.fraud_case_management.manage_entity_dashboard",
  VIEW_ORG_DASHBOARD:
    "case_management.fraud_case_management.manage_org_dashboard",

  CREATE_REQUEST: "request_management.request_management.submit_requests",
  VIEW_SUBMISSIONS: "request_management.request_management.view_submissions",
  VIEW_ALL_REQUESTS: "request_management.request_management.view_all_requests",
  VIEW_ALL_APPROVALS:
    "request_management.request_management.view_all_approvals",
  VIEW_MY_APPROVALS: "request_management.request_management.view_own_approvals",
  // Case Management
  CREATE_QUICK_ADD: "case_management.fraud_case_management.create_quick_add",
  APPROVAL_ALL_TAT_EXTENSION_REQUESTS:
    "case_management.fraud_case_management.approve_tat_extension_request",
  REJECT_ALL_TAT_EXTENSION_REQUESTS:
    "case_management.fraud_case_management.reject_tat_extension_request",
  ALLOW_PAST_ACTION_DATE:
    "case_management.fraud_case_management.allow_past_action_date",
  UPDATE_INCIDENT_STATUS:
    "case_management.fraud_case_management.update_incident_status",
  UPDATE_CASE_STAGE_STATUS:
    "case_management.fraud_case_management.update_stage_and_status",
  UPDATE_INCIDENT_CATEGORIZATION:
    "case_management.fraud_case_management.update_incident_categorization",
  UPDATE_UNASSIGNED_CASES:
    "case_management.fraud_case_management.allow_unassigned_edit",

  // Teams
  MANAGE_USERS: "teams.users.write",
  VIEW_USERS: "teams.users.read",
  DELETE_USERS: "teams.users.delete",
  MANAGE_ROLES: "teams.roles.write",
  DELETE_ROLES: "teams.roles.delete",
  MANAGE_GROUPS: "teams.groups.write",
  DELETE_GROUPS: "teams.groups.delete",

  // Automation
  MANAGE_FORM_RULES: "automation.form_rules.write",
  DELETE_FORM_RULES: "automation.form_rules.delete",
  MANAGE_ENTITY_HIERARCHY: "automation.entity_hierarchy.write",
  DELETE_ENTITY_HIERARCHY: "automation.entity_hierarchy.delete",
  MANAGE_FRAUD_WORKFLOW: "automation.fraud_workflow.write",
  DELETE_FRAUD_WORKFLOW: "automation.fraud_workflow.delete",
  MANAGE_CASE_WORKFLOW: "automation.case_workflow.write",
  DELETE_CASE_WORKFLOW: "automation.case_workflow.delete",
  MANAGE_APPROVAL_WORKFLOW: "automation.fraud_workflow.write",

  // Modules
  MANAGE_NOTICES: "modules.notice.write",
  VIEW_NOTICES: "modules.notice.read",
  DELETE_NOTICES: "modules.notice.delete",
  MANAGE_NOTICES_CONFIG: "modules.notice.configuration",
  MANAGE_INVESTIGATIONS: "modules.investigation.write",
  VIEW_INVESTIGATIONS: "modules.investigation.read",
  DELETE_INVESTIGATIONS: "modules.investigation.delete",
  MANAGE_INVESTIGATIONS_CONFIG: "modules.investigation.configuration",
  MANAGE_TASK_LIST: "modules.tasklist.write",
  VIEW_TASK_LIST: "modules.tasklist.read",

  // Masters
  MANAGE_FORMS_AND_FIELDS: "masters.forms_and_fields.write",
  DELETE_FORMS_AND_FIELDS: "masters.forms_and_fields.delete",
  MANAGE_PRODUCT_TYPES: "masters.product_type.write",
  DELETE_PRODUCT_TYPES: "masters.product_type.delete",
  MANAGE_MASTER_LIST: "masters.master_list.write",
  DELETE_MASTER_LIST: "masters.master_list.delete",

  // Email
  MANAGE_EMAIL_TEMPLATES: "email.templates.write",
  DELETE_EMAIL_TEMPLATES: "email.templates.delete",
  VIEW_EMAIL_LOGS: "email.logs.read",

  // Data
  CREATE_REPORTS: "data.report_builder.write",

  // Help and Support
  MANAGE_TRAINING_MODULE: "help_and_support.training_materials.write",
};
