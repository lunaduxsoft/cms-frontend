import { configureStore } from "@reduxjs/toolkit";
import sidebarReducer from "./sidebar/sidebarSlice";
import authReducer from "./auth/authSlice";
import { rolesApiSlice } from "./workspace_settings/team/rolesApiSlice";
import incidentTypesReducer from "./workspace_settings/customisation/incidentTypesSlice";
import masterListReducer from "./workspace_settings/customisation/masterListSlice";
import navigationReducer from "./sidebar/navigationSlice";
import workflowsReducer from "./workspace_settings/automation/workflowSlice";
import filtersReducer from "./case-management/filters/filtersSlice";
import { usersApiSlice } from "./workspace_settings/team/usersApiSlice";
import { formRuleApiSlice } from "./workspace_settings/automation/formRulesApiSlice";
import { entityLevelApiSlice } from "./workspace_settings/automation/entity-hierarchy/entityLevelApiSlice";
import { entityMasterApiSlice } from "./workspace_settings/automation/entity-hierarchy/entityMasterApiSlice";
import { caseApiSlice } from "./case-management/caseManagementApiSlice";
import { reportApiSlice } from "./reports/reportApiSlice";
import { noticeApiSlice } from "./case-management/noticesApiSlice";
import { organizationApiSlice } from "./auth/organisationApiSlice";
import { workflowApiSlice } from "./workspace_settings/automation/workflow/workflowApiSlice";
import { dependencyApiSlice } from "./workspace_settings/form-fields/dependencyApiSlice";
import { filtersApiSlice } from "./case-management/filters/filtersSlice";
import { copydownApiSlice } from "./workspace_settings/form-fields/copydownApiSlice";
import { emailTemplatesApiSlice } from "./workspace_settings/email/emailTemplatesApiSlice";
import { investigationApiSlice } from "./workspace_settings/customisation/investigationApiSlice";
import { userEntityMappingApi } from "./workspace_settings/team/userEntityApiSlice";
import { noticeModuleApiSlice } from "./workspace_settings/modules/noticesModuleApiSlice";
import { caseWorkflowApiSlice } from "./workspace_settings/automation/case-workflow/caseWorkflowApiSlice";
import { departmentGroupsApiSlice } from "./workspace_settings/team/departmentGroupSlice";
import { productTypesApiSlice } from "./workspace_settings/customisation/productTypesSlice";
import { formsApiSlice } from "./forms/formsApiSlice";
import { notificationsApiSlice } from "./general/notificationsApiSlice";
import { analyticsApiSlice } from "./analytics/analyticsApiSlice";
import { updateCaseApiSlice } from "./case-management/updateCaseApiSlice";
import { taskListConfigApiSlice } from "./workspace_settings/modules/taskListModuleApiSlice";
import { approvalWorkflowApiSlice } from "./workspace_settings/automation/approval-workflow/approvalWorkflowApiSlice";
import { formTypeApiSlice } from "./workspace_settings/masterlist/formTypeApiSlice";
import { bulkUploadLogsApiSlice } from "./general/bulkUploadLogsApiSlice";
import { requestManagementApi } from "./request-management/requestManagementApiSlice";
import { requestWorkflowApiSlice } from "./workspace_settings/automation/request-workflow/requestWorkflowApiSlice";
import { requestFiltersApiSlice } from "./request-management/requestFilterApiSlice";
import requestFiltersReducer from "./request-management/requestFilterApiSlice";
import { trainingMaterialsApiSlice } from "./workspace_settings/training-materials/trainingMaterialsApiSlice";
import caseTabsReducer from "./case-management/caseTabsSlice";
import { templateGenerationApiSlice } from "./workspace_settings/templates/templateGeneration";
import { submissionValidationApiSlice } from "./workspace_settings/form-fields/submissionValidationApiSlice";

export const store = configureStore({
  reducer: {
    sidebar: sidebarReducer,
    auth: authReducer,
    incidentTypes: incidentTypesReducer,
    masterList: masterListReducer,
    navigation: navigationReducer,
    workflows: workflowsReducer,
    filters: filtersReducer,
    requestFilters: requestFiltersReducer,
    caseTabs: caseTabsReducer,
    [usersApiSlice.reducerPath]: usersApiSlice.reducer,
    [rolesApiSlice.reducerPath]: rolesApiSlice.reducer,
    [departmentGroupsApiSlice.reducerPath]: departmentGroupsApiSlice.reducer,
    [productTypesApiSlice.reducerPath]: productTypesApiSlice.reducer,
    [formRuleApiSlice.reducerPath]: formRuleApiSlice.reducer,
    [formsApiSlice.reducerPath]: formsApiSlice.reducer,
    [entityLevelApiSlice.reducerPath]: entityLevelApiSlice.reducer,
    [entityMasterApiSlice.reducerPath]: entityMasterApiSlice.reducer,
    [caseApiSlice.reducerPath]: caseApiSlice.reducer,
    [reportApiSlice.reducerPath]: reportApiSlice.reducer,
    [noticeApiSlice.reducerPath]: noticeApiSlice.reducer,
    [organizationApiSlice.reducerPath]: organizationApiSlice.reducer,
    [workflowApiSlice.reducerPath]: workflowApiSlice.reducer,
    [dependencyApiSlice.reducerPath]: dependencyApiSlice.reducer,
    [filtersApiSlice.reducerPath]: filtersApiSlice.reducer,
    [requestFiltersApiSlice.reducerPath]: requestFiltersApiSlice.reducer,
    [copydownApiSlice.reducerPath]: copydownApiSlice.reducer,
    [emailTemplatesApiSlice.reducerPath]: emailTemplatesApiSlice.reducer,
    [investigationApiSlice.reducerPath]: investigationApiSlice.reducer,
    [userEntityMappingApi.reducerPath]: userEntityMappingApi.reducer,
    [noticeModuleApiSlice.reducerPath]: noticeModuleApiSlice.reducer,
    [caseWorkflowApiSlice.reducerPath]: caseWorkflowApiSlice.reducer,
    [notificationsApiSlice.reducerPath]: notificationsApiSlice.reducer,
    [analyticsApiSlice.reducerPath]: analyticsApiSlice.reducer,
    [updateCaseApiSlice.reducerPath]: updateCaseApiSlice.reducer,
    [taskListConfigApiSlice.reducerPath]: taskListConfigApiSlice.reducer,
    [approvalWorkflowApiSlice.reducerPath]: approvalWorkflowApiSlice.reducer,
    [formTypeApiSlice.reducerPath]: formTypeApiSlice.reducer,
    [bulkUploadLogsApiSlice.reducerPath]: bulkUploadLogsApiSlice.reducer,
    [requestManagementApi.reducerPath]: requestManagementApi.reducer,
    [requestWorkflowApiSlice.reducerPath]: requestWorkflowApiSlice.reducer,
    [trainingMaterialsApiSlice.reducerPath]: trainingMaterialsApiSlice.reducer,
    [templateGenerationApiSlice.reducerPath]:
      templateGenerationApiSlice.reducer,
    [submissionValidationApiSlice.reducerPath]:
      submissionValidationApiSlice.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(
      usersApiSlice.middleware,
      rolesApiSlice.middleware,
      departmentGroupsApiSlice.middleware,
      productTypesApiSlice.middleware,
      formRuleApiSlice.middleware,
      entityLevelApiSlice.middleware,
      entityMasterApiSlice.middleware,
      caseApiSlice.middleware,
      reportApiSlice.middleware,
      noticeApiSlice.middleware,
      organizationApiSlice.middleware,
      workflowApiSlice.middleware,
      formsApiSlice.middleware,
      dependencyApiSlice.middleware,
      filtersApiSlice.middleware,
      copydownApiSlice.middleware,
      emailTemplatesApiSlice.middleware,
      investigationApiSlice.middleware,
      userEntityMappingApi.middleware,
      noticeModuleApiSlice.middleware,
      caseWorkflowApiSlice.middleware,
      notificationsApiSlice.middleware,
      analyticsApiSlice.middleware,
      updateCaseApiSlice.middleware,
      taskListConfigApiSlice.middleware,
      approvalWorkflowApiSlice.middleware,
      formTypeApiSlice.middleware,
      bulkUploadLogsApiSlice.middleware,
      requestManagementApi.middleware,
      requestWorkflowApiSlice.middleware,
      requestFiltersApiSlice.middleware,
      trainingMaterialsApiSlice.middleware,
      templateGenerationApiSlice.middleware,
      submissionValidationApiSlice.middleware
    ),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
