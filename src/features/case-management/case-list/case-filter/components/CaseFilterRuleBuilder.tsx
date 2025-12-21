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
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "@/store/store";
import { useGetEntityQuery } from "@/store/workspace_settings/automation/entity-hierarchy/entityMasterApiSlice";
import { useGetEntityLevelsQuery } from "@/store/workspace_settings/automation/entity-hierarchy/entityLevelApiSlice";
import { fetchMasterDataUnpaginated } from "@/store/workspace_settings/customisation/masterListSlice";
import { useGetAllProductTypesQuery } from "@/store/workspace_settings/customisation/productTypesSlice";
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
import { SmallText } from "@/components/ui/custom/typography";

interface OperatorData {
  [key: string]: string[];
}

interface CaseFilterRuleBuilderProps {
  rules: WorkflowRule[];
  onChange: (newRules: WorkflowRule[]) => void;
  disabled?: boolean;
  formFields?: any;
}

const formatOperatorLabel = (op: string) => {
  return op
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (c) => c.toUpperCase());
};

const CaseFilterRuleBuilder: React.FC<CaseFilterRuleBuilderProps> = ({
  rules,
  onChange,
  disabled,
  formFields,
}) => {
  const dispatch = useDispatch<AppDispatch>();
  const incidentCategorization = useSelector(
    (state: RootState) => state.masterList.data.IncidentCategorization || []
  );
  const { data: productTypesResponse } = useGetAllProductTypesQuery();
  const productTypes = productTypesResponse?.data ?? [];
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
    dispatch(fetchMasterDataUnpaginated({ key: "IncidentCategorization" }));
  }, [dispatch]);

  const { data: levelsResponse } = useGetEntityLevelsQuery();

  const staticFieldOptions: FieldOption[] = [
    {
      value: "product_type_id",
      label: "Product Type",
      type: "select_multiple",
    },
    {
      value: "incident_categorization_id",
      label: "Incident Categorization",
      type: "select_multiple",
    },
  ];

  const formFieldOption: FieldOption = {
    value: "form_field_id",
    label: "Form Field",
    type: "select_multiple",
  };

  const levelFields = React.useMemo(() => {
    return (
      levelsResponse?.data
        ?.filter((l) => l.is_active)
        ?.map((l) => ({
          value: `level_${l.level_hierarchy}`,
          label: l.name,
          type: "select_multiple" as const,
        })) || []
    );
  }, [levelsResponse?.data]);

  const columnOptions: FieldOption[] = [
    ...staticFieldOptions,
    ...levelFields,
    ...(formFields && formFields.length > 0 ? [formFieldOption] : []),
  ];

  const level1Query = useGetEntityQuery("1", {
    skip: !levelsResponse?.data?.some(
      (l) => l.level_hierarchy === 1 && l.is_active
    ),
  });
  const level2Query = useGetEntityQuery("2", {
    skip: !levelsResponse?.data?.some(
      (l) => l.level_hierarchy === 2 && l.is_active
    ),
  });
  const level3Query = useGetEntityQuery("3", {
    skip: !levelsResponse?.data?.some(
      (l) => l.level_hierarchy === 3 && l.is_active
    ),
  });
  const level4Query = useGetEntityQuery("4", {
    skip: !levelsResponse?.data?.some(
      (l) => l.level_hierarchy === 4 && l.is_active
    ),
  });
  const level5Query = useGetEntityQuery("5", {
    skip: !levelsResponse?.data?.some(
      (l) => l.level_hierarchy === 5 && l.is_active
    ),
  });
  const level6Query = useGetEntityQuery("6", {
    skip: !levelsResponse?.data?.some(
      (l) => l.level_hierarchy === 6 && l.is_active
    ),
  });

  const levelQueries = React.useMemo(
    () => [
      level1Query,
      level2Query,
      level3Query,
      level4Query,
      level5Query,
      level6Query,
    ],
    [
      level1Query,
      level2Query,
      level3Query,
      level4Query,
      level5Query,
      level6Query,
    ]
  );

  const valueOptions = React.useMemo<ValueOptionsMap>(() => {
    const options: ValueOptionsMap = {
      product_type_id: [],
      incident_categorization_id: [],
      form_field_id: [],
    };
    if (formFields?.length) {
      options["form_field_id"] = formFields.map((f: any) => ({
        id: f.id,
        name: f.label ?? f.name ?? f.field_name,
      }));
    }
    if (productTypes?.length) {
      options["product_type_id"] = productTypes.map((pt) => ({
        id: pt.id,
        name: pt.name,
      }));
    }
    if (incidentCategorization?.length) {
      options["incident_categorization_id"] = incidentCategorization.map(
        (pt) => ({
          id: pt.id,
          name: pt.name,
        })
      );
    }
    levelQueries.forEach((query, index) => {
      const level = index + 1;
      const queryData = query.data;
      if (queryData?.data?.length) {
        options[`level_${level}`] = queryData.data.map((e: any) => ({
          id: e.id,
          name: e.name,
        }));
      }
    });
    return options;
  }, [
    productTypes,
    incidentCategorization,
    level1Query.data,
    level2Query.data,
    level3Query.data,
    level4Query.data,
    level5Query.data,
    level6Query.data,
    formFields,
  ]);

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
  const groupedColumnOptions = [
    {
      label: "Static Fields",
      options: staticFieldOptions,
    },
    {
      label: "Entity Fields",
      options: levelFields,
    },
    ...(formFields?.length
      ? [
          {
            label: "Form Fields",
            options: [
              {
                value: "form_field_id",
                label: "Form Field",
                type: "select_multiple",
              },
            ],
          },
        ]
      : []),
  ];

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
      {rules.map((rule, index) => (
        <div
          key={rule.id}
          className="flex flex-col gap-2 flex-wrap border-b pb-3"
        >
          <div className="flex gap-2 items-center">
            <span className="text-sm font-medium w-8 text-center flex-shrink-0 basis-8">
              {index}
            </span>
            <div className="w-full">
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
                      <SelectItem value={RulesLogicalOperator.OR}>
                        OR
                      </SelectItem>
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
            <div className="w-full">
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
                  {groupedColumnOptions.map((group) => (
                    <div key={group.label}>
                      <SmallText className="px-2 border-b mb-1 py-1 text-xs font-semibold text-muted-foreground">
                        {group.label}
                      </SmallText>

                      {group.options.map((opt) => (
                        <SelectItem key={opt.value} value={opt.value}>
                          {opt.label}
                        </SelectItem>
                      ))}
                    </div>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="w-full">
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
          </div>

          <div className="flex gap-2">
            <div className="flex-1">{renderValueSelector(rule)}</div>
            <div className="flex-shrink-0">
              <DeleteButton
                onClick={() => removeRule(rule.id || "")}
                disabled={disabled}
                variant="remove"
              />
            </div>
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

export default CaseFilterRuleBuilder;
