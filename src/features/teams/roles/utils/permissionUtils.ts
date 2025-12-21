import { Role } from "../types/roles.types";

export const transformApiPermissions = (apiResponse: any): any[] => {
  const permissionsData = apiResponse?.data?.data || [];
  if (!Array.isArray(permissionsData)) {
    console.error("Permissions data is not an array:", permissionsData);
    return [];
  }
  const formatTitle = (str: string): string => {
    if (!str) return "";
    return str
      .replace(/_/g, " ")
      .toLowerCase()
      .split(" ")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
  };
  return permissionsData.map((parentGroup) => ({
    key: parentGroup.parent.toLowerCase(),
    title: formatTitle(parentGroup.parent),
    items: parentGroup.children.map((childGroup: any) => ({
      key: childGroup.child.toLowerCase(),
      title: formatTitle(childGroup.child),
      permissions: childGroup.permissions,
    })),
  }));
};

export const formatPermissionsPayload = (
  formState: any,
  allPermissions: any[]
): any[] => {
  const payload: any[] = [];
  if (!formState?.selectedPermissions || !Array.isArray(allPermissions)) {
    return payload;
  }

  const { selectedPermissions, constraintValues } = formState;

  const flatPermissions = allPermissions.flatMap((parentGroup) =>
    parentGroup.children.flatMap((childGroup: any) => childGroup.permissions)
  );

  const permissionsById = new Map(flatPermissions.map((p: any) => [p.id, p]));

  for (const permissionId in selectedPermissions) {
    if (selectedPermissions[permissionId]) {
      const permission = permissionsById.get(permissionId);
      if (!permission) continue;

      const permissionPayload: {
        permission_id: string;
        constraints?: { constraint_type: string; values: string[] };
      } = {
        permission_id: permissionId,
      };

      if (
        permission.is_dynamic &&
        constraintValues &&
        constraintValues[permissionId]
      ) {
        const values = constraintValues[permissionId];
        const formattedValues = (Array.isArray(values) ? values : [values])
          .map((v) => (typeof v === "object" && v.id ? v.id : v))
          .filter(Boolean);

        if (formattedValues.length > 0) {
          const constraintType = getConstraintTypeFromKey(permission.key);
          if (constraintType) {
            permissionPayload.constraints = {
              constraint_type: constraintType,
              values: formattedValues,
            };
          }
        }
      }
      payload.push(permissionPayload);
    }
  }
  return payload;
};

export const createInitialFormStateFromRole = (
  role: Role | null,
  allPermissions: any[],
  masterData: Record<string, any[]>
) => {
  const selectedPermissions: Record<string, boolean> = {};
  const constraintValues: Record<string, any[]> = {};

  if (role?.permissions && Array.isArray(allPermissions)) {
    const permissionsById = new Map(allPermissions.map((p) => [p.id, p]));
    role.permissions.forEach((p: any) => {
      selectedPermissions[p.permission_id] = true;

      const fullPerm = permissionsById.get(p.permission_id);
      if (fullPerm?.is_dynamic && p.constraints?.values) {
        const options = masterData[fullPerm.constraint_type] || [];
        constraintValues[p.permission_id] = p.constraints.values
          .map((id: string) => options.find((opt) => opt.id === id))
          .filter(Boolean);
      }
    });
  }

  return { selectedPermissions, constraintValues };
};

export const getConstraintTypeFromKey = (
  key: string
): "FORM_TYPE" | "GROUP" | null => {
  if (!key) return null;
  const keyParts = key.split(".");
  const lastPart = keyParts[keyParts.length - 1].toLowerCase();

  if (lastPart.includes("form_type")) {
    return "FORM_TYPE";
  }

  if (lastPart.includes("group")) {
    return "GROUP";
  }
  return null;
};

export const initializeFormWithRoleData = (
  roleData: any,
  allPermissions: any[]
) => {
  const permissionsByKey = new Map(allPermissions.map((p) => [p.key, p]));
  const selectedPermissions: { [key: string]: boolean } = {};
  const constraintValues: { [key: string]: any[] } = {};

  roleData.rolePermissions?.forEach((rp: any) => {
    const permissionKey = rp.permission.key;
    const masterPermission = permissionsByKey.get(permissionKey);
    if (masterPermission) {
      selectedPermissions[masterPermission.id] = true;

      if (
        masterPermission.is_dynamic &&
        rp.rolePermissionConstraints?.length > 0
      ) {
        const constraintIds = rp.rolePermissionConstraints.map(
          (c: any) => c.value
        );
        constraintValues[masterPermission.id] = constraintIds;
      }
    }
  });

  return {
    name: roleData.name,
    description: roleData.description || "",
    selectedPermissions,
    constraintValues,
  };
};
