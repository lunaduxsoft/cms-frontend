import React, { useState } from "react";
import SheetModal from "@/components/ui/custom/sheet-modal";
import StatCard from "@/components/ui/custom/stat-card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { CalendarIcon } from "lucide-react";
import { format } from "date-fns";
import CriteriaFilterBuilder from "@/components/forms/rule-builder/CriteriaFilterBuilder";
import CriteriaPatternEditor from "@/components/forms/rule-builder/CriteriaPatternEditor";
import { WorkflowRule } from "@/data/interfaces/workflow.interface";
import { getRequest } from "@/utils/api-functions";
import { getRuleType } from "@/utils/shared.utils";
import { RulesLogicalOperator } from "@/data/enums/workflows.enums";
import {
  CompareObjective,
  CompareType,
  DurationColumn,
  DurationType,
  GraphType,
  KpiMetric,
  AnalyticsDurationColumnType,
} from "@/data/enums/analytics.enums";
import { getKPIPreviewData } from "./kpiPreviewData";
import {
  useAddKpiMutation,
  useUpdateKpiMutation,
} from "@/store/analytics/analyticsApiSlice";
import { toast } from "sonner";

interface KPIStyleModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave?: (data: KPIStyleData) => void;
  selectedGraphType?: GraphType | null;
  prefilledData?: any;
  isLoading?: boolean;
  isEditMode?: boolean;
  kpiId?: string;
  onChangeStyle?: (currentData: any) => void;
}

interface KPIStyleData {
  componentName: string;
  formType: string;
  formId?: string;
  kpiMetric: string;
  kpiMetricSubtype?: string;
  duration: string;
  durationSubOption: string;
  customFromDate?: Date;
  customToDate?: Date;
  compareTo: string;
  compareCustomFromDate?: Date;
  compareCustomToDate?: Date;
  objective: string;
}

const KPIStyleModal: React.FC<KPIStyleModalProps> = ({
  isOpen,
  onClose,
  onSave,
  selectedGraphType,
  prefilledData,
  isLoading = false,
  isEditMode = false,
  kpiId,
  onChangeStyle,
}) => {
  const [formData, setFormData] = useState<KPIStyleData>({
    componentName: "",
    formType: "",
    formId: "",
    kpiMetric: "",
    kpiMetricSubtype: "",
    duration: "",
    durationSubOption: "",
    compareTo: "",
    objective: "",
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
      kpiMetric: "",
      kpiMetricSubtype: "",
      duration: "",
      durationSubOption: "",
      customFromDate: undefined,
      customToDate: undefined,
      compareTo: "",
      compareCustomFromDate: undefined,
      compareCustomToDate: undefined,
      objective: "",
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

  const [dateFields, setDateFields] = useState<
    Array<{ id: string; name: string }>
  >([]);
  const [isLoadingDateFields, setIsLoadingDateFields] =
    useState<boolean>(false);
  const [dateFieldsError, setDateFieldsError] = useState<string | null>(null);

  const [addKpi] = useAddKpiMutation();
  const [updateKpi] = useUpdateKpiMutation();

  const mapDurationTypeToDropdown = (apiValue: string): string => {
    const mapping: { [key: string]: string } = {
      TODAY: "Today",
      THIS_WEEK: "This Week",
      THIS_MONTH: "This Month",
      THIS_YEAR: "This Year",
      CUSTOM: "Custom",
    };
    return mapping[apiValue] || apiValue;
  };

  const mapCompareTypeToDropdown = (apiValue: string): string => {
    const mapping: { [key: string]: string } = {
      PREVIOUS_PERIOD: "Previous period",
      SAME_PERIOD_LAST_YEAR: "Same period last year",
      CUSTOM: "Custom",
    };
    return mapping[apiValue] || apiValue;
  };

  const mapObjectiveToDropdown = (apiValue: string): string => {
    const mapping: { [key: string]: string } = {
      POSITIVE: "Positive",
      NEGATIVE: "Negative",
    };
    return mapping[apiValue] || apiValue;
  };

  const mapKpiMetricToDropdown = (apiValue: string): string => {
    const mapping: { [key: string]: string } = {
      COUNT: "Count",
      AMOUNT: "Amount",
    };
    return mapping[apiValue] || apiValue;
  };

  const mapKpiMetricSubtypeToDropdown = (apiValue: string): string => {
    const mapping: { [key: string]: string } = {
      SUM: "SUM",
      MINIMUM: "MINIMUM",
      MAXIMUM: "MAXIMUM",
      AVERAGE: "AVERAGE",
    };
    return mapping[apiValue] || apiValue;
  };

  const getGraphType = (graphType: string | undefined): GraphType => {
    if (!graphType) return GraphType.BASIC;

    switch (graphType) {
      case "STANDARD":
        return GraphType.STANDARD;
      case "GROWTH_INDEX":
        return GraphType.GROWTH_INDEX;
      case "BASIC":
        return GraphType.BASIC;
      case "SCORECARD":
        return GraphType.SCORECARD;
      case "RANKINGS":
        return GraphType.RANKINGS;
      default:
        return GraphType.BASIC;
    }
  };

  React.useEffect(() => {
    if (isOpen && prefilledData) {
      // Check if this is coming from change style flow
      const isChangeStyleFlow = prefilledData.formData && prefilledData.rules;

      if (isChangeStyleFlow) {
        // Restore the previous form data
        setFormData(prefilledData.formData);
        setRules(prefilledData.rules);
        setCriteriaPattern(prefilledData.criteriaPattern || "");
      } else {
        // Normal prefill flow
        const mappedData: KPIStyleData = {
          componentName: prefilledData.name || "",
          formType: "",
          formId: "",
          kpiMetric: mapKpiMetricToDropdown(prefilledData.kpi_metric || ""),
          kpiMetricSubtype: mapKpiMetricSubtypeToDropdown(
            prefilledData.kpi_metric_subtype || ""
          ),
          duration:
            prefilledData.duration_column_name ||
            prefilledData.duration_form_field_id ||
            "",
          durationSubOption: mapDurationTypeToDropdown(
            prefilledData.duration_type || ""
          ),
          customFromDate: prefilledData.duration_custom_from_date
            ? new Date(prefilledData.duration_custom_from_date)
            : undefined,
          customToDate: prefilledData.duration_custom_to_date
            ? new Date(prefilledData.duration_custom_to_date)
            : undefined,
          compareTo: mapCompareTypeToDropdown(prefilledData.compare_type || ""),
          compareCustomFromDate: prefilledData.compare_from_date
            ? new Date(prefilledData.compare_from_date)
            : undefined,
          compareCustomToDate: prefilledData.compare_to_date
            ? new Date(prefilledData.compare_to_date)
            : undefined,
          objective: mapObjectiveToDropdown(
            prefilledData.compare_objective || ""
          ),
        };

        setFormData(mappedData);

        if (
          prefilledData.kpi_component_rules &&
          Array.isArray(prefilledData.kpi_component_rules)
        ) {
          const mappedRules: WorkflowRule[] =
            prefilledData.kpi_component_rules.map(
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
    } else if (isOpen && !prefilledData) {
      // Reset state when opening without prefilled data (create mode)
      resetState();
    }
  }, [isOpen, prefilledData]);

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
    const fetchDateFields = async () => {
      if (!formData.formId) {
        setDateFields([]);
        return;
      }
      setIsLoadingDateFields(true);
      setDateFieldsError(null);
      try {
        const response = await getRequest(
          `/forms/formfields/formId/${formData.formId}?fieldType=DATE`
        );
        if (response.success) {
          setDateFields(response.data.data || []);
        } else {
          setDateFieldsError("Failed to fetch date fields");
        }
      } catch (err: any) {
        setDateFieldsError(err?.message || "Failed to fetch date fields");
      } finally {
        setIsLoadingDateFields(false);
      }
    };
    fetchDateFields();
  }, [formData.formId]);

  // Pre-populate component name with KPI title when modal opens
  // React.useEffect(() => {
  //   if (isOpen && kpiTitle) {
  //     setFormData(prev => ({ ...prev, componentName: kpiTitle }));
  //   }
  // }, [isOpen, kpiTitle]);

  const handleInputChange = (field: keyof KPIStyleData, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const toKpiMetricEnum = (val: string): KpiMetric | undefined => {
    if (!val) return undefined;
    return val.toLowerCase() === "count" ? KpiMetric.COUNT : KpiMetric.AMOUNT;
  };

  const toDurationType = (val: string): DurationType | undefined => {
    const map: Record<string, any> = {
      today: DurationType.TODAY,
      "this week": DurationType.THIS_WEEK,
      "this month": DurationType.THIS_MONTH,
      "this year": DurationType.THIS_YEAR,
      last: DurationType.LAST,
      custom: DurationType.CUSTOM,
    };
    return map[val?.toLowerCase?.()] as any;
  };

  const toCompareType = (val: string): CompareType | undefined => {
    if (!val) return undefined;
    const l = val.toLowerCase();
    if (l === "custom") return CompareType.CUSTOM;
    if (l.includes("same period")) return CompareType.SAME_PERIOD_LAST_YEAR;
    return CompareType.PREVIOUS_PERIOD;
  };

  const toObjective = (val: string): CompareObjective | undefined => {
    if (!val) return undefined;
    return val.toLowerCase() === "positive"
      ? CompareObjective.POSITIVE
      : CompareObjective.NEGATIVE;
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
    const duration_type = toDurationType(formData.durationSubOption);
    const isFormFieldDuration =
      formData.duration &&
      formData.duration !== DurationColumn.CREATED_AT &&
      formData.duration !== DurationColumn.UPDATED_AT;
    const duration_column_name = isFormFieldDuration
      ? undefined
      : (formData.duration as DurationColumn | undefined);
    const duration_form_field_id = isFormFieldDuration
      ? formData.duration
      : undefined;
    const duration_column_type = isFormFieldDuration
      ? AnalyticsDurationColumnType.FORMFIELD
      : AnalyticsDurationColumnType.STATIC;
    const compare_type = toCompareType(formData.compareTo);
    const payload: any = {
      component_type: "KPI",
      sequence_order: 1,
      component: {
        graph_type:
          selectedGraphType ||
          (prefilledData?.graph_type
            ? getGraphType(prefilledData.graph_type)
            : selectedGraphType || GraphType.BASIC),
        name: formData.componentName,
        kpi_metric: toKpiMetricEnum(formData.kpiMetric),
        duration_type,
        ...(duration_column_name && { duration_column_name }),
        ...(duration_form_field_id && { duration_form_field_id }),
        duration_column_type,
        rules: transformRulesForPayload(rules),
      },
    };

    if (
      formData.kpiMetric.toLowerCase() === "amount" &&
      formData.kpiMetricSubtype
    ) {
      payload.component.kpi_metric_subtype = formData.kpiMetricSubtype;
    }

    if (duration_type === "CUSTOM") {
      if (formData.customFromDate)
        payload.component.duration_custom_from_date = new Date(
          formData.customFromDate
        ).toISOString();
      if (formData.customToDate)
        payload.component.duration_custom_to_date = new Date(
          formData.customToDate
        ).toISOString();
    }

    if (compare_type) {
      payload.component.compare_type = compare_type;
      if (compare_type === "CUSTOM") {
        if (formData.compareCustomFromDate)
          payload.component.compare_from_date = new Date(
            formData.compareCustomFromDate
          ).toISOString();
        if (formData.compareCustomToDate)
          payload.component.compare_to_date = new Date(
            formData.compareCustomToDate
          ).toISOString();
      }
    }

    const objective = toObjective(formData.objective);
    if (objective) payload.component.compare_objective = objective;

    try {
      if (isEditMode && kpiId) {
        // Update existing KPI
        const response = await updateKpi({ kpiId, payload }).unwrap();
        toast.success(response.message || "KPI updated successfully");
      } else {
        // Create new KPI
        const response = await addKpi(payload).unwrap();
        toast.success(response.message || "KPI saved successfully");
      }

      if (onSave) {
        onSave(payload);
      }
      resetState();
      onClose();
    } catch (error: any) {
      const errorMessage = isEditMode
        ? "Failed to update KPI"
        : "Failed to save KPI";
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
      };
      onChangeStyle(currentData);
    } else {
      // Fallback: Close the current KPIStyleModal and go back to KPISelectorModal
      resetState();
      onClose();
    }
  };

  if (isLoading) {
    return (
      <SheetModal
        title="Loading KPI Data..."
        isOpen={isOpen}
        onClose={onClose}
        maxWidth="max-w-5xl"
      >
        <div className="py-8 px-6">
          <div className="flex items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <span className="ml-2 text-gray-600">Loading KPI data...</span>
          </div>
        </div>
      </SheetModal>
    );
  }

  return (
    <div>
      <SheetModal
        title="Standard KPI"
        isOpen={isOpen}
        onClose={handleCancel}
        onSave={handleSave}
        onCancel={handleCancel}
        saveText={isEditMode ? "Update" : "Save"}
        maxWidth="max-w-5xl"
        childClassName="min-h-0 overflow-y-auto"
      >
        <div className="py-4 px-6 h-full">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-full">
            {/* Left Preview Panel */}
            <div className="lg:col-span-4">
              {(() => {
                const currentGraphType =
                  selectedGraphType ||
                  (prefilledData?.graph_type
                    ? getGraphType(prefilledData.graph_type)
                    : selectedGraphType || GraphType.BASIC);
                const previewData = getKPIPreviewData(currentGraphType);
                return (
                  <StatCard
                    {...previewData}
                    graphType={currentGraphType}
                    size="md"
                  />
                );
              })()}
              <button
                type="button"
                onClick={handleChangeStyle}
                className="mt-3 w-full text-center text-sm text-blue-600 hover:underline"
              >
                Change Style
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
                            handleInputChange("duration", "");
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
                          <Label htmlFor="form">Form</Label>
                          <Select
                            value={formData.formId}
                            onValueChange={(value) => {
                              handleInputChange("formId", value);
                              handleInputChange("duration", "");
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
                        <Label htmlFor="kpiMetric">
                          KPI Metric <span className="text-red-500">*</span>
                        </Label>
                        <Select
                          value={formData.kpiMetric}
                          onValueChange={(value) => {
                            handleInputChange("kpiMetric", value);
                            handleInputChange("kpiMetricSubtype", "");
                          }}
                        >
                          <SelectTrigger className="mt-1">
                            <SelectValue placeholder="Select KPI Metric" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Count">Count</SelectItem>
                            <SelectItem value="Amount">Amount</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      {formData.kpiMetric.toLowerCase() === "amount" && (
                        <div className="flex-1">
                          <Label htmlFor="kpiMetricSubtype">
                            KPI Metric Subtype{" "}
                            <span className="text-red-500">*</span>
                          </Label>
                          <Select
                            value={formData.kpiMetricSubtype}
                            onValueChange={(value) =>
                              handleInputChange("kpiMetricSubtype", value)
                            }
                          >
                            <SelectTrigger className="mt-1">
                              <SelectValue placeholder="Select KPI Metric SubType" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="SUM">Sum</SelectItem>
                              <SelectItem value="MINIMUM">Minimum</SelectItem>
                              <SelectItem value="MAXIMUM">Maximum</SelectItem>
                              <SelectItem value="AVERAGE">Average</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      )}
                    </div>

                    <div className="flex gap-4">
                      <div className="flex-1">
                        <Label htmlFor="duration">
                          Duration <span className="text-red-500">*</span>
                        </Label>
                        <Select
                          value={formData.duration}
                          onValueChange={(value) => {
                            handleInputChange("duration", value);
                            handleInputChange("durationSubOption", "");
                          }}
                        >
                          <SelectTrigger
                            className="mt-1"
                            disabled={isLoadingDateFields}
                          >
                            <SelectValue placeholder="Select Duration" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="created_at">
                              Created at
                            </SelectItem>
                            <SelectItem value="updated_at">
                              Updated at
                            </SelectItem>
                            {dateFields.length > 0 && (
                              <>
                                {dateFields.map((df) => (
                                  <SelectItem key={df.id} value={df.id}>
                                    {df.name}
                                  </SelectItem>
                                ))}
                              </>
                            )}
                          </SelectContent>
                        </Select>
                        {dateFieldsError && (
                          <p className="text-xs text-red-500 mt-1">
                            {dateFieldsError}
                          </p>
                        )}
                      </div>

                      {formData.duration && (
                        <div className="flex-1">
                          <Label htmlFor="durationSubOption">
                            Time Period <span className="text-red-500">*</span>
                          </Label>
                          <Select
                            value={formData.durationSubOption}
                            onValueChange={(value) =>
                              handleInputChange("durationSubOption", value)
                            }
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select Time Period" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="Today">Today</SelectItem>
                              <SelectItem value="This Week">
                                This Week
                              </SelectItem>
                              <SelectItem value="This Month">
                                This Month
                              </SelectItem>
                              <SelectItem value="This Year">
                                This Year
                              </SelectItem>
                              <SelectItem value="Last">Last</SelectItem>
                              <SelectItem value="Custom">Custom</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      )}
                    </div>

                    {formData.durationSubOption === "Custom" && (
                      <div className="flex gap-4">
                        <div className="flex-1">
                          <Label>Custom From Date</Label>
                          <Popover>
                            <PopoverTrigger asChild>
                              <Button
                                variant="outline"
                                className="w-full justify-start text-left font-normal mt-1"
                              >
                                <CalendarIcon className="mr-2 h-4 w-4" />
                                {formData.customFromDate
                                  ? format(formData.customFromDate, "PPP")
                                  : "Pick a date"}
                              </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0">
                              <Calendar
                                mode="single"
                                selected={formData.customFromDate}
                                onSelect={(date) =>
                                  handleInputChange("customFromDate", date)
                                }
                                initialFocus
                              />
                            </PopoverContent>
                          </Popover>
                        </div>
                        <div className="flex-1">
                          <Label>Custom To Date</Label>
                          <Popover>
                            <PopoverTrigger asChild>
                              <Button
                                variant="outline"
                                className="w-full justify-start text-left font-normal mt-1"
                              >
                                <CalendarIcon className="mr-2 h-4 w-4" />
                                {formData.customToDate
                                  ? format(formData.customToDate, "PPP")
                                  : "Pick a date"}
                              </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0">
                              <Calendar
                                mode="single"
                                selected={formData.customToDate}
                                onSelect={(date) =>
                                  handleInputChange("customToDate", date)
                                }
                                initialFocus
                              />
                            </PopoverContent>
                          </Popover>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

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

                {/* Only show Comparison Indicators if graph type is not BASIC */}
                {(() => {
                  const currentGraphType =
                    selectedGraphType ||
                    (prefilledData?.graph_type
                      ? getGraphType(prefilledData.graph_type)
                      : GraphType.BASIC);
                  return (
                    currentGraphType !== GraphType.BASIC && (
                      <div>
                        <h3 className="text-lg font-semibold mb-4">
                          Comparison Indicator
                        </h3>

                        <div className="space-y-4">
                          <div>
                            <Label htmlFor="compareTo">Compare to</Label>
                            <Select
                              value={formData.compareTo}
                              onValueChange={(value) => {
                                handleInputChange("compareTo", value);
                                // Reset custom dates when changing comparison type
                                if (value !== "Custom") {
                                  handleInputChange(
                                    "compareCustomFromDate",
                                    undefined
                                  );
                                  handleInputChange(
                                    "compareCustomToDate",
                                    undefined
                                  );
                                }
                              }}
                            >
                              <SelectTrigger className="mt-1">
                                <SelectValue placeholder="Select Comparison" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="Previous period">
                                  Previous period
                                </SelectItem>
                                <SelectItem value="Same period last year">
                                  Same period last year
                                </SelectItem>
                                <SelectItem value="Custom">Custom</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>

                          {formData.compareTo === "Custom" && (
                            <div className="flex gap-4">
                              <div className="flex-1">
                                <Label>Custom From Date</Label>
                                <Popover>
                                  <PopoverTrigger asChild>
                                    <Button
                                      variant="outline"
                                      className="w-full justify-start text-left font-normal mt-1"
                                    >
                                      <CalendarIcon className="mr-2 h-4 w-4" />
                                      {formData.compareCustomFromDate
                                        ? format(
                                            formData.compareCustomFromDate,
                                            "PPP"
                                          )
                                        : "Pick a date"}
                                    </Button>
                                  </PopoverTrigger>
                                  <PopoverContent className="w-auto p-0">
                                    <Calendar
                                      mode="single"
                                      selected={formData.compareCustomFromDate}
                                      onSelect={(date) =>
                                        handleInputChange(
                                          "compareCustomFromDate",
                                          date
                                        )
                                      }
                                      initialFocus
                                    />
                                  </PopoverContent>
                                </Popover>
                              </div>
                              <div className="flex-1">
                                <Label>Custom To Date</Label>
                                <Popover>
                                  <PopoverTrigger asChild>
                                    <Button
                                      variant="outline"
                                      className="w-full justify-start text-left font-normal mt-1"
                                    >
                                      <CalendarIcon className="mr-2 h-4 w-4" />
                                      {formData.compareCustomToDate
                                        ? format(
                                            formData.compareCustomToDate,
                                            "PPP"
                                          )
                                        : "Pick a date"}
                                    </Button>
                                  </PopoverTrigger>
                                  <PopoverContent className="w-auto p-0">
                                    <Calendar
                                      mode="single"
                                      selected={formData.compareCustomToDate}
                                      onSelect={(date) =>
                                        handleInputChange(
                                          "compareCustomToDate",
                                          date
                                        )
                                      }
                                      initialFocus
                                    />
                                  </PopoverContent>
                                </Popover>
                              </div>
                            </div>
                          )}

                          <div>
                            <Label htmlFor="objective">Objective</Label>
                            <Select
                              value={formData.objective}
                              onValueChange={(value) =>
                                handleInputChange("objective", value)
                              }
                            >
                              <SelectTrigger className="mt-1">
                                <SelectValue placeholder="Select Objective" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="Positive">
                                  Positive
                                </SelectItem>
                                <SelectItem value="Negative">
                                  Negative
                                </SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        </div>
                      </div>
                    )
                  );
                })()}
              </div>
            </div>
          </div>
        </div>
      </SheetModal>
    </div>
  );
};

export default KPIStyleModal;
