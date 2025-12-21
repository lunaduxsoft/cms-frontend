import React, { memo } from "react";
import { Controller } from "react-hook-form";
import { Input } from "@/components/ui/input-sanitize";
import { ParsedFieldDF } from "../core/useFormEngine";

interface Props {
  field: ParsedFieldDF;
  control: any;
  viewMode?: boolean;
}

const FieldText: React.FC<Props> = ({ field, control, viewMode }) => {
  const fieldName = `fields.${field.id}`;
  const defaultValue = field.defaultValue ?? field.default_value ?? "";

  return (
    <Controller
      name={fieldName}
      control={control}
      defaultValue={defaultValue}
      rules={field.rules}
      render={({ field: rhfField }) =>
        viewMode ? (
          <div className="px-3 py-2 border rounded-md text-sm h-10 flex items-center">
            {rhfField.value || "-"}
          </div>
        ) : (
          <div className="relative group">
            <Input
              type={field.type || "text"}
              placeholder={field.placeholder}
              disabled={field.rules?.disabled || field.disabled}
              {...rhfField}
            />
          </div>
        )
      }
    />
  );
};

export default memo(FieldText);
