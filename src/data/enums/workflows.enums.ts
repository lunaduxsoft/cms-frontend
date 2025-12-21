export enum RulesOperator {
  EQUALS = "EQUALS",
  NOTEQUALS = "NOTEQUALS",
}

export enum RulesLogicalOperator {
  WHEN = "WHEN",
  OR = "OR",
  AND = "AND",
}

export enum WorkflowStepView {
  DETAILS = 0,
  USER_LEVELS = 1,
  TAT = 2,
  CONDITIONS = 3,
  DOCUMENTS = 4,
}

export enum UserLevelCta {
  SEND_BACK = "SEND_BACK",
  SEND_FOR_APPROVAL = "SEND_FOR_APPROVAL",
  APPROVE_AND_FORWARD = "APPROVE_AND_FORWARD",
  APPROVE_AND_PUSH_TO_NEXT_DEPARTMENT = "APPROVE_AND_PUSH_TO_NEXT_DEPARTMENT",
  ASSIGN_USER = "ASSIGN_USER",
  REASSIGN = "REASSIGN",
  ASSIGN_GROUP = "ASSIGN_GROUP",
}
export enum RulesColumns {
  BRANCH = "branch",
  CITY = "city",
  PRODUCT_TYPE = "product_type",
  FRAUD_NATURE = "fraud_nature",
}

export enum WorkflowUserRoles {
  DEPARTMENT_HEAD = "DEPARTMENT_HEAD",
  REPORTING_MANAGER = "REPORTING_MANAGER",
}

export enum NotificationActionType {
  EMAIL = "EMAIL",
  NOTIFICATION = "NOTIFICATION",
}
export enum TriggerFilterType {
  ALL_CASES = "ALL_CASES",
  FILTER_CRITERIA = "FILTER_CRITERIA",
}

export enum RuleType {
  STATIC = "STATIC",
  FORMFIELD = "FORMFIELD",
  ENTITY_MAPPING = "ENTITY_MAPPING",
}

export enum TRIGGEREVENT {
  "CASE CREATED" = "CASE_CREATED",
  "CASE UPDATED" = "CASE_UPDATED",
}
export enum TatType {
  SUB_STATUS_TAT = "SUB_STATUS_TAT",
  USER_TAT = "USER_TAT",
}

export enum WorkflowGroupConfig {
  ALLOW_MULTIPLE_USERS = "allow_multiple_users",
  ASSIGN_GROUP_BUCKET = "assign_group_bucket",
}
