import React from "react";
import { Controller } from "react-hook-form";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import DynamicConstraintSelector from "./DynamicConstraintSelector";
import { PermissionItemProps } from "../types/roles.types";
import { getConstraintTypeFromKey } from "../utils/permissionUtils";

const PermissionItem: React.FC<PermissionItemProps> = ({
  control,
  item,
  selectedPermissions,
  handleItemToggle,
  setValue,
  canWrite,
  optionsMap,
}) => {
  return (
    <div className="rounded-lg">
      <div className="flex items-center justify-between">
        <Label htmlFor={`item_check_${item.key}`}>{item.title}</Label>
        <Controller
          name={`item_check_${item.key}`}
          control={control}
          render={({ field }) => (
            <Checkbox
              id={`item_check_${item.key}`}
              checked={Boolean(field.value)}
              onCheckedChange={(isChecked) => {
                field.onChange(isChecked);
                handleItemToggle(item, Boolean(isChecked));
              }}
              disabled={!canWrite}
            />
          )}
        />
      </div>
      <div className="pl-6 space-y-3 pt-3">
        {item.permissions.map((perm: any) => {
          const isSelectEnabled = selectedPermissions?.[perm.id];
          const constraintType =
            getConstraintTypeFromKey(perm.key) || undefined;
          return (
            <div key={perm.id}>
              <div className="flex items-center gap-2">
                <Controller
                  name={`selectedPermissions.${perm.id}`}
                  control={control}
                  defaultValue={false}
                  render={({ field }) => (
                    <Checkbox
                      id={perm.id}
                      checked={Boolean(field.value)}
                      onCheckedChange={(isChecked) => {
                        field.onChange(isChecked);
                        if (!isChecked && perm.is_dynamic) {
                          setValue(`constraintValues.${perm.id}`, []);
                        }
                      }}
                      disabled={!canWrite}
                    />
                  )}
                />
                <Label
                  htmlFor={perm.id}
                  className="text-muted-foreground text-sm"
                >
                  {perm.name}
                </Label>
              </div>
              {perm.is_dynamic && (
                <DynamicConstraintSelector
                  control={control}
                  permId={perm.id}
                  constraintType={constraintType}
                  optionsMap={optionsMap}
                  isSelectEnabled={isSelectEnabled}
                  canWrite={canWrite}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default PermissionItem;
