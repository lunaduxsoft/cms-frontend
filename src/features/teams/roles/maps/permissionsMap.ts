interface PermissionAction {
  type: string;
  key: string;
  name: string;
  description: string;
  constraints?: {
    constraint_type: string;
    values: string[];
  };
}

interface PermissionConfig {
  formKey: string;
  action: Omit<PermissionAction, "constraints">;
  valueKey?: string;
  constraint_type?: "FORM_TYPE" | "DEPARTMENT";
}

interface PermissionItemConfig {
  title: string;
  key: string;
  childKey: string;
  permissions: PermissionConfig[];
}

interface PermissionGroupConfig {
  title: string;
  key: string;
  parentKey: string;
  items: PermissionItemConfig[];
}

export const permissionsMap: PermissionGroupConfig[] = [
  {
    title: "Case Management",
    key: "caseManagement",
    parentKey: "CASE_MANAGEMENT",
    items: [
      {
        title: "Fraud Case Management",
        key: "fraudCaseManagement",
        childKey: "FRAUD_CASE_MANAGEMENT",
        permissions: [
          {
            formKey: "allowusertoseeselfcases",
            action: {
              type: "SELF_CASES",
              key: "case_management.fraud_case_management.self_cases",
              name: "View Self Cases",
              description: "Allow user to see self-created fraud cases",
            },
          },
          {
            formKey: "allowusertoseeallcases",
            action: {
              type: "ALL_CASES",
              key: "case_management.fraud_case_management.all_cases",
              name: "View All Cases",
              description: "Allow user to see all fraud cases",
            },
          },
          {
            formKey: "allowusertocreateacaseusingquickadd",
            action: {
              type: "QUICK_ADD_CASE",
              key: "case_management.fraud_case_management.quick_add_case",
              name: "Quick Add Case",
              description: "Allow user to create a case using quick add",
            },
          },
          {
            formKey: "usercanupdatecaseinternalstatusandcasestatus",
            action: {
              type: "UPDATE_CASE_STATUS",
              key: "case_management.fraud_case_management.update_case_status",
              name: "Update Case Stage",
              description: "User can update case incident status and Stage",
            },
          },
          {
            formKey: "allowViewByFormType",
            valueKey: "allowedFormTypes",
            constraint_type: "FORM_TYPE",
            action: {
              type: "VIEW_BY_FORM_TYPE",
              key: "case_management.fraud_case_management.view_by_form_type",
              name: "View Cases by Form Type",
              description:
                "Allow user to view cases based on selected form types",
            },
          },
          {
            formKey: "allowUserToInitialForm",
            action: {
              type: "INITIAL_FORM",
              key: "case_management.fraud_case_management.initial_form",
              name: "Initial Form",
              description: "Allow User to Initial Form",
            },
          },
          {
            formKey: "allowUserToSeeInvestigationModule",
            action: {
              type: "INVESTIGATION_MODULE",
              key: "case_management.fraud_case_management.investigation_module",
              name: "Investigation Module",
              description: "Allow User to See Investigation Module",
            },
          },
          {
            formKey: "allowusertoaccessnoticemodule",
            action: {
              type: "NOTICE_MODULE",
              key: "case_management.fraud_case_management.notice_module",
              name: "Notice Module",
              description: "Allow user to access notice module",
            },
          },
          {
            formKey: "allowUserToSeeViewDocumentsFromOwnDepartment",
            action: {
              type: "VIEW_OWN_DEPARTMENT_DOCS",
              key: "case_management.fraud_case_management.view_own_department_docs",
              name: "View Own Department Documents",
              description:
                "Allow User to see view documents from own department",
            },
          },
          {
            formKey: "allowViewFromDepartments",
            valueKey: "allowedFollowingDept",
            constraint_type: "DEPARTMENT",
            action: {
              type: "VIEW_OTHER_DEPARTMENT_DOCS",
              key: "case_management.fraud_case_management.view_other_department_docs",
              name: "View Other Department Documents",
              description:
                "Allow Users to view documents from other departments",
            },
          },
          {
            formKey: "allowUserstouploaddocumenttootherdepartment",
            action: {
              type: "UPLOAD_TO_OTHER_DEPARTMENT",
              key: "case_management.fraud_case_management.upload_to_other_department",
              name: "Upload to Other Department",
              description: "Allow Users to upload document to other department",
            },
          },
          {
            formKey: "allowusertocreateviewfrommappedentities",
            action: {
              type: "CREATE_VIEW_FROM_MAPPED_ENTITIES",
              key: "case_management.fraud_case_management.create_view_from_mapped_entities",
              name: "Create View from Mapped Entities",
              description: "Allow user to 'create view' from mapped entities",
            },
          },
        ],
      },
    ],
  },
];
