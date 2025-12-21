/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useMemo, useEffect, useState, useCallback } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Plus, X, CalendarIcon } from "lucide-react";
import MultiSelect, { Option } from "@/components/ui/MultiSelect";
import { RulesLogicalOperator } from "@/data/enums/workflows.enums";
import {
  AnalyticsDBFields,
  AnalyticsDBFieldsLabels,
  AnalyticsGroupingColumnType,
} from "@/data/enums/analytics.enums";
import { WorkflowRule } from "@/data/interfaces/workflow.interface";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { DateRange } from "react-day-picker";
import { DateRangePicker } from "@/components/ui/custom/date-range-picker";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "@/store/store";
import { useGetEntityLevelsQuery } from "@/store/workspace_settings/automation/entity-hierarchy/entityLevelApiSlice";
import { useGetAllProductTypesQuery } from "@/store/workspace_settings/customisation/productTypesSlice";
import { useGetAllDepartmentGroupsQuery } from "@/store/workspace_settings/team/departmentGroupSlice";
import { fetchMasterDataUnpaginated } from "@/store/workspace_settings/customisation/masterListSlice";
import { getRequest } from "@/utils/api-functions";

interface FieldOption {
  value: string;
  label: string;
  type: string;
  columnType: AnalyticsGroupingColumnType;
  values?: Array<{ id: string; name: string; is_active?: boolean }>;
}

interface CriteriaFilterBuilderProps {
  rules: WorkflowRule[];
  onChange: (newRules: WorkflowRule[]) => void;
  disabled?: boolean;
  variant?: "default" | "report";
}

const CriteriaFilterBuilder: React.FC<CriteriaFilterBuilderProps> = ({
  rules,
  onChange,
  disabled = false,
  variant = "default",
}) => {
  const dispatch = useDispatch<AppDispatch>();
  const masterListData = useSelector(
    (state: RootState) => state.masterList.data
  );

  const { data: entityLevelsResponse } = useGetEntityLevelsQuery();
  const { data: productTypesResponse } = useGetAllProductTypesQuery();
  const { data: departmentGroupsResponse } = useGetAllDepartmentGroupsQuery();

  const [entityHierarchyOptions, setEntityHierarchyOptions] = useState<
    Record<string, Array<{ id: string; name: string }>>
  >({});

  useEffect(() => {
    dispatch(fetchMasterDataUnpaginated({ key: "IncidentCategorization" }));
    dispatch(fetchMasterDataUnpaginated({ key: "CaseStatus" }));
    dispatch(fetchMasterDataUnpaginated({ key: "SubStatus" }));
  }, [dispatch]);

  // Fetch entity hierarchy options for entity mapping fields
  const fetchEntityHierarchyOptions = useCallback(
    async (levelId: string) => {
      if (entityHierarchyOptions[levelId]) {
        return; // Already fetched
      }

      try {
        const response = await getRequest(`/entity/dropdown/${levelId}`);
        if (response.success && response.data?.data) {
          const options = response.data.data.map((entity: any) => ({
            id: entity.id,
            name: entity.name,
          }));
          setEntityHierarchyOptions((prev) => ({
            ...prev,
            [levelId]: options,
          }));
        } else {
          setEntityHierarchyOptions((prev) => ({
            ...prev,
            [levelId]: [],
          }));
        }
      } catch (error) {
        console.error(`Failed to fetch entities for level ${levelId}:`, error);
        setEntityHierarchyOptions((prev) => ({
          ...prev,
          [levelId]: [],
        }));
      }
    },
    [entityHierarchyOptions]
  );

  const fieldOptions = useMemo((): FieldOption[] => {
    const options: FieldOption[] = [];

    if (productTypesResponse?.data) {
      options.push({
        value: AnalyticsDBFields.product_type_id,
        label: AnalyticsDBFieldsLabels[AnalyticsDBFields.product_type_id],
        type: "DROPDOWN_SINGLE",
        columnType: AnalyticsGroupingColumnType.STATIC,
        values: productTypesResponse.data.map((p) => ({
          id: p.id,
          name: p.name,
          is_active: p.is_active,
        })),
      });
    }

    if (departmentGroupsResponse?.data) {
      options.push({
        value: AnalyticsDBFields.assigned_group_id,
        label: AnalyticsDBFieldsLabels[AnalyticsDBFields.assigned_group_id],
        type: "DROPDOWN_SINGLE",
        columnType: AnalyticsGroupingColumnType.STATIC,
        values: departmentGroupsResponse.data.map((d) => ({
          id: d.id,
          name: d.name,
          is_active: d.is_active,
        })),
      });
    }

    if (masterListData.IncidentCategorization?.length > 0) {
      options.push({
        value: AnalyticsDBFields.incident_categorization_id,
        label:
          AnalyticsDBFieldsLabels[AnalyticsDBFields.incident_categorization_id],
        type: "DROPDOWN_SINGLE",
        columnType: AnalyticsGroupingColumnType.STATIC,
        values: masterListData.IncidentCategorization.map((ic) => ({
          id: ic.id,
          name: ic.name,
          is_active: ic.is_active,
        })),
      });
    }

    options.push({
      value: AnalyticsDBFields.is_active,
      label: AnalyticsDBFieldsLabels[AnalyticsDBFields.is_active],
      type: "DROPDOWN_SINGLE",
      columnType: AnalyticsGroupingColumnType.STATIC,
      values: [
        { id: "true", name: "Pending" },
        { id: "false", name: "Closed" },
      ],
    });

    if (masterListData.CaseStatus?.length > 0) {
      options.push({
        value: AnalyticsDBFields.case_status_id,
        label: AnalyticsDBFieldsLabels[AnalyticsDBFields.case_status_id],
        type: "DROPDOWN_SINGLE",
        columnType: AnalyticsGroupingColumnType.STATIC,
        values: masterListData.CaseStatus.map((cs) => ({
          id: cs.id,
          name: cs.name,
          is_active: cs.is_active,
        })),
      });
    }

    if (masterListData.SubStatus?.length > 0) {
      options.push({
        value: AnalyticsDBFields.case_sub_status_id,
        label: AnalyticsDBFieldsLabels[AnalyticsDBFields.case_sub_status_id],
        type: "DROPDOWN_SINGLE",
        columnType: AnalyticsGroupingColumnType.STATIC,
        values: masterListData.SubStatus.map((ss) => ({
          id: ss.id,
          name: ss.name,
          is_active: ss.is_active,
        })),
      });
    }

    options.push(
      {
        value: AnalyticsDBFields.created_at,
        label: AnalyticsDBFieldsLabels[AnalyticsDBFields.created_at],
        type: "DATE",
        columnType: AnalyticsGroupingColumnType.STATIC,
      },
      {
        value: AnalyticsDBFields.updated_at,
        label: AnalyticsDBFieldsLabels[AnalyticsDBFields.updated_at],
        type: "DATE",
        columnType: AnalyticsGroupingColumnType.STATIC,
      }
    );

    if (entityLevelsResponse?.data) {
      entityLevelsResponse.data
        .filter((level) => level.is_active)
        .sort((a, b) => a.level_hierarchy - b.level_hierarchy)
        .forEach((level) => {
          const levelKey = level.level_hierarchy.toString();
          const entityOptions = entityHierarchyOptions[levelKey] || [];

          options.push({
            value: `level_${level.level_hierarchy}`,
            label: level.name,
            type: "DROPDOWN_SINGLE",
            columnType: AnalyticsGroupingColumnType.ENTITY_MAPPING,
            values: entityOptions.map((entity) => ({
              id: entity.id,
              name: entity.name,
              is_active: true,
            })),
          });
        });
    }

    return options;
  }, [
    productTypesResponse,
    departmentGroupsResponse,
    masterListData,
    entityLevelsResponse,
    entityHierarchyOptions,
  ]);

  const getOperatorOptions = (fieldType: string) => {
    const baseOperators = [
      { value: "EQUALS", label: "Equals" },
      { value: "NOT_EQUALS", label: "Not Equals" },
    ];

    if (fieldType === "DATE") {
      return [
        ...baseOperators,
        { value: "GREATER_THAN", label: "Greater Than" },
        { value: "LESS_THAN", label: "Less Than" },
        //{ value: "BETWEEN", label: "Between" },
        { value: "TODAY", label: "Today" },
        { value: "YESTERDAY", label: "Yesterday" },
        { value: "TILL_TODAY", label: "Till Today" },
        { value: "TILL_YESTERDAY", label: "Till Yesterday" },
        { value: "THIS_WEEK", label: "This Week" },
        { value: "LAST_WEEK", label: "Last Week" },
        { value: "THIS_MONTH", label: "This Month" },
        { value: "LAST_MONTH", label: "Last Month" },
        { value: "BETWEEN", label: "Between" },
        { value: "NOT_BETWEEN", label: "Not Between" },
        // { value: "LAST_MONTH", label: "Last Month" },
        // { value: "LAST_WEEK", label: "Last Week" },
        // { value: "THIS_WEEK", label: "This Week" },
        // { value: "THIS_MONTH", label: "This Month" },
      ];
    }

    if (fieldType.includes("DROPDOWN")) {
      return [
        ...baseOperators,
        { value: "IS_ANY_OF", label: "In" },
        { value: "IS_NOT_ANY_OF", label: "Not In" },
      ];
    }

    if (fieldType === "NUMBER") {
      return [
        ...baseOperators,
        { value: "GREATER_THAN", label: "Greater Than" },
        { value: "LESS_THAN", label: "Less Than" },
        { value: "BETWEEN", label: "Between" },
      ];
    }

    if (fieldType === "TEXTAREA") {
      return [
        ...baseOperators,
        { value: "CONTAINS", label: "Contains" },
        { value: "NOT_CONTAINS", label: "Not Contains" },
      ];
    }

    return [
      ...baseOperators,
      { value: "CONTAINS", label: "Contains" },
      { value: "NOT_CONTAINS", label: "Not Contains" },
      { value: "STARTS_WITH", label: "Starts With" },
      { value: "ENDS_WITH", label: "Ends With" },
    ];
  };

  const addRule = () => {
    const newSequence =
      rules.length > 0
        ? Math.max(...rules.map((r) => r.sequence_order)) + 1
        : 1;

    const newRule: WorkflowRule = {
      id: crypto.randomUUID(),
      sequence_order: newSequence,
      logical_operator:
        rules.length === 0
          ? RulesLogicalOperator.WHEN
          : RulesLogicalOperator.AND,
      rule_type: "STATIC", // Default, will be updated based on field selection
      column_name: "",
      column_id: "",
      operator: "EQUALS",
      values: [],
      selected_values_display: [],
    };
    onChange([...rules, newRule]);
  };

  const removeRule = (index: number) => {
    const updatedRules = rules
      .filter((_, i) => i !== index)
      .map((rule, i) => ({
        ...rule,
        sequence_order: i + 1,
        logical_operator:
          i === 0
            ? RulesLogicalOperator.WHEN
            : rule.logical_operator === RulesLogicalOperator.WHEN
            ? RulesLogicalOperator.AND
            : rule.logical_operator,
      }));
    onChange(updatedRules);
  };

  const updateRule = (index: number, updates: Partial<WorkflowRule>) => {
    const newRules = [...rules];
    newRules[index] = { ...newRules[index], ...updates };

    // Clear values when field or operator changes
    if (
      updates.column_name !== undefined ||
      updates.column_id !== undefined ||
      updates.operator !== undefined
    ) {
      if (updates.values === undefined) {
        newRules[index].values = [];
        newRules[index].selected_values_display = [];
      }
    }

    onChange(newRules);
  };

  const handleFieldChange = (index: number, fieldValue: string) => {
    const selectedField = fieldOptions.find((f) => f.value === fieldValue);
    if (!selectedField) return;

    const updates: Partial<WorkflowRule> = {
      operator: "EQUALS",
      values: [],
      selected_values_display: [],
    };

    // Set rule_type and column fields based on columnType
    if (selectedField.columnType === AnalyticsGroupingColumnType.STATIC) {
      updates.rule_type = "STATIC";
      updates.column_name = fieldValue;
      updates.column_id = "";
    } else if (
      selectedField.columnType === AnalyticsGroupingColumnType.ENTITY_MAPPING
    ) {
      updates.rule_type = "ENTITY_MAPPING";
      updates.column_name = "";
      updates.column_id = fieldValue.replace("level_", "");

      // Fetch entity options for this level
      fetchEntityHierarchyOptions(updates.column_id);
    }

    updateRule(index, updates);
  };

  const renderValueInput = (rule: WorkflowRule, index: number) => {
    const selectedField = fieldOptions.find((f) => {
      if (rule.rule_type === "STATIC") {
        return f.value === rule.column_name;
      } else if (rule.rule_type === "ENTITY_MAPPING") {
        return f.value === `level_${rule.column_id}`;
      }
      return false;
    });

    if (!selectedField) {
      return (
        <Input disabled placeholder="Select a field first" className="flex-1" />
      );
    }

    const fieldType = selectedField.type;
    const operator = rule.operator;

    // if (fieldType === "DATE") {
    //   if (operator === "LAST_MONTH") {
    //     // Clear values if user previously selected a date
    //     if (rule.values?.length) {
    //       updateRule(index, { values: [] });
    //     }

    //     return null; // 👈 NOTHING SHOWN IN UI
    //   }
    //   if (operator === "BETWEEN") {
    //     const range: DateRange | undefined =
    //       rule.values && (rule.values[0] || rule.values[1])
    //         ? {
    //             from: rule.values[0] ? new Date(rule.values[0]) : undefined,
    //             to: rule.values[1] ? new Date(rule.values[1]) : undefined,
    //           }
    //         : undefined;

    //     return (
    //       <div className="w-full">
    //         <DateRangePicker
    //           date={range}
    //           buttonClassName={
    //             variant === "report"
    //               ? "w-full py-4.5 justify-center text-left font-normal"
    //               : undefined
    //           }
    //           onApply={(selected) => {
    //             if (!selected) {
    //               updateRule(index, { values: [] });
    //               return;
    //             }
    //             const fromIso = selected.from
    //               ? selected.from.toISOString()
    //               : undefined;
    //             const toIso = selected.to
    //               ? selected.to.toISOString()
    //               : undefined;
    //             updateRule(index, {
    //               values: [fromIso, toIso].filter(Boolean) as string[],
    //             });
    //           }}
    //         />
    //       </div>
    //     );
    //   } else {
    //     const selectedDate = rule.values[0]
    //       ? new Date(rule.values[0])
    //       : undefined;
    //     return (
    //       <Popover>
    //         <PopoverTrigger asChild>
    //           <Button
    //             variant={"outline"}
    //             className={cn(
    //               "w-full justify-start text-left font-normal h-10",
    //               variant === "report" && "bg-white",
    //               !selectedDate && "text-muted-foreground"
    //             )}
    //           >
    //             <CalendarIcon className="mr-2 h-4 w-4" />
    //             {selectedDate ? (
    //               format(selectedDate, "PPP")
    //             ) : (
    //               <span>{"Pick a date"}</span>
    //             )}
    //           </Button>
    //         </PopoverTrigger>
    //         <PopoverContent className="w-auto p-0">
    //           <Calendar
    //             mode="single"
    //             captionLayout="dropdown"
    //             selected={selectedDate}
    //             onSelect={(date) => {
    //               if (date) {
    //                 updateRule(index, { values: [date.toISOString()] });
    //               }
    //             }}
    //             initialFocus
    //           />
    //         </PopoverContent>
    //       </Popover>
    //     );
    //   }
    // }
    const isNoValueOperator = (operator?: string) =>
      [
        "LAST_WEEK",
        "THIS_WEEK",
        "LAST_MONTH",
        "THIS_MONTH",
        "TODAY",
        "YESTERDAY",
        "TILL_TODAY",
        "TILL_YESTERDAY",
      ].includes(operator ?? "");

    if (fieldType === "DATE") {
      //  NO INPUT REQUIRED FOR LAST_MONTH

      if (isNoValueOperator(operator)) {
        if (rule.values?.length) {
          updateRule(index, { values: [] });
        }

        return null;
      }

      if (operator === "BETWEEN" || operator === "NOT_BETWEEN") {
        const range: DateRange | undefined =
          rule.values && (rule.values[0] || rule.values[1])
            ? {
                from: rule.values[0] ? new Date(rule.values[0]) : undefined,
                to: rule.values[1] ? new Date(rule.values[1]) : undefined,
              }
            : undefined;

        return (
          <div className="w-full">
            <DateRangePicker
              date={range}
              onApply={(selected) => {
                if (!selected) {
                  updateRule(index, { values: [] });
                  return;
                }
                updateRule(index, {
                  values: [
                    selected.from?.toISOString(),
                    selected.to?.toISOString(),
                  ].filter(Boolean) as string[],
                });
              }}
            />
          </div>
        );
      }

      // 🔹 Default: Single date picker
      const selectedDate = rule.values[0]
        ? new Date(rule.values[0])
        : undefined;

      return (
        <Popover>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              className={cn(
                "w-full justify-start text-left font-normal h-10",
                !selectedDate && "text-muted-foreground"
              )}
            >
              <CalendarIcon className="mr-2 h-4 w-4" />
              {selectedDate ? format(selectedDate, "PPP") : "Pick a date"}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0">
            <Calendar
              mode="single"
              selected={selectedDate}
              onSelect={(date) => {
                if (date) {
                  updateRule(index, { values: [date.toISOString()] });
                }
              }}
              initialFocus
            />
          </PopoverContent>
        </Popover>
      );
    }

    if (fieldType?.includes("DROPDOWN") && selectedField?.values) {
      const options: Option[] = selectedField?.values
        .filter((v) => v.is_active !== false)
        .map((v) => ({
          label: v.name,
          value: v.id,
        }));

      if (operator === "IS_ANY_OF" || operator === "IS_NOT_ANY_OF") {
        return (
          <MultiSelect
            options={options}
            selectedValues={rule.values}
            onChange={(values) => {
              const selectedOptions = options.filter((opt) =>
                values.includes(opt.value)
              );
              updateRule(index, {
                values,
                selected_values_display: selectedOptions.map((opt) => ({
                  id: opt.value,
                  name: opt.label,
                })),
              });
            }}
            placeholder="Select values..."
          />
        );
      } else {
        return (
          <Select
            value={rule.values[0] || ""}
            onValueChange={(value) => {
              const selectedOption = options.find((opt) => opt.value === value);
              updateRule(index, {
                values: [value],
                selected_values_display: selectedOption
                  ? [{ id: selectedOption.value, name: selectedOption.label }]
                  : [],
              });
            }}
          >
            <SelectTrigger className={cn(variant === "report" && "bg-white")}>
              <SelectValue placeholder="Select value..." />
            </SelectTrigger>
            <SelectContent>
              {options.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        );
      }
    }

    // Handle textarea fields
    if (fieldType === "TEXTAREA") {
      return (
        <Textarea
          placeholder="Enter text..."
          value={rule.values[0] || ""}
          onChange={(e) => {
            updateRule(index, { values: [e.target.value] });
          }}
          className="min-h-[80px]"
        />
      );
    }

    // Default text/number input
    if (operator === "BETWEEN") {
      return (
        <div className="flex gap-2">
          <Input
            type={fieldType === "NUMBER" ? "number" : "text"}
            placeholder="From"
            value={rule.values[0] || ""}
            onChange={(e) => {
              const newValues = [...rule.values];
              newValues[0] = e.target.value;
              updateRule(index, { values: newValues });
            }}
          />
          <Input
            type={fieldType === "NUMBER" ? "number" : "text"}
            placeholder="To"
            value={rule.values[1] || ""}
            onChange={(e) => {
              const newValues = [...rule.values];
              newValues[1] = e.target.value;
              updateRule(index, { values: newValues });
            }}
          />
        </div>
      );
    }

    return (
      <Input
        type={fieldType === "NUMBER" ? "number" : "text"}
        placeholder="Enter value..."
        value={rule.values[0] || ""}
        onChange={(e) => {
          updateRule(index, { values: [e.target.value] });
        }}
        className={cn(variant === "report" && "bg-white")}
      />
    );
  };

  return (
    <div className="space-y-3">
      {rules.map((rule, index) => (
        <div key={index} className="flex items-center gap-2 flex-wrap">
          <span className="text-sm font-medium w-8 text-center shrink-0 basis-8">
            {index + 1}
          </span>

          <div className="basis-[120px] shrink-0">
            <Select
              value={rule.logical_operator}
              onValueChange={(value) =>
                updateRule(index, { logical_operator: value })
              }
              disabled={index === 0 || disabled}
            >
              <SelectTrigger className="w-full overflow-hidden whitespace-nowrap truncate">
                <SelectValue placeholder="Logic" />
              </SelectTrigger>
              <SelectContent>
                {index > 0 && (
                  <>
                    <SelectItem value={RulesLogicalOperator.AND}>
                      AND
                    </SelectItem>
                    <SelectItem value={RulesLogicalOperator.OR}>OR</SelectItem>
                  </>
                )}
                {index === 0 && (
                  <SelectItem value={RulesLogicalOperator.WHEN}>
                    WHEN
                  </SelectItem>
                )}
              </SelectContent>
            </Select>
          </div>

          <div className="basis-[150px] shrink-0">
            <Select
              value={
                rule.rule_type === "STATIC"
                  ? rule.column_name
                  : rule.rule_type === "ENTITY_MAPPING"
                  ? `level_${rule.column_id}`
                  : ""
              }
              onValueChange={(value) => handleFieldChange(index, value)}
              disabled={disabled}
            >
              <SelectTrigger
                className={cn(
                  "w-full overflow-hidden whitespace-nowrap truncate",
                  variant === "report" && "bg-white"
                )}
              >
                <SelectValue placeholder="Field" />
              </SelectTrigger>
              <SelectContent>
                <div className="px-2 py-1.5 text-sm font-semibold text-gray-700 bg-gray-50">
                  Standard Fields
                </div>
                {fieldOptions
                  .filter(
                    (f) => f.columnType === AnalyticsGroupingColumnType.STATIC
                  )
                  .map((field) => (
                    <SelectItem key={field.value} value={field.value}>
                      {field.label}
                    </SelectItem>
                  ))}

                {fieldOptions.some(
                  (f) =>
                    f.columnType === AnalyticsGroupingColumnType.ENTITY_MAPPING
                ) && (
                  <>
                    <div className="px-2 py-1.5 text-sm font-semibold text-gray-700 bg-gray-50 border-t">
                      Entity Hierarchy
                    </div>
                    {fieldOptions
                      .filter(
                        (f) =>
                          f.columnType ===
                          AnalyticsGroupingColumnType.ENTITY_MAPPING
                      )
                      .map((field) => (
                        <SelectItem key={field.value} value={field.value}>
                          {field.label}
                        </SelectItem>
                      ))}
                  </>
                )}
              </SelectContent>
            </Select>
          </div>

          <div className="basis-[130px] shrink-0">
            <Select
              value={rule.operator}
              onValueChange={(value) =>
                updateRule(index, { operator: value, values: [] })
              }
              disabled={disabled}
            >
              <SelectTrigger
                className={cn(
                  "w-full overflow-hidden whitespace-nowrap truncate",
                  variant === "report" && "bg-white"
                )}
              >
                <SelectValue placeholder="Operator" />
              </SelectTrigger>
              <SelectContent>
                {getOperatorOptions(
                  fieldOptions.find(
                    (f) =>
                      f.value === rule.column_name ||
                      f.value === rule.column_id ||
                      f.value === `level_${rule.column_id}`
                  )?.type || "TEXT"
                ).map((op) => (
                  <SelectItem key={op.value} value={op.value}>
                    {op.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex-1 min-w-[200px]">
            {renderValueInput(rule, index)}
          </div>

          <div className="shrink-0">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => removeRule(index)}
              className="text-muted hover:text-red-700 h-9 w-9"
              disabled={disabled}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>
      ))}
      {!disabled && (
        <div>
          <Button
            variant="link"
            className="text-blue-600 p-0 h-auto"
            onClick={addRule}
            type="button"
            disabled={fieldOptions.length === 0}
          >
            <Plus className="h-4 w-4 mr-1" />
            Add Triggers
          </Button>
        </div>
      )}
    </div>
  );
};

export default CriteriaFilterBuilder;
