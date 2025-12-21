import { MenuGroup } from "@/layout/types/menu.types";
import {
  Bell,
  BookCheck,
  Boxes,
  BriefcaseConveyorBelt,
  Building2,
  ChartLine,
  ChartNetwork,
  CircleUserRound,
  Clock,
  Codesandbox,
  FileCheck,
  FilePenLine,
  FileSearch,
  FolderClock,
  FolderDown,
  LandPlot,
  LayoutList,
  LayoutTemplate,
  ListTodo,
  Megaphone,
  MessageSquareDot,
  Route,
  StretchHorizontal,
  UserRoundCheck,
  UserRoundCog,
  UserRoundPen,
  UserRoundSearch,
  Users2,
  Workflow,
} from "lucide-react";
import { BsFiletypePpt } from "react-icons/bs";
import { PiFlowArrow, PiListChecksFill } from "react-icons/pi";
import { RiFileList2Line } from "react-icons/ri";
import { ImInsertTemplate } from "react-icons/im";

export const menuGroup0: MenuGroup[] = [
  {
    title: "General",
    items: [
      {
        name: "Analytics",
        icon: ChartLine,
        href: "/dashboard",
      },
      {
        name: "Notifications",
        icon: Bell,
        href: "/notifications",
        count: null,
      },
    ],
    collapsibleGroup: true,
  },
  {
    title: "Case Management",
    items: [
      {
        name: "Awaiting my action",
        icon: Clock,
        href: "/cases?type=AwaitingAction",
        count: null,
      },
      {
        name: "My active cases",
        icon: UserRoundPen,
        href: "/cases?type=MyActive",
        count: null,
      },
      {
        name: "My closed cases",
        icon: UserRoundCheck,
        href: "/cases?type=MyClosed",
        count: null,
      },
      {
        name: "All active cases",
        icon: FilePenLine,
        href: "/cases?type=AllActive",
        count: null,
      },
      {
        name: "All closed cases",
        icon: FileCheck,
        href: "/cases?type=AllClosed",
        count: null,
      },
      {
        name: "Unassigned Cases",
        icon: UserRoundSearch,
        href: "/cases?type=UnAssignedCases",
        count: null,
      },
    ],
    collapsibleGroup: true,
  },
  {
    title: "Request Management",
    items: [
      {
        name: "Submissions",
        icon: PiListChecksFill,
        href: "/request-management/submissions",
        count: null,
        originKey: "Submissions",
      },
      {
        name: "Approvals",
        icon: RiFileList2Line,
        href: "/request-management/approvals",
        count: null,
        originKey: "Approvals",
      },
      {
        name: "All Requests",
        icon: RiFileList2Line,
        href: "/request-management/all-requests",
        count: null,
        originKey: "AllRequests",
      },
    ],
    collapsibleGroup: true,
  },
  {
    title: "Modules",
    items: [
      {
        name: "Notices",
        icon: MessageSquareDot,
        href: "/notices",
        count: null,
      },
      {
        name: "Tat Extension Requests",
        icon: Megaphone,
        href: "/tat-extension-requests",
        count: null,
      },
    ],
    collapsibleGroup: true,
  },
  {
    title: "Data",
    items: [
      {
        name: "Report Builder",
        icon: FolderDown,
        href: "/data/report-builder",
      },
    ],
    collapsibleGroup: true,
  },
];

export const menuGroup1: MenuGroup[] = [
  {
    title: "General",
    items: [
      {
        name: "Organisation Profile",
        icon: Building2,
        href: "/workspace-settings/organisation-profile",
      },
    ],
    collapsibleGroup: true,
  },
  {
    title: "Team",
    items: [
      {
        name: "Users",
        icon: Users2,
        href: "/workspace-settings/team/users",
      },
      {
        name: "Roles",
        icon: UserRoundCog,
        href: "/workspace-settings/teams/roles",
      },
      {
        name: "Department Groups",
        icon: Boxes,
        href: "/workspace-settings/team/department-groups",
      },
    ],
    collapsibleGroup: true,
  },
  {
    title: "Masters",
    items: [
      {
        name: "Product Types",
        icon: BriefcaseConveyorBelt,
        href: "/workspace-settings/masters/product-types",
      },
      {
        name: "Forms & Fields",
        icon: LayoutList,
        href: "/workspace-settings/masters/forms",
      },
      {
        name: "Masterlist",
        icon: Codesandbox,
        href: "/workspace-settings/master/masterlist",
      },
    ],
    collapsibleGroup: true,
  },

  {
    title: "Automation",
    items: [
      {
        name: "Form Rules",
        icon: BookCheck,
        href: "/workspace-settings/automation/form-rules",
      },
      {
        name: "Entity Hierarchy",
        icon: StretchHorizontal,
        href: "/workspace-settings/automation/entity-hierarchy",
      },
      {
        name: "Fraud Workflow",
        icon: Workflow,
        href: "/workspace-settings/automation/fraud-workflow",
      },
      {
        name: "Case Workflow",
        icon: Route,
        href: "/workspace-settings/automation/case-workflow",
      },
      {
        name: "Approval Workflow",
        icon: ChartNetwork,
        href: "/workspace-settings/automation/approval-workflow",
      },
      {
        name: "Request Workflow",
        icon: PiFlowArrow,
        href: "/workspace-settings/automation/request-workflow",
      },
      {
        name: "Case Stage",
        icon: LandPlot,
        href: "/workspace-settings/automation/case-stage",
      },
    ],
    collapsibleGroup: true,
  },
  {
    title: "Modules",
    items: [
      {
        name: "Investigation",
        icon: FileSearch,
        href: "/workspace-settings/modules/investigation",
      },
      {
        name: "Notices",
        icon: MessageSquareDot,
        href: "/workspace-settings/modules/notices",
      },
      {
        name: "Task List",
        icon: ListTodo,
        href: "/workspace-settings/modules/task-list",
      },
    ],
    collapsibleGroup: true,
  },
  {
    title: "Templates",
    items: [
      {
        name: "Email Templates",
        icon: LayoutTemplate,
        href: "/workspace-settings/email/templates",
      },
      {
        name: "Case Templates",
        icon: ImInsertTemplate,
        href: "/workspace-settings/templates/case-templates",
      },
      {
        name: "Logs",
        icon: FolderClock,
        href: "/workspace-settings/email/logs",
      },
    ],
    collapsibleGroup: true,
  },
  {
    title: "Help & Support",
    items: [
      {
        name: "Training Materials",
        icon: BsFiletypePpt,
        href: "/workspace-settings/email/training-materials",
      },
    ],
    collapsibleGroup: true,
  },
];
export const menuGroup2: MenuGroup[] = [
  {
    title: "Account",
    items: [
      {
        name: "My Account",
        icon: CircleUserRound,
        href: "/settings/my-account",
      },
    ],
    collapsibleGroup: true,
  },
];
