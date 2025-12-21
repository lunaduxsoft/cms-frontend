import React, { memo, useMemo } from "react";
import { Controller } from "react-hook-form";
import SearchSelect from "@/components/ui/custom/search-select";
import { ParsedFieldDF } from "../core/useFormEngine";

interface Props {
  field: ParsedFieldDF;
  control: any;
  viewMode?: boolean;
}

const FieldSelect: React.FC<Props> = ({ field, control, viewMode }) => {
  const fieldName = `fields.${field.id}`;
  const defaultValue = useMemo(() => {
    const dv = field.submittedValue ?? "";
    const options = field.options || [];
    if (!dv || !Array.isArray(options) || options.length === 0) return "";
    const dvStr = String(dv).trim().toLowerCase();
    const match = options.find((opt) => {
      const optStr = String(opt.name || opt.label)
        .trim()
        .toLowerCase();
      return optStr === dvStr;
    });
    return match ? match.id || match.value : String(dv);
  }, [field]);

  const searchSelectOptions =
    field.options?.map((opt: any) => ({
      id: opt.id || opt.value,
      value: opt.value || opt.id,
      name: opt?.name || opt?.label,
      label: opt?.label || opt?.name,
    })) ?? [];

  return (
    <Controller
      control={control}
      name={fieldName}
      defaultValue={defaultValue}
      rules={field.rules}
      render={({ field: { onChange, value, onBlur } }) =>
        viewMode ? (
          <div className="px-3 py-2 border rounded-md text-sm h-10 flex items-center">
            {searchSelectOptions.find((o) => o.value === value)?.label ||
              searchSelectOptions.find((o) => o.id === value)?.label ||
              "-"}
          </div>
        ) : (
          <SearchSelect
            disabled={field.rules?.disabled || field.disabled}
            onValueChange={(newValue) => {
              onChange(newValue);
              onBlur();
            }}
            value={value || ""}
            placeholder={field.placeholder || "Select"}
            options={searchSelectOptions}
            search={true}
            className="w-full"
          />
        )
      }
    />
  );
};

export default memo(FieldSelect);
