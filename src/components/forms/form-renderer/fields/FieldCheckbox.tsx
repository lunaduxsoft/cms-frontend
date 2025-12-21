import React, { memo } from "react";
import { Controller } from "react-hook-form";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { ParsedFieldDF } from "../core/useFormEngine";

interface Props {
  field: ParsedFieldDF;
  control: any;
  viewMode?: boolean;
}

const FieldCheckbox: React.FC<Props> = ({ field, control, viewMode }) => {
  const fieldName = field.name;

  const defaultValue = field.defaultValue ?? field.default_value ?? false;

  return (
    <Controller
      control={control}
      name={fieldName}
      defaultValue={defaultValue}
      rules={field.rules}
      render={({ field: { onChange, value, ...restField } }) =>
        viewMode ? (
          <div className="px-3 py-2 border rounded-md text-sm h-10 flex items-center">
            {value ? "Yes" : "No"}
          </div>
        ) : (
          <div className="flex gap-2">
            <Checkbox
              id={field.name}
              checked={Boolean(value)}
              onCheckedChange={onChange}
              disabled={field.rules?.disabled || field.disabled}
              {...restField}
            />
            <Label
              htmlFor={field.name}
              className="text-sm !leading-[15px] font-medium peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
            >
              {field.label}
            </Label>
          </div>
        )
      }
    />
  );
};

export default memo(FieldCheckbox);
