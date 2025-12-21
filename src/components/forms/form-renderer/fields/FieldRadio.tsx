import React, { memo } from "react";
import { Controller } from "react-hook-form";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { ParsedFieldDF } from "../core/useFormEngine";

interface Props {
  field: ParsedFieldDF;
  control: any;
  viewMode?: boolean;
}

const FieldRadio: React.FC<Props> = ({ field, control, viewMode }) => {
  const fieldName = `fields.${field.id}`;
  const defaultValue = field.defaultValue ?? field.default_value ?? "";

  return (
    <Controller
      control={control}
      name={fieldName}
      defaultValue={defaultValue}
      rules={field.rules}
      render={({ field: { onChange, value } }) =>
        viewMode ? (
          <div className="px-3 py-2 border rounded-md text-sm h-10 flex items-center">
            {(field.options || []).find((opt) => opt.value === value)?.label ||
              "-"}
          </div>
        ) : (
          <RadioGroup
            value={value ?? ""}
            onValueChange={onChange}
            disabled={field.rules?.disabled || field.disabled}
            className="flex items-center space-x-2 h-10"
          >
            {field.options?.map((option) => (
              <div key={option.value} className="flex items-center space-x-2">
                <RadioGroupItem
                  id={`${field.id}-${option.value}`}
                  value={option.value}
                />
                <Label htmlFor={`${field.id}-${option.value}`}>
                  {option.label}
                </Label>
              </div>
            ))}
          </RadioGroup>
        )
      }
    />
  );
};

export default memo(FieldRadio);
