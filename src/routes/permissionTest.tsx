export const testPermissions: string[] = [
  "case_management.fraud_case_management.all_cases",
  "teams.users.read",
  "teams.users.write",
  "teams.roles.read",
  "teams.roles.write",
  "teams.groups.read",
  "teams.groups.write",
  "automation.entity_hierarchy.read",
  "automation.entityhierarchy.write",
  "automation.fraud_workflow.read",
  "automation.fraud_workflow.write",
];

import {
  routePermissions,
  actionPermissions,
} from "@/routes/constants/permissionRouteMapping";

const extractPermissions = (obj: any): string[] => {
  const permissions: string[] = [];

  const recurse = (item: any) => {
    if (typeof item === "string") {
      permissions.push(item);
    } else if (Array.isArray(item)) {
      item.forEach(recurse);
    } else if (typeof item === "object" && item !== null) {
      Object.values(item).forEach(recurse);
    }
  };

  recurse(obj);
  return permissions;
};

const allRoutePerms = extractPermissions(routePermissions);
const allActionPerms = extractPermissions(actionPermissions);

const uniquePermissions = [...new Set([...allRoutePerms, ...allActionPerms])];

export const allMockPermissions = uniquePermissions;
