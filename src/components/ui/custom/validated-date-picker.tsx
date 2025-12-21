import React, { useState, useMemo } from "react";
import { Controller, Control } from "react-hook-form";
import { format } from "date-fns";
import { CalendarIcon } from "lucide-react";
import { Matcher } from "react-day-picker";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { FieldDF } from "@/data/interfaces/shared.interface";

const validationKeyMap: Record<string, string> = {
  greater_than: "greater_than_selected_date",
  less_than: "lesser_than_selected_date",
  greater_equal: "greater_than_or_equal_to_selected_date",
  less_equal: "lesser_than_or_equal_to_selected_date",
  copy_as_is: "copy_as_is",
};

const isValueEmpty = (val: any) =>
  val === null || typeof val === "undefined" || val === "";

interface ValidatedDatePickerProps {
  field: FieldDF;
  control: Control<any>;
  name: string;
  rules: Record<string, any>;
  watchedValues?: { fields?: Record<string, any> };
  viewMode?: boolean;
}

export const ValidatedDatePicker: React.FC<ValidatedDatePickerProps> = ({
  field,
  control,
  name,
  rules,
  watchedValues = {},
  viewMode = false,
}) => {
  const [isPopoverOpen, setPopoverOpen] = useState(false);

  const disabledDates = useMemo((): Matcher[] => {
    const datesToDisable: Matcher[] = [];
    let parsedRules: Record<string, any> = {};

    try {
      parsedRules =
        typeof field.validation_rules === "string"
          ? JSON.parse(field.validation_rules)
          : field.validation_rules || {};
    } catch (error) {
      console.error("Failed to parse validation_rules for date field:", error);
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);
    const yesterday = new Date(today);
    yesterday.setDate(today.getDate() - 1);

    if (parsedRules.greater_than_today)
      datesToDisable.push({ before: tomorrow });
    else if (parsedRules.lesser_than_today)
      datesToDisable.push({ after: yesterday });
    else if (parsedRules.greater_than_or_equal_to_today)
      datesToDisable.push({ before: today });
    else if (parsedRules.lesser_than_or_equal_to_today)
      datesToDisable.push({ after: today });
    else if (parsedRules.current_date)
      datesToDisable.push({ before: today }, { after: today });

    if (
      field.copy_down_rule &&
      field.copy_down_rule.rule !== validationKeyMap.copy_as_is
    ) {
      const copyRule = field.copy_down_rule;
      const copyFromFieldId = copyRule.copy_from_field_id;

      let sourceValue = watchedValues.fields?.[copyFromFieldId];
      if (
        isValueEmpty(sourceValue) &&
        !isValueEmpty(copyRule.copy_down_value)
      ) {
        sourceValue = copyRule.copy_down_value;
      }

      if (sourceValue && !isNaN(new Date(sourceValue).getTime())) {
        const selectedDate = new Date(sourceValue);
        selectedDate.setHours(0, 0, 0, 0);
        let matcher: Matcher | undefined;

        switch (copyRule.rule) {
          case validationKeyMap.greater_than:
            const nextDay = new Date(selectedDate);
            nextDay.setDate(selectedDate.getDate() + 1);
            matcher = { before: nextDay };
            break;
          case validationKeyMap.less_than:
            const prevDay = new Date(selectedDate);
            prevDay.setDate(selectedDate.getDate() - 1);
            matcher = { after: prevDay };
            break;
          case validationKeyMap.greater_equal:
            matcher = { before: selectedDate };
            break;
          case validationKeyMap.less_equal:
            matcher = { after: selectedDate };
            break;
        }

        if (matcher) {
          datesToDisable.push(matcher);
        }
      }
    }

    return datesToDisable;
  }, [field.validation_rules, field.copy_down_rule, watchedValues.fields]);

  return (
    <Controller
      control={control}
      name={name}
      defaultValue={field.default_value || ""}
      rules={rules}
      render={({ field: { onChange, value } }) => {
        return viewMode ? (
          <div className="px-3 py-2 border rounded-md text-sm h-10 flex items-center bg-gray-100">
            {value ? format(new Date(value), "PPP") : "-"}
          </div>
        ) : (
          <Popover open={isPopoverOpen} onOpenChange={setPopoverOpen}>
            <PopoverTrigger asChild>
              <Button
                variant={"outline"}
                className={cn(
                  "w-full justify-start text-left font-normal h-10",
                  !value && "text-muted-foreground"
                )}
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
                  onChange(date);
                  setPopoverOpen(false);
                }}
                disabled={disabledDates}
              />
            </PopoverContent>
          </Popover>
        );
      }}
    />
  );
};
