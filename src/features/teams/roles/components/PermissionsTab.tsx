import React, { useState, useEffect, useMemo } from "react";
import { useSelector } from "react-redux";
import { useWatch, Controller } from "react-hook-form";
import { RootState } from "@/store/store";
import PageLoader from "@/components/ui/custom/page-loader";
import PermissionsSkeleton from "@/components/ui/skeleton/PermissionsSkeleton";
import { usePermissions } from "@/routes/context/PermissionContext";
import { actionPermissions } from "@/routes/constants/permissionRouteMapping";
import { useGetAllDepartmentGroupsQuery } from "@/store/workspace_settings/team/departmentGroupSlice";
import { H4 } from "@/components/ui/custom/typography";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import PermissionGroupTab from "./PermissionGroupTab";
import PermissionItem from "./PermissionItem";
import { PermissionsProps } from "../types/roles.types";

const Permissions: React.FC<PermissionsProps> = ({
  control,
  setValue,
  getValues,
  permissionsMap,
  isVisible,
  isLoading,
}) => {
  if (!isVisible) return null;

  if (isLoading) return <PermissionsSkeleton />;
  if (permissionsMap.length === 0) return <PageLoader />;

  const { hasPermission } = usePermissions();
  const canWrite = hasPermission(actionPermissions.MANAGE_ROLES);

  const formTypes = useSelector(
    (state: RootState) => state.masterList.data.FormType
  );
  const { data: departmentGroupsResponse } = useGetAllDepartmentGroupsQuery();
  const departmentGroups = departmentGroupsResponse?.data ?? [];

  const selectedPermissions = useWatch({
    control,
    name: "selectedPermissions",
  });
  const [activeTab, setActiveTab] = useState("");

  const optionsMap = useMemo(
    () => ({
      FORM_TYPE: formTypes?.map((ft) => ({ name: ft.name, id: ft.id })) || [],
      GROUP:
        departmentGroups?.map((dg) => ({ name: dg.name, id: dg.id })) || [],
    }),
    [formTypes, departmentGroups]
  );

  useEffect(() => {
    if (permissionsMap.length > 0 && !activeTab) {
      setActiveTab(permissionsMap[0].key);
    }
  }, [permissionsMap, activeTab]);

  useEffect(() => {
    if (!selectedPermissions || permissionsMap.length === 0) return;

    permissionsMap.forEach((group) => {
      let allItemsInGroupChecked = true;
      group.items.forEach((item: any) => {
        const allPermissionsInItemChecked = item.permissions.every(
          (perm: any) => Boolean(selectedPermissions[perm.id])
        );
        if (
          getValues(`item_check_${item.key}`) !== allPermissionsInItemChecked
        ) {
          setValue(`item_check_${item.key}`, allPermissionsInItemChecked);
        }
        if (!allPermissionsInItemChecked) {
          allItemsInGroupChecked = false;
        }
      });
      if (getValues(`group_check_${group.key}`) !== allItemsInGroupChecked) {
        setValue(`group_check_${group.key}`, allItemsInGroupChecked);
      }
    });
  }, [selectedPermissions, permissionsMap, setValue, getValues]);

  const handleItemToggle = (item: any, isChecked: boolean) => {
    item.permissions.forEach((perm: any) => {
      setValue(`selectedPermissions.${perm.id}`, isChecked, {
        shouldDirty: true,
      });
      if (!isChecked && perm.is_dynamic) {
        setValue(`constraintValues.${perm.id}`, [], { shouldDirty: true });
      }
    });
  };

  const handleGroupToggle = (group: any, isChecked: boolean) => {
    group.items.forEach((item: any) => {
      handleItemToggle(item, isChecked);
    });
  };

  return (
    <div className="flex flex-col md:flex-row md:gap-6 min-h-[400px]">
      <PermissionGroupTab
        groups={permissionsMap}
        activeTab={activeTab}
        onTabChange={setActiveTab}
      />

      <main className="flex-1">
        {permissionsMap.map((group) => {
          if (activeTab !== group.key) return null;
          return (
            <div key={group.key} className="animate-in fade-in-50">
              <div className="flex items-center justify-between mb-4 pb-2 border-b">
                <H4>{group.title} Permissions</H4>
                <Controller
                  name={`group_check_${group.key}`}
                  control={control}
                  render={({ field }) => (
                    <div className="flex items-center gap-2">
                      <Label htmlFor={group.key}>Select All</Label>
                      <Checkbox
                        id={group.key}
                        checked={Boolean(field.value)}
                        onCheckedChange={(isChecked) => {
                          field.onChange(isChecked);
                          handleGroupToggle(group, Boolean(isChecked));
                        }}
                        disabled={!canWrite}
                      />
                    </div>
                  )}
                />
              </div>
              <div className="space-y-4">
                {group.items.map((item: any) => (
                  <PermissionItem
                    key={item.key}
                    control={control}
                    item={item}
                    selectedPermissions={selectedPermissions}
                    handleItemToggle={handleItemToggle}
                    setValue={setValue}
                    canWrite={canWrite}
                    optionsMap={optionsMap}
                  />
                ))}
              </div>
            </div>
          );
        })}
      </main>
    </div>
  );
};

export default Permissions;
