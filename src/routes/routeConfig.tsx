import React from "react";
import OrganisationProfile from "../pages/workspace_settings/general/OrganisationProfile";
import Users from "../pages/workspace_settings/team/user/Users";
import Roles from "../pages/workspace_settings/team/Roles";
import DepartmentGroups from "../pages/workspace_settings/team/DepartmentGroups";
import IncidentTypes from "../pages/workspace_settings/customization/IncidentTypes";
import ProductTypes from "../pages/workspace_settings/customization/ProductTypes";
import MasterList from "../pages/workspace_settings/customization/MasterList";
import Fields from "../pages/workspace_settings/customization/masterlist/Fields";
import FormType from "../pages/workspace_settings/customization/masterlist/FormType";
import FormDetails from "../pages/workspace_settings/customization/form-fields/FormDetails";
import EntityHierarchy from "@/pages/workspace_settings/automation/EntityHierarchy";
import Tags from "@/pages/workspace_settings/customization/masterlist/Tags";
import Status from "@/pages/workspace_settings/customization/masterlist/Status";
import Priority from "@/pages/workspace_settings/customization/masterlist/Priority";
import State from "@/pages/workspace_settings/customization/masterlist/State";
import InvestigationType from "@/pages/workspace_settings/customization/masterlist/InvestigationType";
import InvestigationStages from "@/pages/workspace_settings/customization/masterlist/InvestigationStage";
import FraudWorkflowList from "@/pages/workspace_settings/automation/FraudWorkflowList";
import FormRules from "@/pages/workspace_settings/automation/FormRules";
import CreateCase from "@/features/case-management/create-case/CreateCase";
import UpdateUser from "@/pages/workspace_settings/team/user/UpdateUser";
import CaseList from "@/pages/case-management/CaseListPage";
import ReportBuilder from "@/pages/data/ReportBuilder";
import ReportHistory from "@/pages/data/ReportHistory";
import EmailTemplates from "@/pages/workspace_settings/email/EmailTemplates";
import EmailLogs from "@/pages/workspace_settings/email/EmailLogs";
import UpdateWorkflow from "@/features/workflow/update/UpdateWorkflow";
import ViewCase from "@/pages/case-management/ViewCase";
import UserEntityMapping from "@/pages/workspace_settings/team/user/UserEntityMapping";
import Investigation from "@/pages/workspace_settings/modules/Investigation";
import NoticeConfiguration from "@/pages/workspace_settings/modules/NoticeConfiguration";
import Notices from "@/pages/modules/Notices";
import CaseWorkflow from "@/pages/workspace_settings/automation/CaseWorkflow";
import MyAccount from "@/features/my-account/MyAccount";
import RouteAccessChecker from "./components/RouteAccessChecker";
import Forms from "../pages/workspace_settings/customization/form-fields/Forms";
import CaseStatusMaster from "@/pages/workspace_settings/automation/CaseStatus";
import HolidayList from "@/pages/workspace_settings/customization/masterlist/HolidayList";
import IncidentCategorization from "@/pages/workspace_settings/customization/masterlist/IncidentCategorization";
import TaskListConfiguration from "@/pages/workspace_settings/modules/TaskListConfiguration";
import ApprovalWorkflows from "@/pages/workspace_settings/automation/ApprovalWorkflows";
import CreateApprovalWorkflow from "@/features/request-managment/approval-workflow/components/CreateApprovalWorkflow";
import RequestWorkflow from "@/pages/workspace_settings/automation/RequestWorkflow";
import TrainingMaterials from "@/pages/workspace_settings/training-materials/TrainingMaterials";
import TemplateGeneration from "@/pages/workspace_settings/templates/CaseTemplate";
import CaseTemplateForm from "@/pages/workspace_settings/templates/CaseTemplateForm";

export interface RouteType {
  path: string;
  element: React.ReactNode;
  children?: RouteType[];
}

export const appRoutes: RouteType[] = [
  {
    path: "/workspace-settings/organisation-profile",
    element: (
      <RouteAccessChecker>
        <OrganisationProfile />
      </RouteAccessChecker>
    ),
  },
  {
    path: "/workspace-settings/team/users",
    element: (
      <RouteAccessChecker>
        <Users />
      </RouteAccessChecker>
    ),
  },
  {
    path: "/workspace-settings/team/users/:id",
    element: (
      <RouteAccessChecker>
        <UpdateUser />
      </RouteAccessChecker>
    ),
  },
  {
    path: "/workspace-settings/team/users/entity-mapping/:id",
    element: (
      <RouteAccessChecker>
        <UserEntityMapping />
      </RouteAccessChecker>
    ),
  },
  {
    path: "/workspace-settings/teams/roles",
    element: (
      <RouteAccessChecker>
        <Roles />
      </RouteAccessChecker>
    ),
  },
  {
    path: "/workspace-settings/teams/roles/:action",
    element: (
      <RouteAccessChecker>
        <Roles />
      </RouteAccessChecker>
    ),
  },
  {
    path: "/workspace-settings/teams/roles/:action/:roleId",
    element: (
      <RouteAccessChecker>
        <Roles />
      </RouteAccessChecker>
    ),
  },
  {
    path: "/workspace-settings/team/department-groups",
    element: (
      <RouteAccessChecker>
        <DepartmentGroups />
      </RouteAccessChecker>
    ),
  },
  {
    path: "/workspace-settings/masters/incident-types",
    element: (
      <RouteAccessChecker>
        <IncidentTypes />
      </RouteAccessChecker>
    ),
  },
  {
    path: "/workspace-settings/masters/product-types",
    element: (
      <RouteAccessChecker>
        <ProductTypes />
      </RouteAccessChecker>
    ),
  },
  {
    path: "/workspace-settings/masters/forms",
    element: (
      <RouteAccessChecker>
        <Forms />
      </RouteAccessChecker>
    ),
  },
  {
    path: "/workspace-settings/masters/forms/details/:id",
    element: (
      <RouteAccessChecker>
        <FormDetails />
      </RouteAccessChecker>
    ),
  },
  {
    path: "/workspace-settings/master/masterlist",
    element: (
      <RouteAccessChecker>
        <MasterList />
      </RouteAccessChecker>
    ),
  },
  {
    path: "/workspace-settings/master/masterlist/fields",
    element: (
      <RouteAccessChecker>
        <Fields />
      </RouteAccessChecker>
    ),
  },
  {
    path: "/workspace-settings/master/masterlist/tags",
    element: (
      <RouteAccessChecker>
        <Tags />
      </RouteAccessChecker>
    ),
  },
  {
    path: "/workspace-settings/master/masterlist/status",
    element: (
      <RouteAccessChecker>
        <Status />
      </RouteAccessChecker>
    ),
  },
  {
    path: "/workspace-settings/master/masterlist/holiday-list",
    element: (
      <RouteAccessChecker>
        <HolidayList />
      </RouteAccessChecker>
    ),
  },
  {
    path: "/workspace-settings/master/masterlist/states",
    element: (
      <RouteAccessChecker>
        <State />
      </RouteAccessChecker>
    ),
  },
  {
    path: "/workspace-settings/master/masterlist/priority",
    element: (
      <RouteAccessChecker>
        <Priority />
      </RouteAccessChecker>
    ),
  },
  {
    path: "/workspace-settings/master/masterlist/investigation-types",
    element: (
      <RouteAccessChecker>
        <InvestigationType />
      </RouteAccessChecker>
    ),
  },
  {
    path: "/workspace-settings/master/masterlist/investigation-stages",
    element: (
      <RouteAccessChecker>
        <InvestigationStages />
      </RouteAccessChecker>
    ),
  },
  {
    path: "/workspace-settings/master/masterlist/form-type",
    element: (
      <RouteAccessChecker>
        <FormType />
      </RouteAccessChecker>
    ),
  },
  {
    path: "/workspace-settings/master/masterlist/incident-categorization",
    element: (
      <RouteAccessChecker>
        <IncidentCategorization />
      </RouteAccessChecker>
    ),
  },

  {
    path: "/workspace-settings/automation/form-rules",
    element: (
      <RouteAccessChecker>
        <FormRules />
      </RouteAccessChecker>
    ),
  },
  {
    path: "/workspace-settings/automation/entity-hierarchy",
    element: (
      <RouteAccessChecker>
        <EntityHierarchy />
      </RouteAccessChecker>
    ),
  },
  {
    path: "/workspace-settings/automation/fraud-workflow",
    element: (
      <RouteAccessChecker>
        <FraudWorkflowList />
      </RouteAccessChecker>
    ),
  },
  {
    path: "/workspace-settings/automation/case-workflow",
    element: (
      <RouteAccessChecker>
        <CaseWorkflow />
      </RouteAccessChecker>
    ),
  },
  {
    path: "/workspace-settings/automation/request-workflow",
    element: (
      <RouteAccessChecker>
        <RequestWorkflow />
      </RouteAccessChecker>
    ),
  },
  {
    path: "/workspace-settings/automation/approval-workflow",
    element: (
      <RouteAccessChecker>
        <ApprovalWorkflows />
      </RouteAccessChecker>
    ),
  },
  {
    path: "/workspace-settings/automation/case-stage",
    element: (
      <RouteAccessChecker>
        <CaseStatusMaster />
      </RouteAccessChecker>
    ),
  },
  {
    path: "/workspace-settings/automation/fraud-workflow/:id",
    element: (
      <RouteAccessChecker>
        <UpdateWorkflow />
      </RouteAccessChecker>
    ),
  },
  {
    path: "/workspace-settings/automation/approval-workflow/create",
    element: (
      <RouteAccessChecker>
        <CreateApprovalWorkflow />
      </RouteAccessChecker>
    ),
  },
  {
    path: "/workspace-settings/automation/approval-workflow/:workflowId",
    element: (
      <RouteAccessChecker>
        <CreateApprovalWorkflow />
      </RouteAccessChecker>
    ),
  },
  {
    path: "/cases",
    element: (
      <RouteAccessChecker>
        <CaseList />
      </RouteAccessChecker>
    ),
  },
  {
    path: "/case-management/view/:id",
    element: (
      <RouteAccessChecker>
        <ViewCase />
      </RouteAccessChecker>
    ),
  },
  {
    path: "/case-management/create-case",
    element: (
      <RouteAccessChecker>
        <CreateCase />
      </RouteAccessChecker>
    ),
  },

  {
    path: "/data/report-builder",
    element: (
      <RouteAccessChecker>
        <ReportBuilder />
      </RouteAccessChecker>
    ),
  },
  {
    path: "/data/report-history/:id",
    element: (
      <RouteAccessChecker>
        <ReportHistory />
      </RouteAccessChecker>
    ),
  },
  {
    path: "/workspace-settings/email/templates",
    element: (
      <RouteAccessChecker>
        <EmailTemplates />
      </RouteAccessChecker>
    ),
  },
  {
    path: "/workspace-settings/email/logs",
    element: (
      <RouteAccessChecker>
        <EmailLogs />
      </RouteAccessChecker>
    ),
  },
  {
    path: "/workspace-settings/modules/investigation",
    element: (
      <RouteAccessChecker>
        <Investigation />
      </RouteAccessChecker>
    ),
  },
  {
    path: "/workspace-settings/modules/notices",
    element: (
      <RouteAccessChecker>
        <NoticeConfiguration />
      </RouteAccessChecker>
    ),
  },
  {
    path: "/workspace-settings/modules/task-list",
    element: (
      <RouteAccessChecker>
        <TaskListConfiguration />
      </RouteAccessChecker>
    ),
  },
  {
    path: "/notices",
    element: (
      <RouteAccessChecker>
        <Notices />
      </RouteAccessChecker>
    ),
  },
  {
    path: "/settings/my-account",
    element: (
      <RouteAccessChecker>
        <MyAccount />
      </RouteAccessChecker>
    ),
  },
  {
    path: "/workspace-settings/email/training-materials",
    element: (
      <RouteAccessChecker>
        <TrainingMaterials />
      </RouteAccessChecker>
    ),
  },
  {
    path: "/workspace-settings/templates/case-templates",
    element: (
      <RouteAccessChecker>
        <TemplateGeneration />
      </RouteAccessChecker>
    ),
  },
  {
    path: "/workspace-settings/templates/case-templates",
    element: (
      <RouteAccessChecker>
        <TemplateGeneration />
      </RouteAccessChecker>
    ),
  },
  {
    path: "/workspace-settings/templates/case-templates/add",
    element: (
      <RouteAccessChecker>
        <CaseTemplateForm />
      </RouteAccessChecker>
    ),
  },
  {
    path: "/workspace-settings/templates/case-templates/edit/:id",
    element: (
      <RouteAccessChecker>
        <CaseTemplateForm />
      </RouteAccessChecker>
    ),
  },
];
