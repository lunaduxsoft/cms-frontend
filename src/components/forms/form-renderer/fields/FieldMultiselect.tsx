import React, { memo } from "react";
import { Controller } from "react-hook-form";
import MultiSelect from "@/components/ui/MultiSelect";
import { ParsedFieldDF } from "../core/useFormEngine";

interface Props {
  field: ParsedFieldDF;
  control: any;
  viewMode?: boolean;
}

const FieldMultiSelect: React.FC<Props> = ({ field, control, viewMode }) => {
  const fieldName = `fields.${field.id}`;
  const defaultValue = field.defaultValue ?? field.default_value ?? [];

  const options =
    field.options?.map((opt: any) => ({
      id: opt.id,
      value: opt.value,
      name: opt?.name || opt?.label,
      label: opt?.label,
    })) ?? [];

  return (
    <Controller
      control={control}
      name={fieldName}
      defaultValue={defaultValue}
      rules={field.rules}
      render={({ field: { onChange, value, onBlur, name } }) =>
        viewMode ? (
          <div className="px-3 py-2 border rounded-md text-sm min-h-[40px]">
            {Array.isArray(value) && value.length ? value.join(", ") : "-"}
          </div>
        ) : (
          <MultiSelect
            options={options}
            selectedValues={Array.isArray(value) ? value : []}
            onChange={onChange}
            onBlur={onBlur}
            name={name}
            placeholder={field.placeholder}
            maxDisplayValues={2}
            disabled={field.rules?.disabled || field.disabled}
          />
        )
      }
    />
  );
};

export default memo(FieldMultiSelect);
