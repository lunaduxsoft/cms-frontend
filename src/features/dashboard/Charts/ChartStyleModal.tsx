import React, { useState } from "react";
import SheetModal from "@/components/ui/custom/sheet-modal";
import { ChartData } from "./ChartSelectorModal";
import {
  useAddChartMutation,
  useUpdateChartMutation,
} from "@/store/analytics/analyticsApiSlice";
import { toast } from "sonner";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import CriteriaFilterBuilder from "@/components/forms/rule-builder/CriteriaFilterBuilder";
import CriteriaPatternEditor from "@/components/forms/rule-builder/CriteriaPatternEditor";
import { WorkflowRule } from "@/data/interfaces/workflow.interface";
import { getRequest } from "@/utils/api-functions";
import { getRuleType } from "@/utils/shared.utils";
import { RulesLogicalOperator } from "@/data/enums/workflows.enums";
import {
  ChartsGraphType,
  ChartsMeasure,
  ChartsMeasureSubtype,
  AnalyticsGroupingType,
  AnalyticsSortByType,
  AnalyticsDBFields,
  AnalyticsDBFieldsLabels,
  AnalyticsGroupingColumnType,
} from "@/data/enums/analytics.enums";
import {
  getChartPreview,
  getChartTitle,
} from "@/components/ui/custom/chart-preview";
import { useGetEntityLevelsQuery } from "@/store/workspace_settings/automation/entity-hierarchy/entityLevelApiSlice";
import { useGetAllProductTypesQuery } from "@/store/workspace_settings/customisation/productTypesSlice";
import { useGetAllDepartmentGroupsQuery } from "@/store/workspace_settings/team/departmentGroupSlice";
import { useSelector, useDispatch } from "react-redux";
import { RootState, AppDispatch } from "@/store/store";
import { fetchMasterDataUnpaginated } from "@/store/workspace_settings/customisation/masterListSlice";

interface ChartStyleModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave?: (data: ChartStyleData) => void;
  selectedChart?: ChartData | null;
  prefilledData?: any;
  isLoading?: boolean;
  isEditMode?: boolean;
  chartId?: string;
  onChangeStyle?: (currentData: any) => void;
}

interface ChartStyleData {
  componentName: string;
  formType: string;
  formId?: string;
  chartsMeasure: string;
  chartsMeasureSubtype?: string;
  groupingType: string;
  groupingColumnName?: string;
  groupingColumnId?: string;
  groupingColumnType?: string;
  groupingFormFieldId?: string;
  customFromDate?: Date;
  customToDate?: Date;
  groupingStackedType?: string;
  groupingStackedColumnName?: string;
  groupingStackedColumnId?: string;
  groupingStackedColumnType?: string;
  groupingStackedFormFieldId?: string;
  stackedCustomFromDate?: Date;
  stackedCustomToDate?: Date;
  sortBy: string;
  maxGrouping?: number;
}

const ChartStyleModal: React.FC<ChartStyleModalProps> = ({
  isOpen,
  onClose,
  onSave,
  selectedChart,
  prefilledData,
  isLoading = false,
  isEditMode = false,
  chartId,
  onChangeStyle,
}) => {
  const [formData, setFormData] = useState<ChartStyleData>({
    componentName: selectedChart?.title || "",
    formType: "",
    formId: "",
    chartsMeasure: "",
    chartsMeasureSubtype: "",
    groupingType: "",
    groupingColumnName: "",
    groupingColumnId: "",
    groupingColumnType: "",
    groupingFormFieldId: "",
    groupingStackedType: "",
    groupingStackedColumnName: "",
    groupingStackedColumnId: "",
    groupingStackedColumnType: "",
    groupingStackedFormFieldId: "",
    sortBy: AnalyticsSortByType.NONE,
    maxGrouping: 25,
  });

  const [rules, setRules] = useState<WorkflowRule[]>([]);
  const [criteriaPattern, setCriteriaPattern] = useState<string>("");

  // Generate criteria pattern from rules
  const generatePatternFromRules = (rulesToParse: WorkflowRule[]): string => {
    if (!rulesToParse || rulesToParse.length === 0) return "";
    const patternParts = ["1"];
    rulesToParse.slice(1).forEach((rule, index) => {
      patternParts.push(rule.logical_operator || "AND");
      patternParts.push(String(index + 2));
    });
    return patternParts.join(" ");
  };

  const resetState = () => {
    setFormData({
      componentName: "",
      formType: "",
      chartsMeasure: "",
      chartsMeasureSubtype: "",
      groupingType: "",
      groupingColumnName: "",
      groupingColumnId: "",
      groupingColumnType: "",
      groupingFormFieldId: "",
      customFromDate: undefined,
      customToDate: undefined,
      groupingStackedType: "",
      groupingStackedColumnName: "",
      groupingStackedColumnId: "",
      groupingStackedColumnType: "",
      groupingStackedFormFieldId: "",
      stackedCustomFromDate: undefined,
      stackedCustomToDate: undefined,
      sortBy: AnalyticsSortByType.NONE,
      maxGrouping: 25,
    });
    setRules([]);
    setCriteriaPattern("");
  };

  const [formTypes, setFormTypes] = useState<
    Array<{ id: string; name: string }>
  >([]);
  const [isLoadingFormTypes, setIsLoadingFormTypes] = useState<boolean>(false);
  const [formTypesError, setFormTypesError] = useState<string | null>(null);

  const [forms, setForms] = useState<
    Array<{ id: string; name: string; version?: string }>
  >([]);
  const [isLoadingForms, setIsLoadingForms] = useState<boolean>(false);
  const [formsError, setFormsError] = useState<string | null>(null);

  const [formFields, setFormFields] = useState<
    Array<{ id: string; name: string }>
  >([]);

  const [selectedGraphType, setSelectedGraphType] =
    useState<ChartsGraphType | null>(selectedChart?.graphType || null);

  const [addChart] = useAddChartMutation();
  const [updateChart] = useUpdateChartMutation();

  // Redux dispatch and selectors
  const dispatch = useDispatch<AppDispatch>();
  const masterListData = useSelector(
    (state: RootState) => state.masterList.data
  );

  // API queries for standard field options
  const { data: entityLevelsResponse } = useGetEntityLevelsQuery();
  const { data: productTypesResponse } = useGetAllProductTypesQuery();
  const { data: departmentGroupsResponse } = useGetAllDepartmentGroupsQuery();

  React.useEffect(() => {
    if (selectedChart?.graphType) {
      setSelectedGraphType(selectedChart.graphType);
    }
  }, [selectedChart]);

  // Update selectedGraphType when coming from change style flow
  React.useEffect(() => {
    if (prefilledData?.newChartData?.graphType) {
      setSelectedGraphType(prefilledData.newChartData.graphType);
    }
  }, [prefilledData]);

  React.useEffect(() => {
    if (isOpen && prefilledData) {
      // Check if this is coming from change style flow
      const isChangeStyleFlow = prefilledData.formData && prefilledData.rules;

      if (isChangeStyleFlow) {
        // Restore the previous form data
        setFormData(prefilledData.formData);
        setRules(prefilledData.rules);
        setCriteriaPattern(prefilledData.criteriaPattern || "");
      } else if (isEditMode) {
        const hasFormFieldGrouping =
          (prefilledData.grouping_form_field_id &&
            prefilledData.grouping_form_field_id !== null &&
            prefilledData.grouping_form_field_id !== "") ||
          (prefilledData.grouping_stacked_form_field_id &&
            prefilledData.grouping_stacked_form_field_id !== null &&
            prefilledData.grouping_stacked_form_field_id !== "");

        const mappedData: ChartStyleData = {
          componentName: prefilledData.name || "",
          formType: hasFormFieldGrouping
            ? prefilledData.form_type_id || ""
            : "",
          formId: hasFormFieldGrouping ? prefilledData.form_id || "" : "",
          chartsMeasure: prefilledData.charts_measure || "",
          chartsMeasureSubtype: prefilledData.charts_measure_subtype || "",
          groupingType: prefilledData.grouping_type || "",
          groupingColumnName: prefilledData.grouping_column_name || "",
          groupingColumnId: prefilledData.grouping_column_id || "",
          groupingColumnType: prefilledData.grouping_column_type || "",
          groupingFormFieldId: prefilledData.grouping_form_field_id || "",
          customFromDate: prefilledData.grouping_custom_from_date
            ? new Date(prefilledData.grouping_custom_from_date)
            : undefined,
          customToDate: prefilledData.grouping_custom_to_date
            ? new Date(prefilledData.grouping_custom_to_date)
            : undefined,
          groupingStackedType: prefilledData.grouping_stacked_type || "",
          groupingStackedColumnName:
            prefilledData.grouping_stacked_column_name || "",
          groupingStackedColumnId:
            prefilledData.grouping_stacked_column_id || "",
          groupingStackedColumnType:
            prefilledData.grouping_stacked_column_type || "",
          groupingStackedFormFieldId:
            prefilledData.grouping_stacked_form_field_id || "",
          stackedCustomFromDate: prefilledData.grouping_stacked_custom_from_date
            ? new Date(prefilledData.grouping_stacked_custom_from_date)
            : undefined,
          stackedCustomToDate: prefilledData.grouping_stacked_custom_to_date
            ? new Date(prefilledData.grouping_stacked_custom_to_date)
            : undefined,
          sortBy: prefilledData.sort_by || AnalyticsSortByType.NONE,
          maxGrouping: prefilledData.maximum_grouping || 25,
        };

        setFormData(mappedData);

        if (
          prefilledData.charts_component_rules &&
          Array.isArray(prefilledData.charts_component_rules)
        ) {
          const mappedRules: WorkflowRule[] =
            prefilledData.charts_component_rules.map(
              (rule: any, index: number) => ({
                sequence_order: rule.sequence_order || index + 1,
                rule_type: rule.rule_type,
                logical_operator:
                  index === 0
                    ? RulesLogicalOperator.WHEN
                    : rule.logical_operator || RulesLogicalOperator.AND, // First rule should always be WHEN
                form_type_id: rule.form_type_id,
                form_id: rule.form_id,
                column_name: rule.column_name,
                column_id: rule.column_id,
                operator: rule.operator,
                values: rule.values || [],
                selected_values_display: rule.selected_values_display || [], // Add this field for proper display
              })
            );
          setRules(mappedRules);

          // Generate criteria pattern from the mapped rules
          const pattern = generatePatternFromRules(mappedRules);
          setCriteriaPattern(pattern);
        }
      }
    } else if (isOpen && !isEditMode) {
      // Reset state when opening in create mode
      resetState();
    }
  }, [isOpen, isEditMode, prefilledData]);

  React.useEffect(() => {
    const fetchFormTypes = async () => {
      setIsLoadingFormTypes(true);
      setFormTypesError(null);
      try {
        const response = await getRequest("/form-type/dropdown/list");
        if (response.success) {
          setFormTypes(response.data.data || []);
        } else {
          setFormTypesError("Failed to fetch form types");
        }
      } catch (err: any) {
        setFormTypesError(err?.message || "Failed to fetch form types");
      } finally {
        setIsLoadingFormTypes(false);
      }
    };
    fetchFormTypes();
  }, []);

  React.useEffect(() => {
    const fetchForms = async () => {
      if (!formData.formType) {
        setForms([]);
        return;
      }
      setIsLoadingForms(true);
      setFormsError(null);
      try {
        const response = await getRequest(
          `/forms/form-type/${formData.formType}`
        );
        if (response.success) {
          setForms(response.data.data || []);
        } else {
          setFormsError("Failed to fetch forms");
        }
      } catch (err: any) {
        setFormsError(err?.message || "Failed to fetch forms");
      } finally {
        setIsLoadingForms(false);
      }
    };
    fetchForms();
  }, [formData.formType]);

  React.useEffect(() => {
    const fetchFormFields = async () => {
      if (!formData.formId) {
        setFormFields([]);
        return;
      }
      try {
        const response = await getRequest(
          `/forms/formfields/formId/${formData.formId}`
        );
        if (response.success) {
          setFormFields(response.data.data || []);
        }
      } catch (err: any) {
        console.error("Failed to fetch form fields:", err);
      }
    };
    fetchFormFields();
  }, [formData.formId]);

  // Fetch master list data for dropdowns
  React.useEffect(() => {
    dispatch(fetchMasterDataUnpaginated({ key: "IncidentCategorization" }));
    dispatch(fetchMasterDataUnpaginated({ key: "CaseStatus" }));
    dispatch(fetchMasterDataUnpaginated({ key: "SubStatus" }));
  }, [dispatch]);

  const handleInputChange = (field: keyof ChartStyleData, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const transformRulesForPayload = (rulesInput: WorkflowRule[]) => {
    return (rulesInput || []).map((rule, index) => {
      const ruleType = getRuleType(rule.column_name);
      const base: any = {
        sequence_order: index + 1,
        logical_operator:
          rule.logical_operator === "WHEN"
            ? "AND"
            : rule.logical_operator || "AND",
        operator: rule.operator,
        values: rule.values,
        rule_type: ruleType,
      };
      if (rule.column_name && rule.column_name.startsWith("level_")) {
        const parts = rule.column_name.split("_");
        return { ...base, column_id: parts[1] };
      }
      return { ...base, column_name: rule.column_name };
    });
  };

  const handleSave = async () => {
    const isStackedChart =
      selectedGraphType === ChartsGraphType.STACKED_COLUMN ||
      selectedGraphType === ChartsGraphType.STACKED_BAR ||
      selectedGraphType === ChartsGraphType.AREA;

    const payload: any = {
      component_type: "CHART",
      sequence_order: 1,
      component: {
        graph_type:
          selectedGraphType ||
          selectedChart?.graphType ||
          ChartsGraphType.COLUMN,
        name: formData.componentName,
        charts_measure: formData.chartsMeasure,
        sort_by: formData.sortBy,
        maximum_grouping: formData.maxGrouping,
        rules: transformRulesForPayload(rules),
      },
    };

    if (
      formData.chartsMeasure === ChartsMeasure.AMOUNT &&
      formData.chartsMeasureSubtype
    ) {
      payload.component.charts_measure_subtype = formData.chartsMeasureSubtype;
    }

    // Add grouping fields based on the new logic with column type
    payload.component.grouping_column_type =
      formData.groupingColumnType || null;
    payload.component.grouping_column_name =
      formData.groupingColumnName || null;
    payload.component.grouping_column_id = formData.groupingColumnId || null;
    payload.component.grouping_form_field_id =
      formData.groupingFormFieldId || null;

    // Set grouping_type based on column type and field type
    if (formData.groupingColumnType === AnalyticsGroupingColumnType.STATIC) {
      // For static fields, only set grouping_type if it's a date field
      if (
        formData.groupingColumnName === AnalyticsDBFields.created_at ||
        formData.groupingColumnName === AnalyticsDBFields.updated_at
      ) {
        payload.component.grouping_type = formData.groupingType || null;
      } else {
        payload.component.grouping_type = null;
      }
    } else if (
      formData.groupingColumnType === AnalyticsGroupingColumnType.FORMFIELD
    ) {
      // For form fields, only set grouping_type if it's a date field
      if (
        formData.groupingFormFieldId &&
        isDateField(formData.groupingFormFieldId)
      ) {
        payload.component.grouping_type = formData.groupingType || null;
      } else {
        payload.component.grouping_type = null;
      }
    } else {
      // For entity mapping, no grouping type needed
      payload.component.grouping_type = null;
    }

    // Add stacked grouping fields if it's a stacked chart
    if (isStackedChart) {
      payload.component.grouping_stacked_column_type =
        formData.groupingStackedColumnType || null;
      payload.component.grouping_stacked_column_name =
        formData.groupingStackedColumnName || null;
      payload.component.grouping_stacked_column_id =
        formData.groupingStackedColumnId || null;
      payload.component.grouping_stacked_form_field_id =
        formData.groupingStackedFormFieldId || null;

      // Set grouping_stacked_type based on column type and field type
      if (
        formData.groupingStackedColumnType ===
        AnalyticsGroupingColumnType.STATIC
      ) {
        // For static fields, only set grouping_stacked_type if it's a date field
        if (
          formData.groupingStackedColumnName === AnalyticsDBFields.created_at ||
          formData.groupingStackedColumnName === AnalyticsDBFields.updated_at
        ) {
          payload.component.grouping_stacked_type =
            formData.groupingStackedType || null;
        } else {
          payload.component.grouping_stacked_type = null;
        }
      } else if (
        formData.groupingStackedColumnType ===
        AnalyticsGroupingColumnType.FORMFIELD
      ) {
        // For form fields, only set grouping_stacked_type if it's a date field
        if (
          formData.groupingStackedFormFieldId &&
          isDateField(formData.groupingStackedFormFieldId)
        ) {
          payload.component.grouping_stacked_type =
            formData.groupingStackedType || null;
        } else {
          payload.component.grouping_stacked_type = null;
        }
      } else {
        // For entity mapping, no grouping type needed
        payload.component.grouping_stacked_type = null;
      }
    }

    try {
      if (isEditMode && chartId) {
        // Update existing chart
        const response = await updateChart({ chartId, payload }).unwrap();
        toast.success(response.message || "Chart updated successfully");
      } else {
        // Create new chart
        const response = await addChart(payload).unwrap();
        toast.success(response.message || "Chart saved successfully");
      }

      if (onSave) {
        onSave(payload);
      }
      resetState();
      onClose();
    } catch (error: any) {
      const errorMessage = isEditMode
        ? "Failed to update chart"
        : "Failed to save chart";
      toast.error(error?.data?.message || error?.message || errorMessage);
    }
  };

  const handleCancel = () => {
    resetState();
    onClose();
  };

  const handleChangeStyle = () => {
    if (onChangeStyle) {
      // Prepare current form data to pass to selector modal
      const currentData = {
        formData,
        rules,
        criteriaPattern,
        prefilledData,
        selectedChart,
      };
      onChangeStyle(currentData);
    } else {
      // Fallback: Close the current ChartStyleModal and go back to Choose Chart Type
      resetState();
      onClose();
    }
  };

  const isStackedChart =
    selectedGraphType === ChartsGraphType.STACKED_COLUMN ||
    selectedGraphType === ChartsGraphType.STACKED_BAR ||
    selectedGraphType === ChartsGraphType.AREA;

  // Helper function to check if a form field is a date type
  const isDateField = (fieldId: string): boolean => {
    const field = formFields.find((f) => f.id === fieldId);
    // Check if the field has a nested field object with type, or direct type property
    return (
      (field as any)?.field?.type === "DATE" || (field as any)?.type === "date"
    );
  };

  // Helper function to get Entity Hierarchy level options
  const getEntityHierarchyLevelOptions = () => {
    if (!entityLevelsResponse?.data) return [];
    return entityLevelsResponse.data
      .filter((level) => level.is_active)
      .sort((a, b) => a.level_hierarchy - b.level_hierarchy)
      .map((level) => ({
        id: `level_${level.level_hierarchy}`,
        name: level.name,
        value: `level_${level.level_hierarchy}`,
      }));
  };

  // Helper function to determine column type and ID based on value
  const getColumnTypeAndId = (value: string) => {
    if (value.startsWith("level_")) {
      // Entity hierarchy level
      const levelNumber = value.replace("level_", "");
      return {
        columnType: AnalyticsGroupingColumnType.ENTITY_MAPPING,
        columnId: levelNumber,
        columnName: null,
      };
    } else if (
      value === AnalyticsDBFields.product_type_id ||
      value === AnalyticsDBFields.assigned_group_id ||
      value === AnalyticsDBFields.incident_categorization_id ||
      value === AnalyticsDBFields.is_active ||
      value === AnalyticsDBFields.case_status_id ||
      value === AnalyticsDBFields.case_sub_status_id ||
      value === AnalyticsDBFields.created_by ||
      value === AnalyticsDBFields.created_at ||
      value === AnalyticsDBFields.updated_at
    ) {
      // Static standard field
      return {
        columnType: AnalyticsGroupingColumnType.STATIC,
        columnId: null,
        columnName: value,
      };
    } else {
      // Form field
      return {
        columnType: AnalyticsGroupingColumnType.FORMFIELD,
        columnId: value,
        columnName: null,
      };
    }
  };

  // Helper function to get standard field options
  const getStandardFieldOptions = () => {
    const options = [];

    // Add Product options if available
    if (productTypesResponse?.data) {
      options.push({
        id: AnalyticsDBFields.product_type_id,
        name: AnalyticsDBFieldsLabels[AnalyticsDBFields.product_type_id],
        value: AnalyticsDBFields.product_type_id,
      });
    }

    // Add Department options if available
    if (departmentGroupsResponse?.data) {
      options.push({
        id: AnalyticsDBFields.assigned_group_id,
        name: AnalyticsDBFieldsLabels[AnalyticsDBFields.assigned_group_id],
        value: AnalyticsDBFields.assigned_group_id,
      });
    }

    // Add Incident Categorization if available
    if (masterListData.IncidentCategorization?.length > 0) {
      options.push({
        id: AnalyticsDBFields.incident_categorization_id,
        name: AnalyticsDBFieldsLabels[
          AnalyticsDBFields.incident_categorization_id
        ],
        value: AnalyticsDBFields.incident_categorization_id,
      });
    }

    // Add Incident Status if available
    options.push({
      id: AnalyticsDBFields.is_active,
      name: AnalyticsDBFieldsLabels[AnalyticsDBFields.is_active],
      value: AnalyticsDBFields.is_active,
    });

    // Add Case Status if available
    if (masterListData.CaseStatus?.length > 0) {
      options.push({
        id: AnalyticsDBFields.case_status_id,
        name: AnalyticsDBFieldsLabels[AnalyticsDBFields.case_status_id],
        value: AnalyticsDBFields.case_status_id,
      });
    }

    // Add Case Sub Status if available
    if (masterListData.SubStatus?.length > 0) {
      options.push({
        id: AnalyticsDBFields.case_sub_status_id,
        name: AnalyticsDBFieldsLabels[AnalyticsDBFields.case_sub_status_id],
        value: AnalyticsDBFields.case_sub_status_id,
      });
    }

    options.push(
      {
        id: AnalyticsDBFields.created_at,
        name: AnalyticsDBFieldsLabels[AnalyticsDBFields.created_at],
        value: AnalyticsDBFields.created_at,
      },
      {
        id: AnalyticsDBFields.updated_at,
        name: AnalyticsDBFieldsLabels[AnalyticsDBFields.updated_at],
        value: AnalyticsDBFields.updated_at,
      },
      {
        id: AnalyticsDBFields.created_by,
        name: AnalyticsDBFieldsLabels[AnalyticsDBFields.created_by],
        value: AnalyticsDBFields.created_by,
      }
    );

    return options;
  };

  if (isLoading) {
    return (
      <SheetModal
        title="Loading Chart Data..."
        isOpen={isOpen}
        onClose={onClose}
        maxWidth="max-w-7xl"
      >
        <div className="py-8 px-6">
          <div className="flex items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <span className="ml-2 text-gray-600">Loading chart data...</span>
          </div>
        </div>
      </SheetModal>
    );
  }

  return (
    <div>
      <SheetModal
        title="Chart Configuration"
        isOpen={isOpen}
        onClose={handleCancel}
        onSave={handleSave}
        onCancel={handleCancel}
        saveText={isEditMode ? "Update" : "Save"}
        maxWidth="max-w-7xl"
        childClassName="min-h-0 overflow-y-auto"
      >
        <div className="py-4 px-6 h-full">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-full">
            {/* Left Preview Panel */}
            <div className="lg:col-span-4">
              <div className="bg-white rounded-xl border p-4 flex flex-col items-center">
                <div className="w-full h-48">
                  {getChartPreview(
                    selectedGraphType || selectedChart?.graphType || null
                  )}
                </div>
                <h3 className="mt-3 text-sm font-medium text-center">
                  {getChartTitle(
                    selectedGraphType || selectedChart?.graphType || null
                  )}
                </h3>
              </div>
              <button
                type="button"
                onClick={handleChangeStyle}
                className="mt-3 w-full text-center text-sm text-blue-600 hover:underline"
              >
                Change Chart Type
              </button>
            </div>

            <div className="lg:col-span-8 lg:border-l lg:pl-6 overflow-y-auto">
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold mb-4">Component</h3>

                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="componentName">
                        Component Name <span className="text-red-500">*</span>
                      </Label>
                      <Input
                        id="componentName"
                        placeholder="Enter Component Name"
                        value={formData.componentName}
                        onChange={(e) =>
                          handleInputChange("componentName", e.target.value)
                        }
                        className="mt-1"
                      />
                    </div>

                    <div className="flex gap-4">
                      <div className="flex-1">
                        <Label htmlFor="formType">Form Type</Label>
                        <Select
                          value={formData.formType}
                          onValueChange={(value) => {
                            handleInputChange("formType", value);
                            handleInputChange("formId", "");
                          }}
                        >
                          <SelectTrigger
                            className="mt-1"
                            disabled={isLoadingFormTypes}
                          >
                            <SelectValue placeholder="Select Form Type" />
                          </SelectTrigger>
                          <SelectContent>
                            {formTypes.map((ft) => (
                              <SelectItem key={ft.id} value={ft.id}>
                                {ft.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        {formTypesError && (
                          <p className="text-xs text-red-500 mt-1">
                            {formTypesError}
                          </p>
                        )}
                      </div>

                      {formData.formType && (
                        <div className="flex-1">
                          <Label htmlFor="form">Form Fields</Label>
                          <Select
                            value={formData.formId}
                            onValueChange={(value) => {
                              handleInputChange("formId", value);
                            }}
                            disabled={!formData.formType || isLoadingForms}
                          >
                            <SelectTrigger className="mt-1">
                              <SelectValue placeholder="Select Form" />
                            </SelectTrigger>
                            <SelectContent>
                              {forms.map((f) => (
                                <SelectItem key={f.id} value={f.id}>
                                  {f.name}
                                  {f.version ? ` (v${f.version})` : ""}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          {formsError && (
                            <p className="text-xs text-red-500 mt-1">
                              {formsError}
                            </p>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="flex gap-4">
                      <div className="flex-1">
                        <Label htmlFor="chartsMeasure">
                          Measure (Y axis){" "}
                          <span className="text-red-500">*</span>
                        </Label>
                        <Select
                          value={formData.chartsMeasure}
                          onValueChange={(value) => {
                            handleInputChange("chartsMeasure", value);
                            handleInputChange("chartsMeasureSubtype", "");
                          }}
                        >
                          <SelectTrigger className="mt-1">
                            <SelectValue placeholder="Select Measure" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value={ChartsMeasure.COUNT}>
                              Count
                            </SelectItem>
                            {/* <SelectItem value={ChartsMeasure.AMOUNT}>Amount</SelectItem> */}
                          </SelectContent>
                        </Select>
                      </div>

                      {formData.chartsMeasure === ChartsMeasure.AMOUNT && (
                        <div className="flex-1">
                          <Label htmlFor="chartsMeasureSubtype">
                            Measure Subtype{" "}
                            <span className="text-red-500">*</span>
                          </Label>
                          <Select
                            value={formData.chartsMeasureSubtype}
                            onValueChange={(value) =>
                              handleInputChange("chartsMeasureSubtype", value)
                            }
                          >
                            <SelectTrigger className="mt-1">
                              <SelectValue placeholder="Select Subtype" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value={ChartsMeasureSubtype.SUM}>
                                Sum
                              </SelectItem>
                              <SelectItem value={ChartsMeasureSubtype.MINIMUM}>
                                Minimum
                              </SelectItem>
                              <SelectItem value={ChartsMeasureSubtype.MAXIMUM}>
                                Maximum
                              </SelectItem>
                              <SelectItem value={ChartsMeasureSubtype.AVERAGE}>
                                Average
                              </SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      )}
                    </div>

                    <div className="flex gap-4">
                      <div className="flex-1">
                        <Label htmlFor="groupingColumn">
                          Grouping (X axis){" "}
                          <span className="text-red-500">*</span>
                        </Label>
                        <Select
                          value={
                            formData.groupingColumnName ||
                            formData.groupingFormFieldId ||
                            (formData.groupingColumnId
                              ? `level_${formData.groupingColumnId}`
                              : "") ||
                            ""
                          }
                          onValueChange={(value) => {
                            // Reset all grouping values first
                            handleInputChange("groupingColumnName", "");
                            handleInputChange("groupingColumnId", "");
                            handleInputChange("groupingColumnType", "");
                            handleInputChange("groupingFormFieldId", "");
                            handleInputChange("groupingType", "");

                            // Determine column type and set appropriate values
                            const { columnType, columnId, columnName } =
                              getColumnTypeAndId(value);

                            handleInputChange("groupingColumnType", columnType);

                            if (
                              columnType ===
                              AnalyticsGroupingColumnType.FORMFIELD
                            ) {
                              handleInputChange(
                                "groupingFormFieldId",
                                columnId
                              );
                            } else if (
                              columnType ===
                              AnalyticsGroupingColumnType.ENTITY_MAPPING
                            ) {
                              handleInputChange("groupingColumnId", columnId);
                            } else {
                              handleInputChange(
                                "groupingColumnName",
                                columnName
                              );
                            }
                          }}
                        >
                          <SelectTrigger className="mt-1">
                            <SelectValue placeholder="Select Grouping Column" />
                          </SelectTrigger>
                          <SelectContent>
                            <div className="px-2 py-1.5 text-sm font-semibold text-gray-700 bg-gray-50">
                              Standard Fields
                            </div>
                            {getStandardFieldOptions().map((field) => (
                              <SelectItem key={field.id} value={field.value}>
                                {field.name}
                              </SelectItem>
                            ))}
                            {getEntityHierarchyLevelOptions().length > 0 && (
                              <>
                                <div className="px-2 py-1.5 text-sm font-semibold text-gray-700 bg-gray-50 border-t">
                                  Entity Hierarchy
                                </div>
                                {getEntityHierarchyLevelOptions().map(
                                  (level) => (
                                    <SelectItem
                                      key={level.id}
                                      value={level.value}
                                    >
                                      {level.name}
                                    </SelectItem>
                                  )
                                )}
                              </>
                            )}
                            {formFields.length > 0 && (
                              <>
                                <div className="px-2 py-1.5 text-sm font-semibold text-gray-700 bg-gray-50 border-t">
                                  Form Fields
                                </div>
                                {formFields.map((field) => (
                                  <SelectItem key={field.id} value={field.id}>
                                    {field.name}
                                  </SelectItem>
                                ))}
                              </>
                            )}
                          </SelectContent>
                        </Select>
                      </div>

                      {/* Show Grouping Type dropdown only for date fields */}
                      {(formData.groupingColumnName ===
                        AnalyticsDBFields.created_at ||
                        formData.groupingColumnName ===
                          AnalyticsDBFields.updated_at ||
                        (formData.groupingFormFieldId &&
                          isDateField(formData.groupingFormFieldId))) && (
                        <div className="flex-1">
                          <Label htmlFor="groupingType">
                            Grouping Type{" "}
                            <span className="text-red-500">*</span>
                          </Label>
                          <Select
                            value={formData.groupingType}
                            onValueChange={(value) =>
                              handleInputChange("groupingType", value)
                            }
                          >
                            <SelectTrigger className="mt-1">
                              <SelectValue placeholder="Select Grouping Type" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value={AnalyticsGroupingType.DAY}>
                                Day
                              </SelectItem>
                              <SelectItem value={AnalyticsGroupingType.MONTH}>
                                Month
                              </SelectItem>
                              <SelectItem value={AnalyticsGroupingType.YEAR}>
                                Year
                              </SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {isStackedChart && (
                  <div className="flex gap-4">
                    <div className="flex-1">
                      <Label htmlFor="stackedGroupingColumn">
                        Grouping 2 (X axis){" "}
                        <span className="text-red-500">*</span>
                      </Label>
                      <Select
                        value={
                          formData.groupingStackedColumnName ||
                          formData.groupingStackedFormFieldId ||
                          (formData.groupingStackedColumnId
                            ? `level_${formData.groupingStackedColumnId}`
                            : "") ||
                          ""
                        }
                        onValueChange={(value) => {
                          // Reset all stacked grouping values first
                          handleInputChange("groupingStackedColumnName", "");
                          handleInputChange("groupingStackedColumnId", "");
                          handleInputChange("groupingStackedColumnType", "");
                          handleInputChange("groupingStackedFormFieldId", "");
                          handleInputChange("groupingStackedType", "");

                          // Determine column type and set appropriate values
                          const { columnType, columnId, columnName } =
                            getColumnTypeAndId(value);

                          handleInputChange(
                            "groupingStackedColumnType",
                            columnType
                          );

                          if (
                            columnType === AnalyticsGroupingColumnType.FORMFIELD
                          ) {
                            handleInputChange(
                              "groupingStackedFormFieldId",
                              columnId
                            );
                          } else if (
                            columnType ===
                            AnalyticsGroupingColumnType.ENTITY_MAPPING
                          ) {
                            handleInputChange(
                              "groupingStackedColumnId",
                              columnId
                            );
                          } else {
                            handleInputChange(
                              "groupingStackedColumnName",
                              columnName
                            );
                          }
                        }}
                      >
                        <SelectTrigger className="mt-1">
                          <SelectValue placeholder="Select Stacked Grouping Column" />
                        </SelectTrigger>
                        <SelectContent>
                          <div className="px-2 py-1.5 text-sm font-semibold text-gray-700 bg-gray-50">
                            Standard Fields
                          </div>
                          {getStandardFieldOptions().map((field) => (
                            <SelectItem key={field.id} value={field.value}>
                              {field.name}
                            </SelectItem>
                          ))}
                          {getEntityHierarchyLevelOptions().length > 0 && (
                            <>
                              <div className="px-2 py-1.5 text-sm font-semibold text-gray-700 bg-gray-50 border-t">
                                Entity Hierarchy
                              </div>
                              {getEntityHierarchyLevelOptions().map((level) => (
                                <SelectItem key={level.id} value={level.value}>
                                  {level.name}
                                </SelectItem>
                              ))}
                            </>
                          )}
                          {formFields.length > 0 && (
                            <>
                              <div className="px-2 py-1.5 text-sm font-semibold text-gray-700 bg-gray-50 border-t">
                                Form Fields
                              </div>
                              {formFields.map((field) => (
                                <SelectItem key={field.id} value={field.id}>
                                  {field.name}
                                </SelectItem>
                              ))}
                            </>
                          )}
                        </SelectContent>
                      </Select>
                    </div>

                    {/* Show Stacked Grouping Type dropdown only for date fields */}
                    {(formData.groupingStackedColumnName ===
                      AnalyticsDBFields.created_at ||
                      formData.groupingStackedColumnName ===
                        AnalyticsDBFields.updated_at ||
                      (formData.groupingStackedFormFieldId &&
                        isDateField(formData.groupingStackedFormFieldId))) && (
                      <div className="flex-1">
                        <Label htmlFor="groupingStackedType">
                          Grouping Type <span className="text-red-500">*</span>
                        </Label>
                        <Select
                          value={formData.groupingStackedType}
                          onValueChange={(value) =>
                            handleInputChange("groupingStackedType", value)
                          }
                        >
                          <SelectTrigger className="mt-1">
                            <SelectValue placeholder="Select Stacked Grouping Type" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value={AnalyticsGroupingType.DAY}>
                              Day
                            </SelectItem>
                            <SelectItem value={AnalyticsGroupingType.MONTH}>
                              Month
                            </SelectItem>
                            <SelectItem value={AnalyticsGroupingType.YEAR}>
                              Year
                            </SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    )}
                  </div>
                )}

                <div>
                  <h3 className="text-lg font-semibold mb-4">
                    Criteria filter
                  </h3>
                  <div className="mt-2 space-y-3">
                    <CriteriaFilterBuilder
                      rules={rules}
                      onChange={(newRules) => {
                        setRules(newRules);
                        // Generate pattern when rules change
                        const pattern = generatePatternFromRules(newRules);
                        setCriteriaPattern(pattern);
                      }}
                    />
                    {rules.length > 0 && (
                      <CriteriaPatternEditor
                        pattern={criteriaPattern}
                        ruleCount={rules.length}
                        onChange={setCriteriaPattern}
                      />
                    )}
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-semibold mb-4">More options</h3>

                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="sortBy">Sort By</Label>
                      <Select
                        value={formData.sortBy}
                        onValueChange={(value) =>
                          handleInputChange("sortBy", value)
                        }
                      >
                        <SelectTrigger className="mt-1">
                          <SelectValue placeholder="Select Sort Option" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem
                            value={AnalyticsSortByType.LABEL_ASCENDING}
                          >
                            Label Ascending
                          </SelectItem>
                          <SelectItem
                            value={AnalyticsSortByType.LABEL_DESCENDING}
                          >
                            Label Descending
                          </SelectItem>
                          <SelectItem
                            value={AnalyticsSortByType.VALUE_ASCENDING}
                          >
                            Value Ascending
                          </SelectItem>
                          <SelectItem
                            value={AnalyticsSortByType.VALUE_DESCENDING}
                          >
                            Value Descending
                          </SelectItem>
                          <SelectItem value={AnalyticsSortByType.NONE}>
                            None
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label htmlFor="maxGrouping">Maximum grouping</Label>
                      <Select
                        value={formData.maxGrouping?.toString() || "25"}
                        onValueChange={(value) =>
                          handleInputChange("maxGrouping", parseInt(value))
                        }
                      >
                        <SelectTrigger className="mt-1">
                          <SelectValue placeholder="Select maximum grouping" />
                        </SelectTrigger>
                        <SelectContent>
                          {Array.from(
                            { length: 15 },
                            (_, i) => (i + 1) * 5
                          ).map((value) => (
                            <SelectItem key={value} value={value.toString()}>
                              {value}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </SheetModal>
    </div>
  );
};

export default ChartStyleModal;
