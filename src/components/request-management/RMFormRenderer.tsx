import React, { RefObject, useEffect, useMemo, useRef, useState } from "react";
import {
  Controller,
  FieldErrors,
  Control,
  UseFormSetValue,
  UseFormSetError,
  UseFormClearErrors,
} from "react-hook-form";
import { Label } from "@/components/ui/label";
import MultiSelect from "../ui/MultiSelect";
import { getColSpanClass } from "@/utils/shared.utils";
import { FieldDF } from "@/data/interfaces/shared.interface";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "../ui/button";
import { CalendarIcon, InfoIcon } from "lucide-react";
import { Calendar } from "@/components/ui/calendar";
import { format } from "date-fns";
import { getParsedValidationRulesFMR1DF } from "@/features/case-management/utils/create-case.utils";
import SearchSelect from "../ui/custom/search-select";
import { cn } from "@/lib/utils";
import { Matcher } from "react-day-picker";
import { Checkbox } from "../ui/checkbox";
import { ExtraSmallText } from "../ui/custom/typography";
import { Input } from "../ui/input-sanitize";
import { Textarea } from "../ui/textarea-sanitize";
import { FieldMasterType } from "@/data/enums/shared.enums";
import { handleDocumentDownload } from "@/features/case-management/utils/view-case.utils";
import DownloadButton from "../ui/custom/download-button";
import DeleteButton from "../ui/custom/delete-button";
import { handleFormDocumentDelete } from "@/utils/forms.utils";
import { RadioGroup, RadioGroupItem } from "../ui/radio-group";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface FormRendererProps {
  fields: FieldDF[];
  control: Control<any>;
  errors: FieldErrors<{ fields: Record<string, any> }>;
  getValues?: any;
  setValue: UseFormSetValue<any>;
  watchedValues?: {
    fields?: Record<string, any>;
  };
  updateRowData?: any;
  viewMode?: boolean;
  truncate?: boolean;
  fieldRefs?: RefObject<Record<string, HTMLDivElement | null>>;
  uploadedFiles?: Record<string, File[]>;
  setUploadedFiles?: React.Dispatch<
    React.SetStateAction<Record<string, File[]>>
  >;
  onDocumentDeleted?: () => void;
  onAttachmentDeleted?: (fieldId: string, attachmentId: string) => void;
  fileInputRefs?: React.MutableRefObject<
    Record<string, HTMLInputElement | null>
  >;
  setError: UseFormSetError<any>;
  clearErrors: UseFormClearErrors<any>;
  isCancellingRef?: React.MutableRefObject<boolean>;
}

export const RMFormRenderer: React.FC<FormRendererProps> = ({
  fields,

  control,
  errors,
  getValues,
  setValue,
  watchedValues = {},
  viewMode,
  fieldRefs,
  setUploadedFiles,
  onDocumentDeleted,
  onAttachmentDeleted,
  fileInputRefs,
  isCancellingRef,
}) => {
  const [openPopovers, setOpenPopovers] = useState<{ [key: string]: boolean }>(
    {}
  );

  const [softWarnings, setSoftWarnings] = useState<Record<string, string>>({});
  const initializedWithDefault = useRef(new Set());
  const isFirstRender = useRef(true);
  const hasProcessedInitialDefaults = useRef(false);

  const validationKeyMap: Record<string, string> = {
    greater_than: "greater_than_selected_date",
    less_than: "lesser_than_selected_date",
    greater_equal: "greater_than_or_equal_to_selected_date",
    less_equal: "lesser_than_or_equal_to_selected_date",
    copy_as_is: "copy_as_is",
    set_value: "set_value",
  };

  const getFieldDefaultValue = (field: FieldDF) => {
    return field.defaultValue ?? field.default_value ?? "";
  };

  const hasDefaultValue = (field: FieldDF) => {
    const defaultVal = getFieldDefaultValue(field);
    return defaultVal !== "" && defaultVal !== null && defaultVal !== undefined;
  };

  const processedFields = useMemo(() => {
    const fieldsWithRules: FieldDF[] = JSON.parse(JSON.stringify(fields));
    fieldsWithRules.forEach((field) => {
      if (field.form_field_copy_down_to?.length) {
        const [rule] = field.form_field_copy_down_to;
        if (rule && rule.rules) {
          const ruleName = Object.keys(rule.rules).find(
            (key) => rule.rules[key] === true
          );
          if (ruleName) {
            field.copy_down_rule = {
              ...rule,
              rule: ruleName,
            };
          }
        }
      }
    });
    return fieldsWithRules;
  }, [fields]);

  const checkAndApplyDependency = (
    field: FieldDF,
    currentFields: Record<string, any>
  ) => {
    if (!field.form_field_dependency?.length || !getValues) return;
    const [dependency] = field.form_field_dependency;
    const controlFieldId = dependency.control_field_id;
    const controlValue = currentFields[controlFieldId];
    let dependencyMet = false;

    if (
      controlValue !== undefined &&
      controlValue !== null &&
      String(controlValue) !== ""
    ) {
      if (dependency.trigger_operator === "EQUALS") {
        dependencyMet = dependency.trigger_value.includes(String(controlValue));
      } else if (dependency.trigger_operator === "NOTEQUALS") {
        dependencyMet = !dependency.trigger_value.includes(
          String(controlValue)
        );
      }
    }

    if (dependencyMet && dependency.set_value?.length > 0) {
      const dependentFieldName = `fields.${field.id}`;
      const [newValue] = dependency.set_value;

      const currentValue = currentFields[field.id];

      const isValueEmpty = (val: any) =>
        val === null || typeof val === "undefined" || val === "";
      const normalizeForComparison = (value: any) => {
        if (isValueEmpty(value)) return null;
        const date = new Date(value);
        return !isNaN(date.getTime()) ? date.getTime() : value;
      };

      const normalizedNew = normalizeForComparison(newValue);
      const normalizedCurrent = normalizeForComparison(currentValue);

      if (normalizedCurrent !== normalizedNew) {
        setValue(dependentFieldName, newValue, {
          shouldValidate: true,
          shouldDirty: true,
        });
      }
    }
  };

  useEffect(() => {
    if (!getValues || !watchedValues.fields) {
      return;
    }
    if (isCancellingRef?.current) return;
    if (!hasProcessedInitialDefaults.current) {
      processedFields.forEach((field) => {
        if (hasDefaultValue(field) && field.copy_down_rule?.rule) {
          initializedWithDefault.current.add(field.id);
        }
      });
      hasProcessedInitialDefaults.current = true;
      return;
    }

    const currentFields = watchedValues.fields;
    const isValueEmpty = (val: any) =>
      val === null || typeof val === "undefined" || val === "";

    processedFields.forEach((field) => {
      if (field.form_field_dependency?.length > 0) {
        const [dependency] = field.form_field_dependency;
        if (!dependency.set_value || dependency.set_value.length === 0) {
          const controlFieldId = dependency.control_field_id;
          const controlValue = currentFields[controlFieldId];
          let shouldShowField = false;

          if (
            controlValue !== undefined &&
            controlValue !== null &&
            String(controlValue) !== ""
          ) {
            if (dependency.trigger_operator === "EQUALS") {
              shouldShowField = dependency.trigger_value.includes(
                String(controlValue)
              );
            } else if (dependency.trigger_operator === "NOTEQUALS") {
              shouldShowField = !dependency.trigger_value.includes(
                String(controlValue)
              );
            }
          }

          const fieldName = `fields.${field.id}`;
          const fieldValue = getValues(fieldName);

          if (!shouldShowField && fieldValue !== undefined) {
            setValue(fieldName, undefined, { shouldValidate: false });
          }
        }
      }
      if (field.form_field_dependency?.length > 0) {
        checkAndApplyDependency(field, currentFields);
      }

      if (field.copy_down_rule?.rule) {
        const copyRule = field.copy_down_rule;
        const copyFromFieldId = copyRule.copy_from_field_id;
        const copyToFieldName = `fields.${field.id}`;
        const sourceValue = currentFields[copyFromFieldId];
        const targetValue = getValues(copyToFieldName);

        if (copyRule.rule === validationKeyMap.copy_as_is) {
          if (
            !Object.prototype.hasOwnProperty.call(
              currentFields,
              copyFromFieldId
            )
          ) {
            return;
          }
          if (initializedWithDefault.current.has(field.id)) {
            initializedWithDefault.current.delete(field.id);
            return;
          }
          let effectiveSourceValue = sourceValue;
          if (
            isValueEmpty(sourceValue) &&
            !isValueEmpty(copyRule.copy_down_value)
          ) {
            effectiveSourceValue = copyRule.copy_down_value;
          }
          const normalizeForComparison = (value: any) => {
            if (isValueEmpty(value)) return null;
            const date = new Date(value);
            return !isNaN(date.getTime()) ? date.getTime() : value;
          };
          const normalizedSource = normalizeForComparison(effectiveSourceValue);
          const normalizedTarget = normalizeForComparison(targetValue);
          if (normalizedSource !== normalizedTarget) {
            setValue(copyToFieldName, effectiveSourceValue || null, {
              shouldValidate: true,
              shouldDirty: true,
            });
          }
        } else if (copyRule.rule === validationKeyMap.set_value) {
          if (initializedWithDefault.current.has(field.id)) {
            initializedWithDefault.current.delete(field.id);
            return;
          }

          const daysToAdd = copyRule.value;
          if (
            sourceValue &&
            !isNaN(new Date(sourceValue).getTime()) &&
            typeof daysToAdd === "number"
          ) {
            const sourceDate = new Date(sourceValue);
            const newTargetDate = new Date(sourceDate);
            newTargetDate.setDate(sourceDate.getDate() + daysToAdd);
            const currentTargetTimestamp =
              targetValue && !isNaN(new Date(targetValue).getTime())
                ? new Date(targetValue).getTime()
                : null;
            if (newTargetDate.getTime() !== currentTargetTimestamp) {
              setValue(copyToFieldName, newTargetDate, {
                shouldValidate: true,
                shouldDirty: true,
              });
            }
          }
        }
      }
    });

    if (isFirstRender.current) {
      isFirstRender.current = false;
    }
  }, [watchedValues, processedFields, getValues, setValue]);

  const getDropdownDefaultValue = (field: FieldDF): string => {
    const defaultValue = getFieldDefaultValue(field);
    const { options } = field;
    if (!defaultValue || !Array.isArray(options) || options.length === 0) {
      return "";
    }
    const defaultValueStr = String(defaultValue).trim().toLowerCase();
    const matchingOption = options.find((opt) => {
      const optStr = String(opt.name || opt.label)
        .trim()
        .toLowerCase();
      return optStr === defaultValueStr;
    });
    return matchingOption
      ? matchingOption.id || matchingOption.value
      : String(defaultValue);
  };

  useEffect(() => {
    if (!watchedValues.fields) return;
    const currentFields = watchedValues.fields;

    processedFields.forEach((field) => {
      const restriction = field.form_field_submission_restriction;
      if (
        !restriction ||
        !restriction.trigger_value?.length ||
        restriction.stop_type === "HARD_STOP"
      ) {
        return;
      }

      const currentValue = currentFields[field.id];
      const stringValue = currentValue ? String(currentValue) : "";
      const isMatch = restriction.trigger_value.includes(stringValue);

      let isRestricted = false;

      if (restriction.trigger_operator === "EQUALS") {
        isRestricted = isMatch;
      } else if (restriction.trigger_operator === "NOTEQUALS") {
        isRestricted = !isMatch;
      }

      if (isRestricted) {
        setSoftWarnings((prev) => ({
          ...prev,
          [field.id]: "Value is not allowed.",
        }));
      } else {
        setSoftWarnings((prev) => {
          if (!prev[field.id]) return prev;
          const copy = { ...prev };
          delete copy[field.id];
          return copy;
        });
      }
    });
  }, [watchedValues.fields, processedFields]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 no-scrollbar">
      {processedFields.map((field, index) => {
        let rules = getParsedValidationRulesFMR1DF(field);

        const restriction = field.form_field_submission_restriction;
        if (
          restriction &&
          restriction.stop_type === "HARD_STOP" &&
          restriction.trigger_value?.length
        ) {
          rules.validate = {
            ...(rules.validate || {}),
            submissionRestriction: (value: any) => {
              const stringValue = value ? String(value) : "";
              const isMatch = restriction.trigger_value.includes(stringValue);

              let isRestricted = false;

              if (restriction.trigger_operator === "EQUALS") {
                isRestricted = isMatch;
              } else if (restriction.trigger_operator === "NOTEQUALS") {
                isRestricted = !isMatch;
              }

              return !isRestricted || "Value is not allowed.";
            },
          };
        }

        if (field?.type === FieldMasterType.FILE_UPLOAD) {
          const hasExistingAttachments =
            Array.isArray(field.attachments) && field.attachments.length > 0;

          if (hasExistingAttachments) {
            rules = { ...rules, required: false };
            field.required = false;
          }
        }

        const fieldError = errors.fields?.[field.id];
        const fieldName = `fields.${field.id}`;
        const fieldDefaultValue = getFieldDefaultValue(field);
        const disabled = viewMode || rules.disabled || field.disabled;

        if (
          field.form_field_dependency &&
          field.form_field_dependency.length > 0
        ) {
          const [dependency] = field.form_field_dependency;
          const controlField = processedFields.find(
            (f) => f.id === dependency.control_field_id
          );
          if (controlField) {
            const controlValue = watchedValues.fields?.[controlField!.id];
            let shouldShowField = false;
            if (
              controlValue !== undefined &&
              controlValue !== null &&
              String(controlValue) !== ""
            ) {
              if (dependency.trigger_operator === "EQUALS") {
                shouldShowField = dependency.trigger_value.includes(
                  String(controlValue)
                );
              } else if (dependency.trigger_operator === "NOTEQUALS") {
                shouldShowField = !dependency.trigger_value.includes(
                  String(controlValue)
                );
              }
            }
            if (!shouldShowField) {
              return null;
            }
            if (shouldShowField && dependency.is_mandatory) {
              rules = { ...rules, required: "This field is required." };
            }
          } else {
            return null;
          }
        }

        const searchSelectOptions =
          field.options?.map((opt) => ({
            id: opt.id,
            value: opt.value,
            name: opt?.name || opt?.label,
            label: opt?.label,
          })) ?? [];

        return (
          <React.Fragment key={field.id || index}>
            <div
              ref={(el) => {
                if (fieldRefs?.current) {
                  fieldRefs.current[field.id] = el;
                }
              }}
              className={`w-full ${getColSpanClass(field.gridCols)}`}
            >
              <div className="flex items-center gap-1 mb-1">
                {field.type !== "checkbox" && field.type !== "section" && (
                  <Label htmlFor={field.id}>
                    {field.name || field.label}
                    {(field.required || rules.required) && (
                      <span className="text-red-500">*</span>
                    )}
                  </Label>
                )}
                {field.tooltip && (
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <span className="cursor-help">
                          <InfoIcon className="h-3 w-3 text-muted" />
                        </span>
                      </TooltipTrigger>
                      <TooltipContent side="right" sideOffset={5}>
                        <p>{field.tooltip}</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                )}
              </div>
              {field.type === "select" && field.options ? (
                <Controller
                  control={control}
                  name={fieldName}
                  defaultValue={getDropdownDefaultValue(field)}
                  rules={rules}
                  render={({ field: { onChange, value, onBlur } }) => (
                    <SearchSelect
                      disabled={disabled}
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
                  )}
                />
              ) : field.type === "textarea" ? (
                <Controller
                  name={fieldName}
                  control={control}
                  defaultValue={fieldDefaultValue}
                  rules={rules}
                  render={({
                    field: { onChange, onBlur, value, name, ref },
                  }) => (
                    <Textarea
                      placeholder={field.placeholder}
                      disabled={disabled}
                      onChange={onChange}
                      onBlur={onBlur}
                      value={value}
                      name={name}
                      ref={ref}
                    />
                  )}
                />
              ) : field.type === "multiSelect" ? (
                <Controller
                  control={control}
                  name={fieldName}
                  defaultValue={fieldDefaultValue}
                  rules={rules}
                  render={({ field: { onChange, value, onBlur, name } }) => (
                    <MultiSelect
                      options={searchSelectOptions}
                      selectedValues={Array.isArray(value) ? value : []}
                      onChange={onChange}
                      onBlur={onBlur}
                      name={name}
                      placeholder={field.placeholder}
                      maxDisplayValues={2}
                      disabled={disabled}
                    />
                  )}
                />
              ) : field.type === "date" ? (
                (() => {
                  let parsedRules: Record<string, any> = {};
                  try {
                    parsedRules =
                      typeof field.validation_rules === "string"
                        ? JSON.parse(field.validation_rules)
                        : field.validation_rules || {};
                  } catch {
                    parsedRules = {};
                  }
                  const disabledDates: Matcher[] = [];
                  const isValueEmpty = (val: any) =>
                    val === null || typeof val === "undefined" || val === "";
                  const today = new Date();
                  today.setHours(0, 0, 0, 0);
                  const tomorrow = new Date(today);
                  tomorrow.setDate(today.getDate() + 1);
                  const yesterday = new Date(today);
                  yesterday.setDate(today.getDate() - 1);
                  if (parsedRules.greater_than_today) {
                    disabledDates.push({ before: tomorrow });
                  } else if (parsedRules.lesser_than_today) {
                    disabledDates.push({ after: yesterday });
                  } else if (parsedRules.greater_than_or_equal_to_today) {
                    disabledDates.push({ before: today });
                  } else if (parsedRules.lesser_than_or_equal_to_today) {
                    disabledDates.push({ after: today });
                  } else if (parsedRules.current_date) {
                    disabledDates.push({ before: today }, { after: today });
                  }
                  if (
                    field.copy_down_rule &&
                    field.copy_down_rule.rule !== validationKeyMap.copy_as_is
                  ) {
                    const copyRule = field.copy_down_rule;
                    const copyFromFieldId = copyRule.copy_from_field_id;
                    let effectiveCopyFromValue =
                      watchedValues.fields?.[copyFromFieldId];
                    if (
                      isValueEmpty(effectiveCopyFromValue) &&
                      !isValueEmpty(copyRule.copy_down_value)
                    ) {
                      effectiveCopyFromValue = copyRule.copy_down_value;
                    }
                    if (
                      effectiveCopyFromValue &&
                      !isNaN(new Date(effectiveCopyFromValue).getTime())
                    ) {
                      const selectedDate = new Date(effectiveCopyFromValue);
                      selectedDate.setHours(0, 0, 0, 0);
                      let copydownMatcher: Matcher | undefined;
                      switch (copyRule.rule) {
                        case validationKeyMap.greater_than: {
                          const nextDay = new Date(selectedDate);
                          nextDay.setDate(selectedDate.getDate() + 1);
                          copydownMatcher = { before: nextDay };
                          break;
                        }
                        case validationKeyMap.less_than: {
                          const prevDay = new Date(selectedDate);
                          prevDay.setDate(selectedDate.getDate() - 1);
                          copydownMatcher = { after: prevDay };
                          break;
                        }
                        case validationKeyMap.greater_equal:
                          copydownMatcher = { before: selectedDate };
                          break;
                        case validationKeyMap.less_equal:
                          copydownMatcher = { after: selectedDate };
                          break;
                      }
                      if (copydownMatcher) {
                        disabledDates.push(copydownMatcher);
                      }
                    }
                  }
                  return (
                    <Controller
                      control={control}
                      name={fieldName}
                      defaultValue={fieldDefaultValue}
                      rules={rules}
                      render={({ field: { onChange, value } }) => {
                        return viewMode ? (
                          <div className="px-3 py-2 border rounded-md text-sm h-10 flex items-center">
                            {value ? format(new Date(value), "PPP") : "-"}
                          </div>
                        ) : (
                          <Popover
                            open={openPopovers[field.id] || false}
                            onOpenChange={(isOpen) =>
                              setOpenPopovers((prev) => ({
                                ...prev,
                                [field.id]: isOpen,
                              }))
                            }
                          >
                            <PopoverTrigger asChild>
                              <Button
                                variant={"outline"}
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
                                  <span>
                                    {field.placeholder || "Pick a date"}
                                  </span>
                                )}
                              </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0">
                              <Calendar
                                mode="single"
                                captionLayout="dropdown"
                                selected={value ? new Date(value) : undefined}
                                onSelect={(date) => {
                                  const normalized = date
                                    ? new Date(date).toISOString()
                                    : null;
                                  onChange(normalized);

                                  setOpenPopovers((prev) => ({
                                    ...prev,
                                    [field.id]: false,
                                  }));
                                }}
                                disabled={disabledDates}
                              />
                            </PopoverContent>
                          </Popover>
                        );
                      }}
                    />
                  );
                })()
              ) : field.type === "radio" ? (
                <Controller
                  control={control}
                  name={fieldName}
                  defaultValue={fieldDefaultValue}
                  rules={rules}
                  render={({ field: { onChange, value, name } }) => {
                    return viewMode ? (
                      <div className="px-3 py-2 border rounded-md text-sm h-10 flex items-center">
                        {(field.options || []).find(
                          (opt) => opt.value === value
                        )?.label || "-"}
                      </div>
                    ) : (
                      <RadioGroup
                        value={value}
                        onValueChange={onChange}
                        name={name}
                        className={cn(
                          "flex items-center space-x-2",
                          disabled && "opacity-60 pointer-events-none"
                        )}
                      >
                        {(field.options || []).map((option) => (
                          <div
                            key={option.value}
                            className="flex items-center space-x-2"
                          >
                            <RadioGroupItem
                              value={option.value}
                              id={`${field.id}-${option.value}`}
                              disabled={disabled}
                            />
                            <Label
                              htmlFor={`${field.id}-${option.value}`}
                              className="font-normal text-sm"
                            >
                              {option.label}
                            </Label>
                          </div>
                        ))}
                      </RadioGroup>
                    );
                  }}
                />
              ) : field.type === "checkbox" ? (
                <div>
                  <Controller
                    control={control}
                    name={field.name}
                    defaultValue={fieldDefaultValue ?? false}
                    rules={rules}
                    render={({ field: { onChange, value, ...restField } }) => (
                      <div className="flex gap-2">
                        <Checkbox
                          id={field.name}
                          checked={Boolean(value)}
                          onCheckedChange={onChange}
                          disabled={disabled}
                          {...restField}
                        />
                        <Label
                          htmlFor={field.name}
                          className="text-sm !leading-[15px] font-medium peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                        >
                          {field.label}
                        </Label>
                      </div>
                    )}
                  />
                </div>
              ) : field.type === "number" ? (
                <Controller
                  control={control}
                  name={fieldName}
                  rules={rules}
                  defaultValue={fieldDefaultValue}
                  render={({
                    field: { onChange, onBlur, value, name, ref },
                  }) => (
                    <Input
                      type="number"
                      placeholder={field.placeholder}
                      disabled={disabled}
                      value={value ?? null}
                      onChange={(e) => {
                        const inputValue = e.target.value;
                        onChange(inputValue);
                      }}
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
                  )}
                />
              ) : field?.type === FieldMasterType.ALPHA_NUMERIC ? (
                <Controller
                  name={fieldName}
                  control={control}
                  defaultValue={fieldDefaultValue}
                  rules={{
                    ...rules,
                    pattern: {
                      value: /^[a-zA-Z0-9]*$/,
                      message: "Only letters and numbers are allowed",
                    },
                  }}
                  render={({
                    field: { onChange, onBlur, value, name, ref },
                  }) => (
                    <Input
                      type={field?.type || FieldMasterType.ALPHA_NUMERIC}
                      placeholder={field.placeholder}
                      disabled={disabled}
                      value={value}
                      name={name}
                      ref={ref}
                      onBlur={onBlur}
                      onChange={onChange}
                    />
                  )}
                />
              ) : field?.type === FieldMasterType.FILE_UPLOAD ? (
                <Controller
                  name={fieldName}
                  control={control}
                  defaultValue={field.attachments || []}
                  rules={rules}
                  render={({ field: { onChange } }) => (
                    <div className="space-y-2">
                      <div className="border rounded-lg p-1 transition-colors">
                        <input
                          type="file"
                          multiple
                          disabled={disabled}
                          ref={(el) => {
                            if (el && fileInputRefs?.current) {
                              fileInputRefs.current[field.id] = el;
                            }
                          }}
                          className="w-full text-sm text-gray-500 file:mr-2 file:py-2 file:px-4 file:text-xs file:rounded-md file:border-0 file:text-sm file:bg-primary file:text-white hover:file:bg-primary/90"
                          onChange={(e) => {
                            const files = Array.from(e.target.files || []);

                            setUploadedFiles?.((prev) => ({
                              ...prev,
                              [field.id]: files,
                            }));

                            const updated = [
                              ...(field.attachments || []),
                              ...files.map((f) => ({
                                filename: f.name,
                              })),
                            ];
                            onChange(updated);
                          }}
                        />
                        {Array.isArray(field.attachments) &&
                          field.attachments.length > 0 && (
                            <div className="flex flex-wrap gap-2 mt-2">
                              {field.attachments.map((file) => (
                                <div
                                  key={file.id}
                                  className="flex items-center justify-between px-2 py-1 gap-4 border rounded-md bg-gray-50 text-muted-foreground"
                                >
                                  <div className="flex-1 truncate">
                                    <ExtraSmallText className="truncate">
                                      {file.filename}
                                    </ExtraSmallText>
                                  </div>
                                  <div className="flex gap-1 items-center">
                                    <DownloadButton
                                      size="xs"
                                      onClick={() =>
                                        handleDocumentDownload(
                                          file.key,
                                          file.filename,
                                          file.mimetype
                                        )
                                      }
                                    ></DownloadButton>
                                    <DeleteButton
                                      size="xs"
                                      onClick={async () => {
                                        const resp =
                                          await handleFormDocumentDelete(
                                            file.id
                                          );
                                        if (resp?.success) {
                                          onAttachmentDeleted?.(
                                            field.id,
                                            file.id
                                          );

                                          onDocumentDeleted?.();
                                        }
                                      }}
                                    />
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                      </div>
                    </div>
                  )}
                />
              ) : field?.type === "section" ? (
                <div
                  key={field.id}
                  className="lg:col-span-4 mb-2 border-b border-[#BED5FF]  text-primary py-2"
                >
                  <span>{field.name || field.label}</span>
                </div>
              ) : (
                <Controller
                  name={fieldName}
                  control={control}
                  defaultValue={fieldDefaultValue}
                  rules={rules}
                  render={({
                    field: { onChange, onBlur, value, name, ref },
                  }) => (
                    <Input
                      type={field.type || "text"}
                      placeholder={field.placeholder}
                      disabled={disabled}
                      onChange={onChange}
                      onBlur={onBlur}
                      value={value}
                      name={name}
                      ref={ref}
                    />
                  )}
                />
              )}
              {fieldError && (
                <p className="form-field-error-message flex items-center gap-1 text-red-500 text-xs mt-2 ml-1 capitalize">
                  {String(fieldError.message) || `This field is required`}
                </p>
              )}
              {!fieldError && softWarnings[field.id] && (
                <p className="flex items-center gap-1 text-muted-foreground text-xs mt-2 ml-1 capitalize">
                  {softWarnings[field.id]}
                </p>
              )}
            </div>
          </React.Fragment>
        );
      })}
    </div>
  );
};
