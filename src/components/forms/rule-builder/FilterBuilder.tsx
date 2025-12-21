import React, { useMemo } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, X, CalendarIcon } from "lucide-react";
import MultiSelect, { Option } from "@/components/ui/MultiSelect";
import {
  RulesLogicalOperator,
} from "@/data/enums/workflows.enums";
import { WorkflowRule } from "@/data/interfaces/workflow.interface";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { FilterMetadata } from "@/data/interfaces/report.interface";

interface FilterBuilderProps {
  rules: WorkflowRule[];
  onChange: (newRules: WorkflowRule[]) => void;
  filterMetadata: FilterMetadata[];
}

const FilterBuilder: React.FC<FilterBuilderProps> = ({
  rules,
  onChange,
  filterMetadata,
}) => {

  // Process filter metadata into field options
  const fieldOptions = useMemo(() => {
    const options: Array<{
      value: string;
      label: string;
      type: string;
      values?: any[];
    }> = [];

    filterMetadata?.forEach((metadata) => {
      if (metadata.entity_levels) {
        // Handle entity levels
        metadata.entity_levels.forEach((level) => {
          if (level.is_active) {
            options.push({
              value: `level_${level.level_hierarchy}`,
              label: level.name,
              type: "DROPDOWN_SINGLE",
              values: level.values.filter(v => v.is_active),
            });
          }
        });
      } else if (metadata.api_key) {
        // Handle other fields
        options.push({
          value: metadata.api_key,
          label: metadata.label || metadata.api_key,
          type: metadata.type || "TEXT",
          values: metadata.values?.filter(v => v.is_active) || [],
        });
      }
    });

    return options;
  }, [filterMetadata]);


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
        { value: "BETWEEN", label: "Between" },
      ];
    }

    if (fieldType.includes("DROPDOWN")) {
      return [
        ...baseOperators,
        { value: "IS_ANY_OF", label: "In" },
        { value: "IS_NOT_ANY_OF", label: "Not In" },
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
      column_name: "",
      column_id: undefined,
      operator: "EQUALS",
      values: [],
    };

    onChange([...rules, newRule]);
  };

  const removeRule = (idToRemove: string) => {
    const updatedRules = rules
      .filter((rule) => rule.id !== idToRemove)
      .map((rule, index) => ({
        ...rule,
        sequence_order: index + 1,
        logical_operator:
          index === 0
            ? RulesLogicalOperator.WHEN
            : rule.logical_operator === RulesLogicalOperator.WHEN
            ? RulesLogicalOperator.AND
            : rule.logical_operator,
      }));

    onChange(updatedRules);
  };

  const updateRule = (
    idToUpdate: string,
    field: keyof WorkflowRule,
    value: any
  ) => {
    const updatedRules = rules.map((rule) => {
      if (rule.id === idToUpdate) {
        const updatedRule = { ...rule, [field]: value };

        if (field === "column_name") {
          // Reset operator and values when field changes
          updatedRule.operator = "EQUALS";
          updatedRule.values = [];
          updatedRule.column_id = undefined;
        }

        // Validate logical operator constraints
        if (
          field === "logical_operator" &&
          rule.sequence_order === 1 &&
          value !== RulesLogicalOperator.WHEN
        ) {
          return rule; // Block change
        }

        if (
          field === "logical_operator" &&
          rule.sequence_order > 1 &&
          value === RulesLogicalOperator.WHEN
        ) {
          return rule; // Block change
        }

        return updatedRule;
      }
      return rule;
    });

    onChange(updatedRules);
  };

  const renderValueSelector = (rule: WorkflowRule) => {
    const fieldOption = fieldOptions.find((f) => f.value === rule.column_name);
    
    if (!fieldOption) {
      return (
        <Input
          className="bg-white"
          placeholder="Enter value"
          value={rule.values[0] || ""}
          onChange={(e) => updateRule(rule.id || "", "values", [e.target.value])}
        />
      );
    }

    if (fieldOption.type === "DATE") {
      const selectedDate = rule.values[0] ? new Date(rule.values[0]) : undefined;
      // Handle BETWEEN and NOT_BETWEEN for DATE
      if (rule.operator === "BETWEEN" || rule.operator === "NOT_BETWEEN") {
        const startDate = rule.values[0] ? new Date(rule.values[0]) : undefined;
        const endDate = rule.values[1] ? new Date(rule.values[1]) : undefined;
        return (
          <div className="flex gap-2">
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className={cn(
                    "w-60 justify-start text-left font-normal h-10",
                    !startDate && "text-muted-foreground"
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {startDate ? (
                    format(startDate, "PPP")
                  ) : (
                    <span>Start date</span>
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={startDate}
                  onSelect={(date) => {
                    const dateString = date ? date.toISOString() : "";
                    updateRule(rule.id || "", "values", [dateString, rule.values[1]]);
                  }}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className={cn(
                    "w-60 justify-start text-left font-normal h-10",
                    !endDate && "text-muted-foreground"
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {endDate ? (
                    format(endDate, "PPP")
                  ) : (
                    <span>End date</span>
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={endDate}
                  onSelect={(date) => {
                    const dateString = date ? date.toISOString() : "";
                    updateRule(rule.id || "", "values", [rule.values[0], dateString]);
                  }}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
          </div>
        );
      }
      // Default: single date picker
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
              {selectedDate ? (
                format(selectedDate, "PPP")
              ) : (
                <span>Pick a date</span>
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <Calendar
              mode="single"
              selected={selectedDate}
              onSelect={(date) => {
                const dateString = date ? date.toISOString() : "";
                updateRule(rule.id || "", "values", [dateString]);
              }}
              initialFocus
            />
          </PopoverContent>
        </Popover>
      );
    }

    if (fieldOption.type?.includes("DROPDOWN") && fieldOption.values) {
      const multiSelectOptions: Option[] = fieldOption.values.map((opt: any) => ({
        label: opt.name || `${opt.first_name} ${opt.last_name}`.trim(),
        value: opt.id,
      }));

      return (
        <MultiSelect
          options={multiSelectOptions}
          selectedValues={rule.values}
          onChange={(newValues) => {
            updateRule(rule.id || "", "values", newValues);
          }}
          placeholder="Select values"
          className="w-full"
          maxDisplayValues={2}
        />
      );
    }

    return (
      <Input
       className="bg-white"
        placeholder="Enter value"
        value={rule.values[0] || ""}
        onChange={(e) => updateRule(rule.id || "", "values", [e.target.value])}
      />
    );
  };

  return (
    <div className="space-y-4">
      {rules.map((rule) => {
        const fieldOption = fieldOptions.find((f) => f.value === rule.column_name);
        const operatorOptions = getOperatorOptions(fieldOption?.type || "TEXT");

        return (
          <div
            key={rule.id}
            className="flex items-center gap-2 flex-wrap">
            <span className="text-sm font-medium w-8 text-center flex-shrink-0 basis-8">
            {rule.sequence_order}
            </span>
            <div className="basis-[150px] flex-shrink-0">
            <Select
              value={rule.logical_operator}
              onValueChange={(value) =>
                updateRule(rule.id || "", "logical_operator", value)
              }
              disabled={rule.sequence_order === 1}
            >
                <SelectTrigger className="w-full overflow-hidden whitespace-nowrap truncate bg-white">
                <SelectValue placeholder="Logic" />
                </SelectTrigger>
              <SelectContent>
                {rule.sequence_order > 1 && (
                  <>
                    <SelectItem value="AND">AND</SelectItem>
                    <SelectItem value="OR">OR</SelectItem>
                  </>
                )}
                {rule.sequence_order === 1 && (
                  <SelectItem value="WHEN">WHEN</SelectItem>
                )}
              </SelectContent>
            </Select>
            </div>

            <div className="basis-[150px] flex-shrink-0">
            <Select
              value={rule.column_name || undefined}
              onValueChange={(value) =>
                updateRule(rule.id || "", "column_name", value)
              }
            >
                <SelectTrigger className="w-full overflow-hidden whitespace-nowrap truncate bg-white">
                <SelectValue placeholder="Select field" />
              </SelectTrigger>
              <SelectContent>
                {fieldOptions.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            </div>

            <div className="basis-[150px] flex-shrink-0">
            <Select
              value={rule.operator}
              onValueChange={(value) =>
                updateRule(rule.id || "", "operator", value)
              }
            >
                <SelectTrigger className="w-full overflow-hidden whitespace-nowrap truncate bg-white">
                <SelectValue placeholder="Operator" />
                </SelectTrigger>
              <SelectContent>
                {operatorOptions.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            </div>

            <div className="flex-1 min-w-[200px]">
              {renderValueSelector(rule)}
            </div>

            <div className="flex-shrink-0">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => removeRule(rule.id || "")}
              className="text-red-500 hover:text-red-700 h-9 w-9"
            >
              <X className="h-4 w-4" />
            </Button>
            </div>
          </div>
        );
      })}

      <div>
        <Button
          variant="link"
          className="text-blue-600 p-0 h-auto"
          onClick={addRule}
        >
          <Plus className="h-4 w-4 mr-1" />
          Add Triggers
        </Button>
      </div>
    </div>
  );
};

export default FilterBuilder;