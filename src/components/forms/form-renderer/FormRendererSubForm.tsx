import React, { RefObject, useEffect, useMemo, useRef, useState } from "react";
import {
  Controller,
  FieldErrors,
  UseFormRegister,
  Control,
  UseFormSetValue,
  useWatch,
  UseFormSetError,
  UseFormClearErrors,
  useFormState,
} from "react-hook-form";
import { Label } from "@/components/ui/label";
import { getColSpanClass, handleError } from "@/utils/shared.utils";
import { FieldDF } from "@/data/interfaces/shared.interface";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { CalendarIcon, InfoIcon, X } from "lucide-react";
import { Calendar } from "@/components/ui/calendar";
import { format } from "date-fns";
import { getParsedValidationRulesFMR1DF } from "@/features/case-management/utils/create-case.utils";
import {
  handleFormDocumentDelete,
  renderUniqueError,
} from "@/utils/forms.utils";
import { FieldMasterType } from "@/data/enums/shared.enums";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { ExtraSmallText } from "@/components/ui/custom/typography";
import SearchSelect from "@/components/ui/custom/search-select";
import MultiSelect from "@/components/ui/MultiSelect";
import { Matcher } from "react-day-picker";
import { Textarea } from "@/components/ui/textarea-sanitize";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input-sanitize";
import { Checkbox } from "@/components/ui/checkbox";
import DownloadButton from "@/components/ui/custom/download-button";
import { handleDocumentDownload } from "@/features/case-management/utils/view-case.utils";
import DeleteButton from "@/components/ui/custom/delete-button";
import { SubFormFieldRenderer } from "./SubFormFieldRenderer";
import { toastApi } from "@/components/toast/ToastProvider";
import { StopType } from "@/data/enums/form-fields.enums";
import { postRequest } from "@/utils/api-functions";
import { useDebounce } from "@/utils/use-debounce";
import { VALIDATION_KEY_MAP } from "./config/fieldValidations";

interface FormRendererProps {
  fields: FieldDF[];
  register: UseFormRegister<any>;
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
  caseId?: string;
  setError?: UseFormSetError<any>;
  clearErrors?: UseFormClearErrors<any>;
  caseSystemId?: string;
}

export const FormRendererSubForm: React.FC<FormRendererProps> = ({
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
  caseId,
  setError,
  clearErrors,
  caseSystemId,
}) => {
  const [openPopovers, setOpenPopovers] = useState<{ [key: string]: boolean }>(
    {}
  );
  const initializedWithDefault = useRef(new Set());
  const isFirstRender = useRef(true);
  const hasProcessedInitialDefaults = useRef(false);
  const { dirtyFields } = useFormState({ control });
  const dependencyApplied = useRef(new Set<string>());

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
              copy_down_value: rule.copy_down_value ?? null,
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
      if (dependencyApplied.current.has(field.id)) return;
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
          shouldDirty: false,
          shouldTouch: false,
        });
      }
      dependencyApplied.current.add(field.id);
    }
  };

  const normalizeDateToString = (date: Date | string | null): string | null => {
    if (!date) return null;
    const d = new Date(date);
    if (isNaN(d.getTime())) return null;

    const tzOffset = d.getTimezoneOffset() * 60000;
    const localDate = new Date(d.getTime() - tzOffset);
    return localDate.toISOString().split("T")[0];
  };

  useEffect(() => {
    if (!getValues || !watchedValues.fields) {
      return;
    }

    if (!hasProcessedInitialDefaults.current) {
      processedFields.forEach((field) => {
        if (hasDefaultValue(field) && field.copy_down_rule?.rule) {
          initializedWithDefault.current.add(field.id);
        }
      });
      hasProcessedInitialDefaults.current = true;
    }

    const currentFields = watchedValues.fields;
    const isValueEmpty = (val: any) =>
      val === null || typeof val === "undefined" || val === "";

    processedFields.forEach((field) => {
      if (field.form_field_dependency?.length > 0) {
        checkAndApplyDependency(field, currentFields);
      }

      if (field.copy_down_rule?.rule) {
        const copyRule = field.copy_down_rule;
        const copyFromFieldId = copyRule.copy_from_field_id;
        const copyToFieldName = `fields.${field.id}`;
        const sourceValue = currentFields[copyFromFieldId];
        const targetValue = getValues(copyToFieldName);

        if (copyRule.rule === VALIDATION_KEY_MAP.copy_as_is) {
          const hasSourceField =
            currentFields &&
            Object.prototype.hasOwnProperty.call(
              currentFields,
              copyFromFieldId
            );
          const hasCopyDownValue = !isValueEmpty(copyRule.copy_down_value);

          if (!hasSourceField && !hasCopyDownValue) {
            return;
          }

          if (initializedWithDefault.current.has(field.id)) {
            initializedWithDefault.current.delete(field.id);
            return;
          }

          let effectiveSourceValue = sourceValue;

          if (isValueEmpty(sourceValue) && hasCopyDownValue) {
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
            const copyFromField = processedFields.find(
              (f) => f.id === copyFromFieldId
            );

            let valueToSet = effectiveSourceValue;
            if (copyFromField?.type === "date" && !isValueEmpty(sourceValue)) {
              valueToSet = normalizeDateToString(effectiveSourceValue);
            }
            const isDirty = dirtyFields.fields?.[field.id];
            if (!isDirty) {
              setValue(copyToFieldName, valueToSet || null, {
                shouldValidate: true,
                shouldDirty: false,
                shouldTouch: false,
              });
            }
          }
        } else if (copyRule.rule === VALIDATION_KEY_MAP.set_value) {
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
            const normalizedNewTargetString =
              normalizeDateToString(newTargetDate);
            if (normalizedNewTargetString !== targetValue) {
              setValue(copyToFieldName, normalizedNewTargetString, {
                shouldValidate: true,
                shouldDirty: false,
                shouldTouch: false,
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

  const [uniqueErrors, setUniqueErrors] = useState<Record<string, string>>({});
  const watchedFields = useWatch({
    control,
    name: "fields",
  });

  const debouncedValues = useDebounce(watchedFields, 500);

  const validateUniqueFields = processedFields.filter((f) => {
    try {
      const rules =
        typeof f.validation_rules === "string"
          ? JSON.parse(f.validation_rules)
          : f.validation_rules || {};

      return (
        rules.validate_unique === "SOFT_STOP" ||
        rules.validate_unique === "HARD_STOP"
      );
    } catch {
      return false;
    }
  });

  useEffect(() => {
    if (!debouncedValues) return;
    if (!caseId) return;

    validateUniqueFields.forEach(async (field) => {
      const rawValue = debouncedValues[field.id];
      const fieldName = `fields.${field.id}`;

      let rules: any = {};
      try {
        rules =
          typeof field.validation_rules === "string"
            ? JSON.parse(field.validation_rules)
            : field.validation_rules || {};
      } catch (e) {}

      const stopType = rules.validate_unique;

      if (!rawValue) {
        setUniqueErrors((prev) => ({ ...prev, [field.id]: "" }));
        if (clearErrors) clearErrors(fieldName);
        return;
      }

      try {
        const res = await postRequest("/form-submissions/validate-unique", {
          form_field_id: field.field_id,
          rawValue,
        });

        const caseNumbers = res?.data?.data || [];

        const filteredCaseNumbers = caseSystemId
          ? caseNumbers.filter((c: string) => c !== caseSystemId)
          : caseNumbers;

        const count = filteredCaseNumbers.length;
        const isValid = count === 0;

        if (!isValid) {
          const caseList = caseNumbers.join(", ");
          const countText = count === 1 ? "case" : "cases";
          const msg = `This value already exists in ${count} ${countText}: ${caseList}`;

          if (stopType === "HARD_STOP" && setError && clearErrors) {
            setError(fieldName, {
              type: "manual",
              message: msg,
            });
            setUniqueErrors((prev) => ({ ...prev, [field.id]: "" }));
          } else {
            if (stopType === "HARD_STOP" && !setError) {
              console.warn(
                `Field ${field.name} requested HARD_STOP but setError prop was not passed.`
              );
            }
            setUniqueErrors((prev) => ({ ...prev, [field.id]: msg }));
            if (clearErrors) clearErrors(fieldName);
          }
        } else {
          setUniqueErrors((prev) => ({ ...prev, [field.id]: "" }));
          if (clearErrors) clearErrors(fieldName);
        }
      } catch (error) {
        handleError(error);
      }
    });
  }, [debouncedValues, caseId, setError, clearErrors]);

  useEffect(() => {
    if (!fields || !setValue || !getValues || !dirtyFields) return;

    fields.forEach((field) => {
      if (!field.entity_value) return;

      const fieldName = `fields.${field.id}`;

      const isDirty = dirtyFields.fields?.[field.id];

      const currentVal = getValues(fieldName);
      const isEmpty =
        currentVal === null || currentVal === undefined || currentVal === "";

      if (isEmpty && !isDirty) {
        setValue(fieldName, field.entity_value, {
          shouldValidate: true,
          shouldDirty: false,
        });
      }
    });
  }, [fields, setValue, getValues, dirtyFields]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-3 no-scrollbar">
      {processedFields.map((field, index) => {
        if (field?.type === "subForm") {
          return (
            <SubFormFieldRenderer
              key={field.id || index}
              field={field}
              viewMode={viewMode}
            />
          );
        }

        let rules = getParsedValidationRulesFMR1DF(field);
        let parsedVR: any = {};
        try {
          parsedVR =
            typeof field.validation_rules === "string"
              ? JSON.parse(field.validation_rules)
              : field.validation_rules || {};
        } catch {
          parsedVR = {};
        }
        const highlight = parsedVR.highlight === true;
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
              data-field-id={field.id}
              ref={(el) => {
                if (fieldRefs?.current) {
                  fieldRefs.current[field.id] = el;
                }
              }}
              className={cn(
                "w-full transition-all",
                getColSpanClass(field.gridCols),
                highlight &&
                  "border-1 border-[#BED5FF] rounded-md shadow-sm p-2 pb-3"
              )}
            >
              <div className="flex items-center gap-1">
                {field.type !== "checkbox" && field.type !== "section" && (
                  <Label
                    htmlFor={field.id}
                    className={cn(highlight && "text-primary", "mb-[5px]")}
                  >
                    {" "}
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
                    field.copy_down_rule.rule !==
                      VALIDATION_KEY_MAP.copy_as_is &&
                    field.copy_down_rule.rule !==
                      VALIDATION_KEY_MAP.value_to_be_selected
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
                        case VALIDATION_KEY_MAP.greater_than: {
                          const nextDay = new Date(selectedDate);
                          nextDay.setDate(selectedDate.getDate() + 1);
                          copydownMatcher = { before: nextDay };
                          break;
                        }
                        case VALIDATION_KEY_MAP.less_than: {
                          const prevDay = new Date(selectedDate);
                          prevDay.setDate(selectedDate.getDate() - 1);
                          copydownMatcher = { after: prevDay };
                          break;
                        }
                        case VALIDATION_KEY_MAP.greater_equal:
                          copydownMatcher = { before: selectedDate };
                          break;
                        case VALIDATION_KEY_MAP.less_equal:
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
                          <div className="relative group">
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
                                    if (
                                      field.copy_down_rule?.rule ===
                                        VALIDATION_KEY_MAP.value_to_be_selected &&
                                      date
                                    ) {
                                      const copyRule = field.copy_down_rule;
                                      const daysValue =
                                        typeof copyRule.value === "number"
                                          ? copyRule.value
                                          : parseInt(
                                              String(copyRule.value),
                                              10
                                            );

                                      if (!isNaN(daysValue)) {
                                        const today = new Date();
                                        today.setHours(0, 0, 0, 0);

                                        const selectedDate = new Date(date);
                                        selectedDate.setHours(0, 0, 0, 0);

                                        if (daysValue > 0) {
                                          const maxDate = new Date(today);
                                          maxDate.setDate(
                                            today.getDate() + daysValue
                                          );

                                          if (selectedDate > maxDate) {
                                            const message = `Date is after the recommended limit of ${format(
                                              maxDate,
                                              "PPP"
                                            )}.`;

                                            if (
                                              copyRule.stop_type ===
                                              StopType.HARD_STOP
                                            ) {
                                              toastApi.error(message);
                                              return;
                                            } else {
                                              toastApi.warning(message);
                                            }
                                          }
                                        } else {
                                          const minDate = new Date(today);
                                          minDate.setDate(
                                            today.getDate() + daysValue
                                          );

                                          if (selectedDate < minDate) {
                                            const message = `Date is before the recommended limit of ${format(
                                              minDate,
                                              "PPP"
                                            )}.`;

                                            if (
                                              copyRule.stop_type ===
                                              StopType.HARD_STOP
                                            ) {
                                              toastApi.error(message);
                                              return;
                                            } else {
                                              toastApi.warning(message);
                                            }
                                          }
                                        }
                                      }
                                    }
                                    onChange(
                                      date ? normalizeDateToString(date) : null
                                    );
                                    setOpenPopovers((prev) => ({
                                      ...prev,
                                      [field.id]: false,
                                    }));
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
                                }}
                              >
                                <X size={14} />
                              </Button>
                            )}
                          </div>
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
                      <div className="flex items-center space-x-4 h-10">
                        {(field.options || []).map((option) => (
                          <div
                            key={option.value}
                            className="flex items-center space-x-2"
                          >
                            <Input
                              type="radio"
                              id={`${field.id}-${option.value}`}
                              name={name}
                              value={option.value}
                              checked={value === option.value}
                              onChange={() => onChange(option.value)}
                              className="h-4 w-4"
                              disabled={disabled}
                            />
                            <Label
                              htmlFor={`${field.id}-${option.value}`}
                              className="font-normal"
                            >
                              {option.label}
                            </Label>
                          </div>
                        ))}
                      </div>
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
                    <div className="relative group">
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
                      {!disabled && value && (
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
                    <div className="relative group">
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
                      {!disabled && value && (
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
                  className="lg:col-span-4 border-b border-[#BED5FF] text-primary py-1"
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
                    <div className="relative group">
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
                      {!disabled && value && (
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
                  )}
                />
              )}
              {fieldError && (
                <ExtraSmallText
                  className="form-field-error-message mt-2"
                  variant="error"
                >
                  {String(fieldError.message) || `This field is required`}
                </ExtraSmallText>
              )}

              {uniqueErrors[field.id] && !fieldError && (
                <div className="mt-2 text-xs">
                  {renderUniqueError(uniqueErrors[field.id])}
                </div>
              )}
            </div>
          </React.Fragment>
        );
      })}
    </div>
  );
};
