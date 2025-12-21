import React, { memo, useMemo, useState } from "react";
import { Controller } from "react-hook-form";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { CalendarIcon, X } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { Matcher } from "react-day-picker";
import { ParsedFieldDF } from "../core/useFormEngine";
import { normalizeDateToString, isValueEmpty } from "../utils/normalize";
import { VALIDATION_KEY_MAP } from "../config/fieldValidations";
import { StopType } from "@/data/enums/form-fields.enums";
import { toastApi } from "@/components/toast/ToastProvider";

interface Props {
  field: ParsedFieldDF;
  control: any;
  viewMode?: boolean;
  watchedValues?: { fields?: Record<string, any> };
}

const FieldDate: React.FC<Props> = ({
  field,
  control,
  viewMode,
  watchedValues,
}) => {
  const [open, setOpen] = useState(false);
  const fieldName = `fields.${field.id}`;
  const defaultValue = field.defaultValue ?? field.default_value ?? "";
  const parsedRules = field.parsedValidationRules || {};
  const disabled = viewMode || field.rules?.disabled || field.disabled;

  const disabledDates: Matcher[] = useMemo(() => {
    const res: Matcher[] = [];
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);
    const yesterday = new Date(today);
    yesterday.setDate(today.getDate() - 1);

    if (parsedRules.greater_than_today) {
      res.push({ before: tomorrow });
    } else if (parsedRules.lesser_than_today) {
      res.push({ after: yesterday });
    } else if (parsedRules.greater_than_or_equal_to_today) {
      res.push({ before: today });
    } else if (parsedRules.lesser_than_or_equal_to_today) {
      res.push({ after: today });
    } else if (parsedRules.current_date) {
      res.push({ before: today }, { after: today });
    }

    const copyRule = field.copy_down_rule;
    if (copyRule && copyRule.rule !== VALIDATION_KEY_MAP.copy_as_is) {
      const sourceValue = watchedValues?.fields?.[copyRule.copy_from_field_id];
      let effective = sourceValue;
      if (isValueEmpty(effective) && !isValueEmpty(copyRule.copy_down_value)) {
        effective = copyRule.copy_down_value;
      }

      if (effective && !isNaN(new Date(effective).getTime())) {
        const selectedDate = new Date(effective);
        selectedDate.setHours(0, 0, 0, 0);

        switch (copyRule.rule) {
          case VALIDATION_KEY_MAP.greater_than: {
            const nextDay = new Date(selectedDate);
            nextDay.setDate(selectedDate.getDate() + 1);
            res.push({ before: nextDay });
            break;
          }
          case VALIDATION_KEY_MAP.less_than: {
            const prevDay = new Date(selectedDate);
            prevDay.setDate(selectedDate.getDate() - 1);
            res.push({ after: prevDay });
            break;
          }
          case VALIDATION_KEY_MAP.greater_equal:
            res.push({ before: selectedDate });
            break;
          case VALIDATION_KEY_MAP.less_equal:
            res.push({ after: selectedDate });
            break;
        }
      }
    }

    return res;
  }, [parsedRules, field.copy_down_rule, watchedValues]);

  return (
    <Controller
      control={control}
      name={fieldName}
      defaultValue={defaultValue}
      rules={field.rules}
      render={({ field: { onChange, value } }) =>
        viewMode ? (
          <div className="px-3 py-2 border rounded-md text-sm h-10 flex items-center">
            {value ? format(new Date(value), "PPP") : "-"}
          </div>
        ) : (
          <div className="relative group">
            <Popover open={open} onOpenChange={setOpen}>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className={cn(
                    "w-full justify-start text-left font-normal h-10",
                    !value && "text-muted-foreground"
                  )}
                  disabled={disabled}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {value ? (
                    format(new Date(value), "PPP")
                  ) : (
                    <span>{field.placeholder || "Pick a date"}</span>
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0">
                <Calendar
                  mode="single"
                  captionLayout="dropdown"
                  selected={value ? new Date(value) : undefined}
                  onSelect={(date) => {
                    if (
                      field.copy_down_rule?.rule ===
                        VALIDATION_KEY_MAP.value_to_be_selected &&
                      date
                    ) {
                      const copyRule = field.copy_down_rule;
                      const daysValue =
                        typeof copyRule.value === "number"
                          ? copyRule.value
                          : parseInt(String(copyRule.value), 10);

                      if (!isNaN(daysValue)) {
                        const today = new Date();
                        today.setHours(0, 0, 0, 0);

                        const selectedDate = new Date(date);
                        selectedDate.setHours(0, 0, 0, 0);

                        if (daysValue > 0) {
                          const maxDate = new Date(today);
                          maxDate.setDate(today.getDate() + daysValue);

                          if (selectedDate > maxDate) {
                            const message = `Date is after the recommended limit of ${format(
                              maxDate,
                              "PPP"
                            )}.`;

                            if (copyRule.stop_type === StopType.HARD_STOP) {
                              toastApi.error(message);
                              return;
                            } else {
                              toastApi.warning(message);
                            }
                          }
                        } else {
                          const minDate = new Date(today);
                          minDate.setDate(today.getDate() + daysValue);

                          if (selectedDate < minDate) {
                            const message = `Date is before the recommended limit of ${format(
                              minDate,
                              "PPP"
                            )}.`;

                            if (copyRule.stop_type === StopType.HARD_STOP) {
                              toastApi.error(message);
                              return;
                            } else {
                              toastApi.warning(message);
                            }
                          }
                        }
                      }
                    }
                    onChange(date ? normalizeDateToString(date) : null);
                    setOpen(false);
                  }}
                  disabled={disabledDates}
                />
              </PopoverContent>
            </Popover>
            {!disabled && value && (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="absolute top-1/2 right-2 -translate-y-1/2 h-6 w-6 text-gray-400 hover:text-gray-700 z-10 opacity-0 group-hover:opacity-100 transition-opacity"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  onChange(null);
                  setOpen(false);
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

export default memo(FieldDate);
