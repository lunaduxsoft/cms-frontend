import React, { memo } from "react";
import { Controller } from "react-hook-form";
import { Input } from "@/components/ui/input-sanitize";
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";
import { ParsedFieldDF } from "../core/useFormEngine";

interface Props {
  field: ParsedFieldDF;
  control: any;
  viewMode?: boolean;
}

const FieldNumber: React.FC<Props> = ({ field, control, viewMode }) => {
  const fieldName = `fields.${field.id}`;
  const defaultValue = field.defaultValue ?? field.default_value ?? "";

  return (
    <Controller
      control={control}
      name={fieldName}
      rules={field.rules}
      defaultValue={defaultValue}
      render={({ field: { onChange, onBlur, value, name, ref } }) =>
        viewMode ? (
          <div className="px-3 py-2 border rounded-md text-sm h-10 flex items-center">
            {value ?? "-"}
          </div>
        ) : (
          <div className="relative group">
            <Input
              type="number"
              placeholder={field.placeholder}
              disabled={field.rules?.disabled || field.disabled}
              value={value ?? ""}
              onChange={(e) => onChange(e.target.value)}
              onBlur={onBlur}
              name={name}
              ref={ref}
              onWheel={(e) => e.currentTarget.blur()}
              onKeyDown={(e) => {
                if (e.key === "ArrowUp" || e.key === "ArrowDown") {
                  e.preventDefault();
                }
              }}
            />
            {!field.disabled && value && (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="absolute top-1/2 right-2 -translate-y-1/2 h-6 w-6 text-gray-400 hover:text-gray-700 z-10 opacity-0 group-hover:opacity-100 transition-opacity"
                onClick={() => {
                  onChange("");
                  onBlur();
                }}
              >
                <X size={14} />
              </Button>
            )}
          </div>
        )
      }
    />
  );
};

export default memo(FieldNumber);
