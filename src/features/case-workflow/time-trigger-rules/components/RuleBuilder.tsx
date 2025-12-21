import React, { useEffect, useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, X } from "lucide-react";
import { RulesLogicalOperator } from "@/data/enums/workflows.enums";
import {
  FieldOption,
  RuleData,
  ValueOptionsMap,
} from "@/data/interfaces/rule-builder.interface";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "@/store/store";
import { fetchMasterDataUnpaginated } from "@/store/workspace_settings/customisation/masterListSlice";
import { handleFetchError } from "@/utils/shared.utils";
import { getRequest } from "@/utils/api-functions";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import SearchSelect from "@/components/ui/custom/search-select";
import { CaseWorkflowRule } from "../../types/case-workflow.types";

interface OperatorData {
  [key: string]: string[];
}

interface RuleBuilderProps {
  rules: CaseWorkflowRule[];
  onChange: (newRules: CaseWorkflowRule[]) => void;
  disabled?: boolean;
}

const formatOperatorLabel = (op: string) => {
  return op
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (c) => c.toUpperCase());
};

const RuleBuilder: React.FC<RuleBuilderProps> = ({
  rules,
  onChange,
  disabled,
}) => {
  const dispatch = useDispatch<AppDispatch>();
  const [operators, setOperators] = useState<OperatorData | null>(null);

  const caseStatuses = useSelector(
    (state: RootState) => state.masterList.data.CaseStatus || []
  );
  const subStatuses = useSelector(
    (state: RootState) => state.masterList.data.SubStatus || []
  );

  useEffect(() => {
    const fetchOperators = async () => {
      try {
        const response = await getRequest("/rules/operators");
        if (response.data) {
          setOperators(response.data.data);
        }
      } catch (error) {
        handleFetchError(error);
      }
    };
    fetchOperators();
  }, []);

  useEffect(() => {
    dispatch(fetchMasterDataUnpaginated({ key: "CaseStatus" }));
    dispatch(fetchMasterDataUnpaginated({ key: "SubStatus" }));
  }, [dispatch]);

  const columnOptions: FieldOption[] = [
    {
      value: "case_status_id",
      label: "Case Stage",
      type: "select_multiple",
    },
    {
      value: "case_sub_status_id",
      label: "Status",
      type: "select_multiple",
    },
  ];

  const valueOptions = useMemo<ValueOptionsMap>(() => {
    return {
      case_status_id: caseStatuses.map((cs) => ({ id: cs.id, name: cs.name })),
      case_sub_status_id: subStatuses.map((ss) => ({
        id: ss.id,
        name: ss.name,
      })),
    };
  }, [caseStatuses, subStatuses]);

  const addRule = () => {
    if (columnOptions.length === 0 || !operators) return;

    const newSequence =
      rules.length > 0
        ? Math.max(...rules.map((r) => r.sequence_order)) + 1
        : 1;

    const allOperators = operators["DROPDOWN SINGLE"] || [];
    const availableOperators = allOperators.filter(
      (op) => op === "IS_ANY_OF" || op === "IS_NOT_ANY_OF"
    );

    const newRule: RuleData = {
      id: crypto.randomUUID(),
      sequence_order: newSequence,
      logical_operator:
        rules.length === 0
          ? RulesLogicalOperator.WHEN
          : RulesLogicalOperator.AND,
      column_name: "",
      operator: availableOperators[0] || "",
      values: [],
      selected_values_display: [],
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
    field: keyof RuleData,
    value: any
  ) => {
    const updatedRules = rules.map((rule) => {
      if (rule.id === idToUpdate) {
        const updatedRule = { ...rule, [field]: value };

        if (field === "column_name" || field === "operator") {
          updatedRule.values = [];
          updatedRule.selected_values_display = [];
        }

        if (field === "values") {
          const fieldType = rule.column_name || "";
          const currentValOptions = valueOptions[fieldType] || [];

          const valueArray = Array.isArray(value)
            ? value
            : value
            ? [value]
            : [];

          updatedRule.selected_values_display = valueArray.map(
            (valId: string) => {
              const foundOption = currentValOptions.find(
                (opt) => opt.id === valId
              );
              return foundOption
                ? { id: valId, name: foundOption.name }
                : { id: valId, name: `ID: ${valId}` };
            }
          );
          updatedRule.values = valueArray;
        }

        if (field === "logical_operator") {
          if (rule.sequence_order === 1 && value !== RulesLogicalOperator.WHEN)
            return rule;
          if (rule.sequence_order > 1 && value === RulesLogicalOperator.WHEN)
            return rule;
        }
        return updatedRule;
      }
      return rule;
    });
    onChange(updatedRules);
  };

  const getOperatorOptions = () => {
    if (!operators) return [];
    const operatorStrings = operators["DROPDOWN SINGLE"] || [];
    return operatorStrings.map((op) => ({
      value: op,
      label: formatOperatorLabel(op),
    }));
  };

  const renderValueSelector = (rule: CaseWorkflowRule) => {
    if (!rule.operator || !rule.column_name) {
      return (
        <Input
          disabled
          placeholder="Select a field and operator"
          className="flex-1"
        />
      );
    }

    const optionsForField = valueOptions[rule.column_name] || [];
    const multiSelectOperators = new Set(["IS_ANY_OF", "IS_NOT_ANY_OF"]);
    const isMulti = multiSelectOperators.has(rule.operator);
    const selectValue = isMulti ? rule.values : rule.values[0] || "";

    return (
      <SearchSelect
        value={selectValue}
        onValueChange={(newValue) =>
          updateRule(rule.id || "", "values", newValue)
        }
        options={optionsForField}
        multi={isMulti}
        search={true}
        placeholder={isMulti ? "Select values..." : "Select a value..."}
        className="w-full"
        disabled={disabled}
        allowSelectAll={true}
      />
    );
  };

  const operatorOptions = getOperatorOptions();

  return (
    <div className="space-y-3">
      {rules.map((rule) => (
        <div key={rule.id} className="flex items-center gap-2 flex-wrap">
          <span className="text-sm font-medium w-8 text-center flex-shrink-0 basis-8">
            {rule.sequence_order}
          </span>

          <div className="basis-[150px] flex-shrink-0">
            <Select
              value={rule.logical_operator}
              onValueChange={(value) =>
                updateRule(rule.id || "", "logical_operator", value)
              }
              disabled={rule.sequence_order === 1 || disabled}
            >
              <SelectTrigger className="w-full overflow-hidden whitespace-nowrap truncate">
                <SelectValue placeholder="Logic" />
              </SelectTrigger>
              <SelectContent>
                {rule.sequence_order > 1 && (
                  <SelectItem value={RulesLogicalOperator.AND}>AND</SelectItem>
                )}
                {rule.sequence_order === 1 && (
                  <SelectItem value={RulesLogicalOperator.WHEN}>
                    WHEN
                  </SelectItem>
                )}
              </SelectContent>
            </Select>
          </div>

          <div className="basis-[150px] flex-shrink-0">
            <Select
              value={rule.column_name}
              onValueChange={(value) =>
                updateRule(rule.id || "", "column_name", value)
              }
              disabled={disabled}
            >
              <SelectTrigger className="w-full overflow-hidden whitespace-nowrap truncate">
                <SelectValue placeholder="Field" />
              </SelectTrigger>
              <SelectContent>
                {columnOptions.map((opt) => (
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
              disabled={disabled}
            >
              <SelectTrigger className="w-full overflow-hidden whitespace-nowrap truncate">
                <SelectValue placeholder="Operator" />
              </SelectTrigger>
              <SelectContent>
                {operatorOptions
                  .filter(
                    (opt) =>
                      opt.value === "IS_ANY_OF" || opt.value === "IS_NOT_ANY_OF"
                  )
                  .map((opt) => (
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
              size="icon"
              onClick={() => removeRule(rule.id || "")}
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
            disabled={columnOptions.length === 0 || !operators}
          >
            <Plus className="h-4 w-4 mr-1" />
            Add Triggers
          </Button>
        </div>
      )}
    </div>
  );
};

export default RuleBuilder;
