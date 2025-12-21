import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus } from "lucide-react";
import { RulesLogicalOperator } from "@/data/enums/workflows.enums";
import {
  FieldOption,
  RuleData,
  ValueOptionsMap,
} from "@/data/interfaces/rule-builder.interface";
import { WorkflowRule } from "@/data/interfaces/workflow.interface";
import { useDispatch } from "react-redux";
import { AppDispatch } from "@/store/store";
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
import DeleteButton from "@/components/ui/custom/delete-button";
import { useGetAllFormTypesByProductQuery } from "@/store/workspace_settings/masterlist/formTypeApiSlice";
import { ProductKey } from "@/data/enums/shared.enums";

interface OperatorData {
  [key: string]: string[];
}

interface RequestRuleBuilderProps {
  rules: WorkflowRule[];
  onChange: (newRules: WorkflowRule[]) => void;
  disabled?: boolean;
}

const formatOperatorLabel = (op: string) => {
  return op
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (c) => c.toUpperCase());
};

const RequestRuleBuilder: React.FC<RequestRuleBuilderProps> = ({
  rules,
  onChange,
  disabled,
}) => {
  const dispatch = useDispatch<AppDispatch>();
  const { data: response } = useGetAllFormTypesByProductQuery(
    ProductKey.LM_SENTINEL
  );
  const formTypes = response?.data || [];
  const [operators, setOperators] = useState<OperatorData | null>(null);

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
    dispatch(fetchMasterDataUnpaginated({ key: "FormTypes" }));
  }, [dispatch]);

  const staticFieldOptions: FieldOption[] = [
    {
      value: "form_type_id",
      label: "Form Type",
      type: "select_multiple",
    },
  ];

  const columnOptions: FieldOption[] = [...staticFieldOptions];

  const valueOptions = React.useMemo<ValueOptionsMap>(() => {
    const options: ValueOptionsMap = {
      product_type_id: [],
      incident_categorization_id: [],
    };
    if (formTypes?.length) {
      options["form_type_id"] = formTypes.map((pt) => ({
        id: pt.id,
        name: pt.name,
      }));
    }

    return options;
  }, [formTypes]);

  const addRule = () => {
    if (columnOptions.length === 0 || !operators) return;

    const newSequence =
      rules.length > 0
        ? Math.max(...rules.map((r) => r.sequence_order)) + 1
        : 1;

    const defaultOperators = operators["DROPDOWN SINGLE"] || [];

    const newRule: RuleData = {
      id: crypto.randomUUID(),
      sequence_order: newSequence,
      logical_operator:
        rules.length === 0
          ? RulesLogicalOperator.WHEN
          : RulesLogicalOperator.AND,
      column_name: "",
      operator: defaultOperators[0] || "",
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

  const renderValueSelector = (rule: WorkflowRule) => {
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
                  <>
                    <SelectItem value={RulesLogicalOperator.AND}>
                      AND
                    </SelectItem>
                    <SelectItem value={RulesLogicalOperator.OR}>OR</SelectItem>
                  </>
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
            <DeleteButton
              onClick={() => removeRule(rule.id || "")}
              disabled={disabled}
              variant="remove"
            />
          </div>
        </div>
      ))}
      {!disabled && (
        <div>
          <Button
            variant="link"
            className="p-0 h-auto"
            onClick={addRule}
            type="button"
            disabled={columnOptions.length === 0 || !operators}
          >
            <Plus className="h-4 w-4" />
            Add Triggers
          </Button>
        </div>
      )}
    </div>
  );
};

export default RequestRuleBuilder;
