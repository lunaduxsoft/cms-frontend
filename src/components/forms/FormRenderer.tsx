import React from "react";
import {
  Controller,
  FieldErrors,
  UseFormRegister,
  Control,
} from "react-hook-form";
import { Label } from "@/components/ui/label";
import { getColSpanClass, sanitizeInput } from "@/utils/shared.utils";
import { Field } from "@/data/interfaces/shared.interface";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "../ui/button";
import { CalendarIcon, InfoIcon, X } from "lucide-react";
import { Calendar } from "@/components/ui/calendar";
import { format } from "date-fns";
import { getParsedValidationRulesFMR1 } from "@/features/case-management/utils/create-case.utils";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "../ui/tooltip";
import { Checkbox } from "../ui/checkbox";
import RichTextEditor from "../ui/custom/rich-text-editor";
import { cn } from "@/lib/utils";
import SearchSelect from "../ui/custom/search-select";
import { Input } from "../ui/input-sanitize";
import { Textarea } from "../ui/textarea-sanitize";
import FieldLabel from "../ui/custom/field-label";

interface FormRendererProps {
  fields: Field[];
  register: UseFormRegister<any>;
  control: Control<any>;
  errors: FieldErrors;
  getValues?: any;
  updateRowData?: any;
  viewMode?: boolean;
  truncate?: boolean;
}

export const FormRenderer: React.FC<FormRendererProps> = ({
  fields,
  control,
  errors,
  updateRowData,
  viewMode,
}) => {
  const [openPopovers, setOpenPopovers] = React.useState<{
    [key: string]: boolean;
  }>({});

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 no-scrollbar">
      {fields.map((field, index) => {
        const rules = getParsedValidationRulesFMR1(field);
        if (field.required && !rules.required) {
          rules.required = `${field.label} is required.`;
        }
        if (["textarea", "text", undefined].includes(field.type)) {
          rules.pattern = {
            value: /.*\S.*/,
            message: `${field.label} cannot be empty or contain only spaces`,
          };
        }

        const searchSelectOptions =
          field.options?.map((opt) => ({
            id: opt.id,
            value: opt.value,
            name: opt?.name || opt?.label,
            label: opt?.label,
          })) ?? [];
        const showLabelStar = field.required || rules.required;
        return (
          <React.Fragment key={field.name || index}>
            <div className={`w-full ${getColSpanClass(field.gridCols)}`}>
              <div className="flex items-center gap-1">
                {field.type !== "checkbox" && (
                  <FieldLabel htmlFor={field.id} showStar={showLabelStar}>
                    {field.label}
                  </FieldLabel>
                )}
                {field.tooltip && (
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <span className="cursor-help">
                          <InfoIcon className="h-4 w-4 text-gray-400" />
                        </span>
                      </TooltipTrigger>
                      <TooltipContent side="right" sideOffset={5}>
                        <p>{field.tooltip}</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                )}
              </div>

              {field.type === "select" ? (
                <Controller
                  control={control}
                  name={field.name}
                  rules={rules}
                  render={({ field: { onChange, value } }) => (
                    <SearchSelect
                      options={searchSelectOptions}
                      value={value || ""}
                      onValueChange={onChange}
                      placeholder={field.placeholder || "Select an option..."}
                      search={true}
                      disabled={viewMode || field.disabled}
                    />
                  )}
                />
              ) : field.type === "multiSelect" ? (
                <Controller
                  control={control}
                  name={field.name}
                  rules={rules}
                  render={({ field: { onChange, value } }) => (
                    <SearchSelect
                      options={searchSelectOptions}
                      value={Array.isArray(value) ? value : []}
                      onValueChange={onChange}
                      placeholder={field.placeholder || "Select options..."}
                      multi={true}
                      search={true}
                      allowSelectAll={true}
                      disabled={viewMode || field.disabled}
                    />
                  )}
                />
              ) : field.type === "textarea" ? (
                <Controller
                  control={control}
                  name={field.name}
                  rules={rules}
                  render={({ field: { onChange, value } }) => {
                    return (
                      <Textarea
                        placeholder={field.placeholder}
                        disabled={viewMode || field.disabled}
                        value={value ?? ""}
                        onChange={(e) => {
                          const sanitized = sanitizeInput(e.target.value);
                          onChange(sanitized);
                        }}
                      />
                    );
                  }}
                />
              ) : field.type === "date" ? (
                <Controller
                  control={control}
                  name={field.name}
                  rules={rules}
                  render={({ field: { onChange, value } }) => {
                    return viewMode || field.disabled ? (
                      <div className="px-3 py-2 border rounded-md text-sm h-10 flex items-center">
                        {value ? format(new Date(value), "PPP") : "-"}
                      </div>
                    ) : (
                      <div className="relative group">
                        <Popover
                          open={openPopovers[field.name] || false}
                          onOpenChange={(isOpen) =>
                            setOpenPopovers((prev) => ({
                              ...prev,
                              [field.name]: isOpen,
                            }))
                          }
                        >
                          <PopoverTrigger asChild>
                            <Button
                              variant={"outline"}
                              disabled={viewMode || field.disabled}
                              className={cn(
                                "w-full justify-start text-left font-normal h-10",
                                !value && "text-muted-foreground"
                              )}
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
                                onChange(date);
                                setOpenPopovers((prev) => ({
                                  ...prev,
                                  [field.name]: false,
                                }));
                              }}
                              initialFocus
                            />
                          </PopoverContent>
                        </Popover>
                        {!field.disabled && value && (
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
              ) : field.type === "checkbox" ? (
                <div>
                  <Controller
                    control={control}
                    name={field.name}
                    defaultValue={
                      field.defaultValue ?? updateRowData?.[field.name] ?? false
                    }
                    rules={rules}
                    render={({ field: { onChange, value, ...restField } }) => (
                      <div className="flex gap-2">
                        <Checkbox
                          id={field.name}
                          checked={Boolean(value)}
                          onCheckedChange={onChange}
                          disabled={viewMode || field.disabled}
                          {...restField}
                        />
                        <Label htmlFor={field.name}>{field.label}</Label>
                      </div>
                    )}
                  />
                </div>
              ) : field.type === "number" ? (
                <Controller
                  control={control}
                  name={field.name}
                  rules={rules}
                  render={({
                    field: { onChange, onBlur, value, name, ref },
                  }) => (
                    <div className="relative group">
                      <Input
                        type="text"
                        placeholder={field.placeholder}
                        disabled={viewMode || field.disabled}
                        value={value || ""}
                        onChange={(e) => {
                          const sanitized = sanitizeInput(
                            e.target.value,
                            field.type
                          );
                          onChange(sanitized);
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
                  )}
                />
              ) : field.type === "richtext" ? (
                <div>
                  <Controller
                    name={field.name}
                    control={control}
                    rules={rules}
                    render={({ field: { onChange, value } }) => (
                      <div className="space-y-2">
                        <RichTextEditor
                          value={value || ""}
                          onChange={onChange}
                          placeholder={field.placeholder}
                          placeholders={field.placeholders}
                          onPlaceholderInsert={field.onPlaceholderInsert}
                          disabled={viewMode || field.disabled}
                          className="min-h-[200px]"
                        />
                      </div>
                    )}
                  />
                </div>
              ) : (
                <Controller
                  control={control}
                  name={field.name}
                  rules={rules}
                  render={({ field: { onChange, value, onBlur } }) => {
                    return (
                      <div className="relative group">
                        <Input
                          type={field.type}
                          placeholder={field.placeholder}
                          disabled={viewMode || field.disabled}
                          value={value || ""}
                          onChange={(e) => {
                            const sanitized = sanitizeInput(e.target.value);
                            onChange(sanitized);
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
                    );
                  }}
                />
              )}

              {errors[field.name] && (
                <p className="flex items-center gap-1 text-red-500 text-xs mt-2 ml-1 capitalize">
                  {String(errors[field.name]?.message) ||
                    `This field is required`}
                </p>
              )}
            </div>
          </React.Fragment>
        );
      })}
    </div>
  );
};
