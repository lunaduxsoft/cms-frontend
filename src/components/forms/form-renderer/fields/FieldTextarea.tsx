import React, { memo } from "react";
import { Controller } from "react-hook-form";
import { Textarea } from "@/components/ui/textarea-sanitize";
import { ParsedFieldDF } from "../core/useFormEngine";

interface Props {
  field: ParsedFieldDF;
  control: any;
  viewMode?: boolean;
}

const FieldTextarea: React.FC<Props> = ({ field, control, viewMode }) => {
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
          <div className="px-3 py-2 border rounded-md text-sm min-h-[40px]">
            {rhfField.value || "-"}
          </div>
        ) : (
          <Textarea
            placeholder={field.placeholder}
            disabled={field.rules?.disabled || field.disabled}
            {...rhfField}
          />
        )
      }
    />
  );
};

export default memo(FieldTextarea);
