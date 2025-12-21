import React from "react";
import SearchSelect from "@/components/ui/custom/search-select";
import { Controller } from "react-hook-form";
import { DynamicConstraintSelectorProps } from "../types/roles.types";

const DynamicConstraintSelector: React.FC<DynamicConstraintSelectorProps> = ({
  control,
  permId,
  constraintType,
  optionsMap,
  isSelectEnabled,
  canWrite,
}) => {
  return (
    <div className="pl-8 pt-2">
      <Controller
        name={`constraintValues.${permId}`}
        control={control}
        render={({ field }) => (
          <SearchSelect
            options={optionsMap[constraintType || ""] || []}
            value={field.value}
            onValueChange={field.onChange}
            placeholder="Select..."
            disabled={!isSelectEnabled || !canWrite}
            multi={true}
            search
            allowSelectAll={true}
            className="max-w-xs"
          />
        )}
      />
    </div>
  );
};

export default DynamicConstraintSelector;
