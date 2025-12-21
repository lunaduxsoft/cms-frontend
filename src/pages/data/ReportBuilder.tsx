/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unused-vars */
import { useState, useMemo, useCallback, useEffect } from "react";
import { Button } from "@/components/ui/button";
import PageTitle from "@/components/ui/custom/page-title";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { AppDispatch } from "@/store/store";
import { useDispatch } from "react-redux";
import { cn } from "@/lib/utils";
import SheetModal from "@/components/ui/custom/sheet-modal";
import { WorkflowRule } from "@/data/interfaces/workflow.interface";
import { fetchMasterData } from "@/store/workspace_settings/customisation/masterListSlice";
import { RulesLogicalOperator } from "@/data/enums/workflows.enums";
import { ReportDBFields, RuleType } from "@/data/enums/analytics.enums";
import { DataTable } from "@/components/table/Datatable";
import { SortingState, ColumnDef } from "@tanstack/react-table";
import { useForm } from "react-hook-form";
import { Report } from "@/data/interfaces/report.interface";
import { useSearchParams } from "react-router-dom";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { getRequest } from "@/utils/api-functions";
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
  DragOverlay,
  rectIntersection,
} from "@dnd-kit/core";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import CriteriaFilterBuilder from "@/components/forms/rule-builder/CriteriaFilterBuilder";
import {
  useGetFilterMetadataQuery,
  useGetReportsQuery,
  useAddReportMutation,
  useGenerateReportNewMutation,
} from "@/store/reports/reportApiSlice";
import {
  Plus,
  Minus,
  ArrowLeft,
  ArrowRight,
  Search,
  LucideGripVertical,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { usePermissions } from "@/routes/context/PermissionContext";
import { actionPermissions } from "@/routes/constants/permissionRouteMapping";
import { handleError } from "@/utils/shared.utils";
import { toastApi } from "@/components/toast/ToastProvider";
// import { RefreshCw } from "lucide-react";

interface FormType {
  id: string;
  name: string;
  form_entry_type: "SINGLE" | string;
}

interface Form {
  id: string;
  name: string;
  description: string;
  version: string;
  isActive: boolean;
  form_entry_type: "SINGLE" | "MULTI" | string; // add this
}

interface FormField {
  id: string;
  name: string;
  sequence_order: number;
  tooltip: string | null;
  isQuickAddEnabled: boolean;
  validation_rules: string | null;
  field: {
    id: string;
    name: string;
    type: string;
  } | null;
}

interface ColumnWithSequence {
  id: string;
  name: string;
  sequence_order: number;
}

interface MetadataColumn {
  id: string;
  name: string;
  label?: string;
  type: "metadata";
  api_key?: string;
  level_hierarchy?: number;
  source: "entity_level" | "field";
}

interface FormFieldColumn {
  id: string;
  name: string;
  type: "form_field";
  form_field_id: string;
}

const ReportBuilder = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { hasPermission } = usePermissions();
  const [searchQuery, setSearchQuery] = useState("");
  const [sorting, setSorting] = useState<SortingState>([]);
  const [pagination, setPagination] = useState({
    pageIndex: 0,
    pageSize: 10,
  });
  const [columnVisibility, setColumnVisibility] = useState({});

  const [criteriaPattern, setCriteriaPattern] = useState<string>("");
  const [activeStep, setActiveStep] = useState(1);
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [selectedFormType, setSelectedFormType] = useState<string>("");
  const [selectedForm, setSelectedForm] = useState<string>("");
  const [selectedColumns, setSelectedColumns] = useState<ColumnWithSequence[]>(
    []
  );
  const [formTypes, setFormTypes] = useState<FormType[]>([]);
  const [forms, setForms] = useState<Form[]>([]);
  const [formFields, setFormFields] = useState<FormField[]>([]);
  const [isLoadingFormTypes, setIsLoadingFormTypes] = useState(false);
  const [isLoadingForms, setIsLoadingForms] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeDraggedItem, setActiveDraggedItem] = useState<string | null>(
    null
  );
  const [searchAvailable, setSearchAvailable] = useState("");
  const [searchSelected, setSearchSelected] = useState("");
  const canWrite = hasPermission(actionPermissions.CREATE_REPORTS);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<Partial<Report>>();
  const [reportName, setReportName] = useState("");
  // Fetch reports data
  const { data: reportsData, isLoading } = useGetReportsQuery({
    page: pagination.pageIndex + 1,
    limit: pagination.pageSize,
    search: searchQuery,
  });
  const [selectedForms, setSelectedForms] = useState<string[]>([]);

  const toggleForm = (id: string) => {
    setSelectedForms(
      (prev) =>
        prev.includes(id)
          ? prev.filter((item) => item !== id) // remove
          : [...prev, id] // add
    );
  };

  const [addReport, { isLoading: isAddingReport }] = useAddReportMutation();
  // const [updateReport, { isLoading: isUpdatingReport }] = useUpdateReportMutation();
  // const [deleteReport, { isLoading: isDeletingReport }] = useDeleteReportMutation();
  // const [generateReport, { isLoading: isGeneratingReport }] = useGenerateReportMutation();

  type ColumnOption = MetadataColumn | FormFieldColumn;

  const { data: filterMetadata } = useGetFilterMetadataQuery();

  //pformtype multi
  const handleFormTypeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const values = Array.from(e.target.selectedOptions).map((opt) => opt.value);
    setSelectedFormTypes(values);
  };

  const toggleFormType = (id: string) => {
    setSelectedFormTypes(
      (prev) =>
        prev.includes(id)
          ? prev.filter((item) => item !== id) // remove
          : [...prev, id] // add
    );
  };
  const [selectedFormTypes, setSelectedFormTypes] = useState<string[]>([]);

  //for multi metadeta

  const [rules, setRules] = useState<Array<any>>([]);
  const [multicolumns, setColumns] = useState<Array<any>>([]);
  const [caseDetails, setCaseDetails] = useState<Array<any>>([]);
  const [isLoadingMeta, setIsLoadingMeta] = useState(false);
  const loadMultipleFormMetadata = async (formIds: number[]) => {
    try {
      if (!formIds || formIds.length === 0) {
        setRules([]);
        setCaseDetails([]);
        setColumns([]);
        return;
      }

      setIsLoadingMeta(true);

      // const responses = await Promise.all(
      //   formIds.map((id) => api.get(`/meta-data?formId=${id}`))
      // );

      const responses = await Promise.all(
        selectedForms.map((id) => getRequest(`/meta-data?formId=${id}`))
      );

      const allRules: any[] = [];
      const allCaseDetails: any[] = [];
      const allColumns: any[] = [];

      responses.forEach((res) => {
        allRules.push(...res.data.rules);
        allCaseDetails.push(...res.data.case_details);
        allColumns.push(...res.data.columns);
      });

      // Remove duplicates by id
      const uniqueRules = Array.from(
        new Map(allRules.map((r) => [r.id, r])).values()
      );
      const uniqueCaseDetails = Array.from(
        new Map(allCaseDetails.map((c) => [c.id, c])).values()
      );
      const uniqueColumns = Array.from(
        new Map(allColumns.map((col) => [col.id, col])).values()
      );

      setRules(uniqueRules);
      setCaseDetails(uniqueCaseDetails);
      setColumns(uniqueColumns);
    } catch (err) {
      console.error(err);
      toastApi.error("Error loading form metadata");
    } finally {
      setIsLoadingMeta(false);
    }
  };

  // Add these new mutations to the component
  const [generateReportNew, { isLoading: isGeneratingNewReport }] =
    useGenerateReportNewMutation();
  // Add navigate hook
  const navigate = useNavigate();
  // eslint-disable-next-line react-hooks/rules-of-hooks
  const [searchParams] = useSearchParams();
  const reportNameFromUrl = searchParams.get("reportName"); // null if not present

  const isDuplicateReportName = (name: string) => {
    if (!reportNameFromUrl) return false;

    return reportNameFromUrl.trim().toLowerCase() === name.trim().toLowerCase();
  };

  // const handleNextStep = () => {
  //   const trimmedName = reportName.trim();

  //   if (!trimmedName) {
  //     reportError("Report name is required");
  //     return;
  //   }

  //   if (isDuplicateReportName(trimmedName)) {
  //     reportError("Duplicate report name is not allowed");
  //     return;
  //   }

  //   // ✅ move to next step
  //   setActiveStep((prev) => prev + 1);
  // };

  // Fetch master data for fraud nature
  useEffect(() => {
    dispatch(fetchMasterData({ key: "FraudNature" }));
  }, [dispatch]);
  //p

  // Fetch form types
  useEffect(() => {
    const fetchFormTypes = async () => {
      setIsLoadingFormTypes(true);
      setError(null);
      try {
        const response = await getRequest("/form-type/dropdown/list");
        if (!response.success) {
          throw new Error(
            `Failed to fetch form types: ${response || "Unknown error"}`
          );
        }
        setFormTypes(response.data.data);

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
      } catch (error: any) {
        handleError(error);
      } finally {
        setIsLoadingFormTypes(false);
      }
    };

    fetchFormTypes();
  }, []);

  // // Fetch forms when form type changes
  // useEffect(() => {
  //   const fetchForms = async () => {
  //     if (!selectedFormType) {
  //       setForms([]);
  //       return;
  //     }

  //     setIsLoadingForms(true);
  //     setError(null);
  //     try {
  //       const response = await getRequest(
  //         `/forms/form-type/${selectedFormType}`
  //       );
  //       if (!response.success) {
  //         throw new Error(
  //           `Failed to fetch forms: ${response || "Unknown error"}`
  //         );
  //       }
  //       setForms(response.data.data);
  //       console.log("Form Type with SINGLE:", response.data.data);
  //       setSelectedForm(""); // Reset selected form when form type changes
  //       // eslint-disable-next-line @typescript-eslint/no-explicit-any
  //     } catch (error: any) {
  //       handleError(error);
  //     } finally {
  //       setIsLoadingForms(false);
  //     }
  //   };

  //   fetchForms();
  // }, [selectedFormType]);
  //new
  useEffect(() => {
    const fetchForms = async () => {
      if (!selectedFormTypes || selectedFormTypes.length === 0) {
        setForms([]);
        return;
      }

      setIsLoadingForms(true);
      setError(null);

      try {
        const allForms: any[] = [];

        // Fetch each form type one by one
        for (const typeId of selectedFormTypes) {
          const response = await getRequest(`/forms/form-type/${typeId}`);

          if (!response.success) {
            throw new Error(`Failed fetching forms for type ${typeId}`);
          }

          // Add forms to list
          allForms.push(...response.data.data);

          console.log("Forms of type:", typeId, response.data.data);
        }

        // Remove duplicates by id
        const uniqueForms = Array.from(
          new Map(allForms.map((f) => [f.id, f])).values()
        );

        setForms(uniqueForms);
        setSelectedForm("");
      } catch (error: any) {
        handleError(error);
      } finally {
        setIsLoadingForms(false);
      }
    };

    fetchForms();
  }, [selectedFormTypes]);

  // Fetch form fields when form changes
  //old
  // useEffect(() => {
  //   const fetchFormFields = async () => {
  //     if (!selectedForm) {
  //       setFormFields([]);
  //       setSelectedColumns([]);
  //       return;
  //     }

  //     setError(null);
  //     try {
  //       const response = await getRequest(
  //         `/forms/formfields/formId/${selectedForm}`
  //       );
  //       if (!response.success) {
  //         throw new Error(
  //           `Failed to fetch form fields: ${response || "Unknown error"}`
  //         );
  //       }
  //       const fields = response.data.data;
  //       setFormFields(fields);
  //       setSelectedColumns([]); // Reset selected columns when form changes
  //       // eslint-disable-next-line @typescript-eslint/no-explicit-any
  //     } catch (error: any) {
  //       handleError(error);
  //     }
  //   };

  //   fetchFormFields();
  // }, [selectedForm]);
  //---new
  useEffect(() => {
    const fetchFormFields = async () => {
      if (!selectedForms || selectedForms.length === 0) {
        setFormFields([]);
        setSelectedColumns([]);
        return;
      }

      setError(null);

      try {
        const allFields: any[] = [];

        // Loop through each selected form and fetch fields
        for (const formId of selectedForms) {
          const response = await getRequest(
            `/forms/formfields/formId/${formId}`
          );
          if (!response.success) {
            throw new Error(`Failed to fetch form fields for form ${formId}`);
          }
          allFields.push(...response.data.data);
        }

        setFormFields(allFields);
        setSelectedColumns([]); // Reset selected columns when forms change
      } catch (error: any) {
        handleError(error);
      }
    };

    fetchFormFields();
  }, [selectedForms]);

  //
  const availableColumns = useMemo(() => {
    const columns: ColumnOption[] = [];

    // Add metadata columns first
    if (filterMetadata?.data) {
      filterMetadata.data.forEach((metadata) => {
        if (metadata.entity_levels) {
          // Handle entity levels (Zone, State, City, etc.)
          metadata.entity_levels.forEach((level) => {
            if (level.is_active) {
              columns.push({
                id: `entity_level_${level.level_hierarchy}`,
                name: level.name,
                type: "metadata",
                level_hierarchy: level.level_hierarchy,
                source: "entity_level",
              });
            }
          });
        } else if (metadata.api_key && metadata.name) {
          // Handle other fields (created_at, product_type_id, etc.)
          columns.push({
            id: `field_${metadata.api_key}`,
            name: metadata.name,
            label: metadata.label,
            type: "metadata",
            api_key: metadata.api_key,
            source: "field",
          });
        }
      });
    }

    // Add form fields
    if (formFields) {
      formFields.forEach((field) => {
        columns.push({
          id: field.id,
          name: field.name,
          type: "form_field",
          form_field_id: field.id,
        });
      });
    }

    return columns;
  }, [filterMetadata?.data, formFields]);

  // Filter out already selected columns
  const filteredAvailableColumns = useMemo(() => {
    return availableColumns
      .filter(
        (col) => !selectedColumns.some((selected) => selected.id === col.id)
      )
      .filter((col) =>
        col.name.toLowerCase().includes(searchAvailable.toLowerCase())
      );
  }, [availableColumns, selectedColumns, searchAvailable]);

  const filteredSelectedColumns = useMemo(() => {
    return selectedColumns.filter((col) =>
      col.name.toLowerCase().includes(searchSelected.toLowerCase())
    );
  }, [selectedColumns, searchSelected]);

  const SortableColumn = ({
    column,
    onRemove,
  }: {
    column: string;
    onRemove: (column: string) => void;
  }) => {
    const {
      attributes,
      listeners,
      setNodeRef,
      transform,
      transition,
      isDragging,
    } = useSortable({ id: column });

    const style = {
      transform: CSS.Transform.toString(transform),
      transition: isDragging ? "none" : transition,
      opacity: isDragging ? 0.3 : 1,
    };

    const columnData = availableColumns.find((col) => col.id === column);
    let displayName = columnData?.name || column;

    if (columnData?.type === "metadata") {
      if (columnData.source === "entity_level") {
        displayName = columnData.name;
      } else if (columnData.source === "field") {
        displayName = columnData.label || columnData.name;
      }
    } else if (columnData?.type === "form_field") {
      displayName = columnData.name;
    }

    return (
      <div
        ref={setNodeRef}
        style={style}
        {...attributes}
        className="flex items-center justify-between bg-white border border-gray-200 rounded-lg px-4 py-2 text-gray-900 font-normal text-base gap-2"
      >
        <div {...listeners} className="flex items-center gap-2">
          <LucideGripVertical className="h-4 w-4 text-gray-400 cursor-grab" />
          <span className="flex-1 min-w-0 max-w-[90%] text-sm">
            {displayName}
          </span>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onRemove(column)}
          className="w-6 h-6 flex-shrink-0 rounded-full bg-red-500 text-white flex items-center justify-center text-lg hover:bg-red-600"
        >
          <Minus size={14} />
        </Button>
      </div>
    );
  };

  const ColumnPreview = ({ column }: { column: string }) => {
    return (
      <div
        className="p-4 border rounded-lg bg-white shadow-2xl opacity-90 w-[350px]"
        style={{ pointerEvents: "none" }}
      >
        <div className="flex items-center gap-2">
          <LucideGripVertical className="text-gray-500" />
          <h4 className="font-medium text-sm text-gray-800">{column}</h4>
        </div>
      </div>
    );
  };

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 20 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const handleDragStart = (event: any) => {
    const { active } = event;
    setActiveDraggedItem(active.id);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveDraggedItem(null);

    if (!over || active.id === over.id) return;

    // Use id for reordering
    const oldIndex = selectedColumns.findIndex((col) => col.id === active.id);
    const newIndex = selectedColumns.findIndex((col) => col.id === over.id);

    if (oldIndex !== -1 && newIndex !== -1) {
      const newColumns = [...selectedColumns];
      const [movedColumn] = newColumns.splice(oldIndex, 1);
      newColumns.splice(newIndex, 0, movedColumn);
      // Update sequence numbers to match array indices
      const updatedColumns = newColumns.map((col, index) => ({
        ...col,
        sequence_order: index,
      }));
      setSelectedColumns(updatedColumns);
    }
  };

  const handleDragCancel = () => {
    setActiveDraggedItem(null);
  };

  // Columns definition
  const columns: ColumnDef<Report, unknown>[] = useMemo(
    () => [
      // {
      //   id: "actions",
      //   header: "",
      //   size: 50,
      //   cell: () => (
      //     <Button variant="ghost" size="icon" className="h-8 w-8">
      //       <MoreVertical size={16} />
      //     </Button>
      //   ),
      // },
      {
        accessorKey: "name",
        header: "Report Name",
        size: 200,
        cell: ({ getValue }) => (
          <span className="text-blue-600 cursor-pointer hover:underline">
            {getValue() as string}
          </span>
        ),
      },
      {
        accessorKey: "description",
        header: "Description",
        size: 200,
      },
      {
        accessorKey: "created",
        header: "Created By",
        size: 150,
        cell: ({ row }) => {
          const { first_name, middle_name, last_name } = row.original.created;
          return [first_name, middle_name, last_name].filter(Boolean).join(" ");
        },
      },
      {
        accessorKey: "created_at",
        header: "Created At",
        size: 150,
        cell: ({ getValue }) => {
          const date = new Date(getValue() as string);
          return date.toLocaleDateString("en-US", {
            year: "numeric",
            month: "short",
            day: "numeric",
          });
        },
      },
      // {
      //   id: "action",
      //   header: "Action",
      //   size: 120,
      //   cell: ({ row }) => (
      //     <div className="flex gap-2">
      //       <Button
      //         variant="outline"
      //         size="sm"
      //         className="text-blue-600 h-8"
      //         onClick={() => handleDownload(row.original.id)}
      //         disabled={isGeneratingReport}
      //       >
      //         {isGeneratingReport ? "Generating..." : "Download"}
      //       </Button>
      //     </div>
      //   ),
      // },
      {
        id: "action",
        header: "Action",
        size: 300,
        cell: ({ row }) => {
          const { id } = row.original;
          return (
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleDownloadNew(id)}
                disabled={isGeneratingNewReport}
              >
                {isGeneratingNewReport ? "Generating..." : "Generate Report"}
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleViewHistory(id)}
              >
                History
              </Button>
            </div>
          );
        },
      },
    ],
    [isGeneratingNewReport]
  );

  const handleSearch = (value: string) => {
    setSearchQuery(value);
  };

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const handlePaginationChange = (newPagination: any) => {
    setPagination(newPagination);
  };

  const handleAddNew = () => {
    setIsSheetOpen(true);
    reset();
  };

  const handleModalClose = () => {
    setIsSheetOpen(false);
    setActiveStep(1);
    reset();
  };

  const handleNextStep = () => {
    if (selectedForms.length === 0) {
      toastApi.error("Please select a form to proceed");
      return;
    }

    if (activeStep === 1) {
      setActiveStep(2);
    } else {
      handleSubmit(onSubmit)();
    }
    const trimmedName = reportName.trim();

    if (!trimmedName) {
      reportError("Report name is required");
      return;
    }

    if (isDuplicateReportName(trimmedName)) {
      reportError("Duplicate report name is not allowed");
      return;
    }

    // ✅ move to next step
    setActiveStep((prev) => prev + 1);
  };

  const handlePrevStep = () => {
    setActiveStep(1);
  };

  const onSubmit = async (data: Partial<Report>) => {
    if (!selectedColumns || selectedColumns.length === 0) {
      toastApi.error(
        "Please select at least one column to generate the report."
      );
      return;
    }
    try {
      // Separate metadata and form field columns
      const metadataColumns = selectedColumns.filter((columnItem) => {
        // Check if this column ID matches any metadata column in availableColumns
        const columnData = availableColumns.find(
          (col) => col.id === columnItem.id
        );
        return columnData?.type === "metadata";
      });

      const formFieldColumns = selectedColumns.filter((columnItem) => {
        // Check if this column ID matches any form field column in availableColumns
        const columnData = availableColumns.find(
          (col) => col.id === columnItem.id
        );
        return columnData?.type === "form_field";
      });

      // Prepare case_details array - only include metadata columns
      const case_details = metadataColumns.map((columnItem) => {
        const columnData = availableColumns.find(
          (col) => col.id === columnItem.id
        ) as MetadataColumn;

        if (columnData.source === "entity_level") {
          return {
            sequence_order: columnItem.sequence_order + 1,
            column_id: columnData.level_hierarchy?.toString(),
          };
        }
        return {
          sequence_order: columnItem.sequence_order + 1,
          column_name: columnData.api_key,
        };
      });

      const sortedCaseDetails = [...case_details].sort(
        (a, b) => a.sequence_order - b.sequence_order
      );

      const columns = formFieldColumns.map((columnItem) => {
        const columnData = availableColumns.find(
          (col) => col.id === columnItem.id
        ) as FormFieldColumn;
        return {
          sequence_order: columnItem.sequence_order + 1, // Use the actual sequence_order from selectedColumns
          form_field_id: columnData.form_field_id,
        };
      });
      // Sort columns by sequence_order before submitting
      const sortedColumns = [...columns].sort(
        (a, b) => a.sequence_order - b.sequence_order
      );

      // Transform rules for API format with column_type and enums
      const transformedRulesForPayload = rules.map((rule, idx) => {
        const sequence_order = rule.sequence_order || idx + 1;
        const isEntityMapping =
          rule.rule_type === "ENTITY_MAPPING" ||
          (rule.column_name || "").startsWith("level_");
        const isStatic = rule.rule_type === "STATIC";

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const baseRulePayload: any = {
          logical_operator: rule.logical_operator || "AND",
          operator: rule.operator,
          values: rule.values,
          sequence_order,
          column_type: isEntityMapping
            ? RuleType.ENTITY_MAPPING
            : isStatic
            ? RuleType.STATIC
            : RuleType.FORMFIELD,
        };

        if (isEntityMapping) {
          const levelId =
            rule.column_id || rule.column_name?.split("_")[1] || "";
          return {
            ...baseRulePayload,
            column_id: levelId,
          };
        }

        const nameKey = rule.column_name as keyof typeof ReportDBFields;
        const coerced = ReportDBFields[nameKey] || rule.column_name;
        return {
          ...baseRulePayload,
          column_name: coerced,
        };
      });

      // Validate rules: no rule should be empty or invalid
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      // const isRuleValid = (rule: any) => {
      //   // Must have either column_name or column_id, must have operator, and values must be a non-empty array
      //   const hasColumn = rule.column_name || rule.column_id;
      //   const hasOperator = rule.operator;
      //   const hasValues =
      //     Array.isArray(rule.values) &&
      //     rule.values.length > 0 &&
      //     rule.values.every(
      //       // eslint-disable-next-line @typescript-eslint/no-explicit-any
      //       (v: any) => v !== null && v !== undefined && String(v).trim() !== ""
      //     );
      //   return hasColumn && hasOperator && hasValues;
      // };

      const OPERATORS_WITHOUT_VALUES = [
        "TODAY",
        "YESTERDAY",
        "TILL_TODAY",
        "TILL_YESTERDAY",
        "THIS_WEEK",
        "LAST_WEEK",
        "THIS_MONTH",
        "LAST_MONTH",
      ];

      const isRuleValid = (rule: any) => {
        // Must have either column_name or column_id
        const hasColumn = !!(rule.column_name || rule.column_id);

        // Must have operator
        const hasOperator = !!rule.operator;

        // Operators like LAST_MONTH do NOT need values
        if (OPERATORS_WITHOUT_VALUES.includes(rule.operator)) {
          return hasColumn && hasOperator;
        }

        // Default behaviour (existing logic)
        const hasValues =
          Array.isArray(rule.values) &&
          rule.values.length > 0 &&
          rule.values.every(
            (v: any) => v !== null && v !== undefined && String(v).trim() !== ""
          );

        return hasColumn && hasOperator && hasValues;
      };

      const validRules = transformedRulesForPayload.filter(isRuleValid);
      if (validRules.length !== transformedRulesForPayload.length) {
        toastApi.error(
          "Please ensure all rules are complete and have valid values before generating the report."
        );
        return;
      }

      // Format the data according to the required structure
      // const reportData = {
      //   name: data.name,
      //   description: data.description,
      //   form_type_id: selectedFormType,
      //   form_id: selectedForm,
      //   criteria_pattern: criteriaPattern,
      //   rules: validRules,
      //   case_details: sortedCaseDetails,
      //   columns: sortedColumns,
      // };
      if (!selectedFormTypes || selectedFormTypes.length === 0) {
        toastApi.error("Please select at least one form type.");
        return;
      }
      if (!selectedForms || selectedForms.length === 0) {
        toastApi.error("Please select at least one form.");
        return;
      }
      const reportData = {
        name: data.name,
        description: data.description,
        form_type_ids: selectedFormTypes, // <-- now sending multiple types
        form_ids: selectedForms, // you can handle forms separately
        criteria_pattern: criteriaPattern,
        rules: validRules,
        case_details: sortedCaseDetails,
        columns: sortedColumns,
      };

      // Log the formatted data
      // console.log('Report Generation Data:', reportData);

      await addReport(reportData).unwrap();
      toastApi.success("Report created successfully");

      // Reset all form values
      reset();
      setSelectedFormTypes([]);
      setSelectedForms([]);
      setRules([]);
      setCriteriaPattern("");
      setSelectedColumns([]);
      setFormFields([]);
      setActiveStep(1);

      handleModalClose();
    } catch (error) {
      toastApi.error("Failed to create report");
    }
  };

  // Update the handleDownload function

  const handleDownloadNew = async (id: string) => {
    try {
      const response = await generateReportNew(id).unwrap();
      toastApi.success(response.message);
      // Navigate to History page after successful report generation
      navigate(`/data/report-history/${id}`);
    } catch (error) {
      handleError(error);
    }
  };

  // Add new function to navigate to history
  const handleViewHistory = (id: string) => {
    navigate(`/data/report-history/${id}`);
  };

  const handleAddColumn = (col: ColumnOption) => {
    if (col.type === "form_field") {
      const field = formFields.find((f) => f.id === col.form_field_id);
      if (field) {
        const newColumn = {
          id: field.id,
          name: col.name,
          sequence_order: selectedColumns.length,
        };
        setSelectedColumns([...selectedColumns, newColumn]);
      }
    } else {
      // Handle metadata columns
      const newColumn = {
        id: col.id,
        name: col.name,
        sequence_order: selectedColumns.length,
      };
      setSelectedColumns([...selectedColumns, newColumn]);
    }
  };

  const handleRemoveColumn = (col: string) => {
    setSelectedColumns(selectedColumns.filter((c) => c.id !== col));
  };

  const generateDefaultPattern = useCallback((count: number): string => {
    if (count === 0) return "";
    if (count === 1) return "1";
    return Array.from({ length: count }, (_, i) => i + 1).join(" AND ");
  }, []);

  const handleRulesChange = useCallback(
    (newRules: WorkflowRule[]) => {
      const oldRuleCount = rules.length;

      const operatorsChanged =
        rules.length === newRules.length &&
        rules.some(
          (oldRule, idx) =>
            oldRule.logical_operator !== newRules[idx].logical_operator
        );

      const updatedRules = newRules.map((rule, index) => ({
        ...rule,
        sequence_order: index + 1,
        logical_operator:
          index === 0
            ? RulesLogicalOperator.WHEN
            : rule.logical_operator === RulesLogicalOperator.WHEN
            ? RulesLogicalOperator.AND
            : rule.logical_operator || RulesLogicalOperator.AND,
      }));

      setRules(updatedRules);

      if (
        updatedRules.length !== oldRuleCount ||
        criteriaPattern === "" ||
        updatedRules.length === 0 ||
        updatedRules.length === 1 ||
        operatorsChanged
      ) {
        let newPattern = "";
        if (updatedRules.length > 0) {
          const patternParts = updatedRules.map((rule, index) => {
            if (index === 0) return "1";
            const { logical_operator } = rule;
            const operator =
              logical_operator === RulesLogicalOperator.OR ? "OR" : "AND";
            return `${operator} ${index + 1}`;
          });
          newPattern = patternParts.join(" ");
        }

        setCriteriaPattern(
          newPattern || generateDefaultPattern(updatedRules.length)
        );
      }
    },
    [generateDefaultPattern, rules, criteriaPattern]
  );

  // Move all available columns to selected columns
  const handleMoveAllToSelected = () => {
    // Only add columns that are not already selected
    const newSelected = [
      ...selectedColumns,
      ...filteredAvailableColumns.map((col, idx) => ({
        id: col.id,
        name: col.name,
        sequence_order: selectedColumns.length + idx,
      })),
    ];
    setSelectedColumns(newSelected);
  };

  // Move all selected columns back to available
  const handleMoveAllToAvailable = () => {
    setSelectedColumns([]);
  };

  return (
    <div className="flex flex-col h-full px-2 lg:max-w-[85%] mx-auto">
      <PageTitle>Report Builder</PageTitle>
      <DataTable
        data={reportsData?.data || []}
        columnConfig={{
          columns,
          columnVisibility,
          onColumnVisibilityChange: setColumnVisibility,
          showColumnVisibilityToggle: true,
        }}
        paginationConfig={{
          pagination,
          onPaginationChange: handlePaginationChange,
          pageCount: reportsData?.pagination?.totalPages || 0,
          totalRecords: reportsData?.pagination?.totalRecords || 0,
          manualPagination: true,
        }}
        searchConfig={{
          searchQuery,
          onSearchChange: handleSearch,
          showSearch: true,
          manualFiltering: true,
        }}
        sortingConfig={{
          sorting,
          onSortingChange: setSorting,
          showSorting: true,
          manualSorting: true,
        }}
        toolbarConfig={{
          ...(canWrite && {
            handleAddNew,
            addNewButtonLabel: "New Report",
          }),
        }}
        isLoading={isLoading}
        displayConfig={{
          tableHeight: "h-[calc(100vh-240px)]",
          noResultsMessage: "No reports found.",
        }}
      />

      <SheetModal
        isOpen={isSheetOpen}
        onClose={handleModalClose}
        title="New Report"
        cancelText="Cancel"
        onCancel={handleModalClose}
        nextText={activeStep === 1 ? "Next" : "Generate"}
        onNext={handleNextStep}
        prevText={activeStep === 2 ? "Previous" : undefined}
        onPrev={activeStep === 2 ? handlePrevStep : undefined}
        maxWidth="lg:max-w-[75%]"
        isNextLoading={isAddingReport}
        isNextDisabled={selectedForms.length === 0 && !reportName.trim()}
      >
        <div style={{ maxHeight: "88vh", overflowY: "auto" }}>
          <div className="-mx-6 p-3 rounded-t-lg">
            {/* Stepper */}
            <div className="flex items-center justify-center gap-8 mb-2 border-b border-slate-200 pb-2">
              <div className={`flex items-center gap-3`}>
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                    activeStep === 1
                      ? "bg-green-500 text-white"
                      : "bg-black text-white"
                  }`}
                >
                  1
                </div>
                <span
                  className={`text-sm font-medium ${
                    activeStep === 1 ? "text-green-500" : "text-black"
                  }`}
                >
                  Filters
                </span>
              </div>

              <div className="h-px w-12 bg-gray-300" />

              <div className={`flex items-center gap-3`}>
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                    activeStep === 2
                      ? "bg-green-500 text-white"
                      : "bg-gray-300 text-gray-600"
                  }`}
                >
                  2
                </div>
                <span
                  className={`text-sm font-medium ${
                    activeStep === 2 ? "text-green-500" : "text-gray-600"
                  }`}
                >
                  Columns
                </span>
              </div>
            </div>
          </div>

          {activeStep === 1 ? (
            <div className="bg-white py-6 min-h-[60vh]">
              {/* Report Name and Description Form */}
              <form className="px-15 mb-8 flex gap-6">
                <div className="flex-1">
                  <label
                    className="block text-gray-700 text-sm font-medium mb-2"
                    htmlFor="reportName"
                  >
                    Report Name <span className="text-red-500">*</span>
                  </label>
                  <Input
                    id="reportName"
                    placeholder="Enter Report Name"
                    required
                    className={cn(
                      "w-full bg-white border border-gray-300 rounded-md px-3 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500",
                      errors.name && "border-red-500"
                    )}
                    {...register("name", {
                      required: "Report name is required",
                    })}
                  />
                  {errors.name && (
                    <p className="text-red-500 text-sm mt-1">
                      {errors.name.message}
                    </p>
                  )}
                </div>

                <div className="flex-1">
                  <label
                    className="block text-gray-700 text-sm font-medium mb-2"
                    htmlFor="description"
                  >
                    Description
                  </label>
                  <Textarea
                    id="description"
                    placeholder="Enter Report Description"
                    className="w-full bg-white border border-gray-300 rounded-md px-3 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 min-h-[50px]"
                    {...register("description")}
                  />
                </div>
              </form>

              <div className="px-15 mb-8 flex gap-6">
                {/* <div className="flex-1">
                  <label
                    className="block text-gray-700 text-sm font-medium mb-2"
                    htmlFor="formType"
                  >
                    Form Type <span className="text-red-500">*</span>
                  </label>
                  <Select
                    onValueChange={(value) => setSelectedFormType(value)}
                    value={selectedFormType}
                    disabled={isLoadingFormTypes}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select Form Type" />
                    </SelectTrigger>
                    <SelectContent>
                      {formTypes.map((type) => (
                        <SelectItem key={type.id} value={type.id}>
                          {type.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {error && (
                    <p className="text-red-500 text-sm mt-1">{error}</p>
                  )}
                </div> */}
                <div className="flex-1">
                  <label className="block text-gray-700 text-sm font-medium mb-2">
                    Form Type <span className="text-red-500">*</span>
                  </label>

                  <div className="border rounded-md p-3 max-h-40 overflow-y-auto bg-white">
                    {formTypes.map((type) => (
                      <label
                        key={type.id}
                        className="flex items-center gap-2 py-1 cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          value={type.id}
                          checked={selectedFormTypes.includes(type.id)}
                          onChange={() => toggleFormType(type.id)}
                          disabled={isLoadingFormTypes}
                        />
                        <span>{type.name}</span>
                      </label>
                    ))}
                  </div>

                  {error && (
                    <p className="text-red-500 text-sm mt-1">{error}</p>
                  )}
                </div>

                {/* <div className="flex-1">
                  <label
                    className="block text-gray-700 text-sm font-medium mb-2"
                    htmlFor="form"
                  >
                    Form <span className="text-red-500">*</span>
                  </label>
                  <Select
                    onValueChange={(value) => setSelectedForm(value)}
                    value={selectedForm}
                    disabled={isLoadingForms || !selectedFormType}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select Form" />
                    </SelectTrigger>
                    <SelectContent>
                      {forms.map((form) => (
                        <SelectItem key={form.id} value={form.id}>
                          {form.name} {form.version && `(v${form.version})`}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {!selectedFormType && (
                    <p className="text-gray-500 text-sm mt-1">
                      Please select a form type first
                    </p>
                  )}
                </div> */}
                <div className="flex-1">
                  <label className="block text-gray-700 text-sm font-medium mb-2">
                    Forms <span className="text-red-500">*</span>
                  </label>

                  <div className="border rounded-md p-3 max-h-40 overflow-y-auto bg-white">
                    {forms.map((form) => (
                      <label
                        key={form.id}
                        className="flex items-center gap-2 py-1 cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          value={form.id}
                          checked={selectedForms.includes(form.id)}
                          onChange={() => toggleForm(form.id)}
                        />
                        <span>{form.name}</span>
                      </label>
                    ))}
                  </div>

                  {error && (
                    <p className="text-red-500 text-sm mt-1">{error}</p>
                  )}
                </div>
              </div>

              <div className="bg-gray-100 mb-6 px-10 py-5">
                <h3 className="text-gray-900 text-lg font-medium mb-6">
                  Criteria filter
                </h3>
                <CriteriaFilterBuilder
                  rules={rules}
                  onChange={handleRulesChange}
                  variant="report"
                />
                {rules.length > 0 && (
                  <div className="my-4">
                    <span className="text-sm font-mono mx-1 sm:mx-2 flex-grow basis-[150px] sm:basis-[200px] overflow-x-auto whitespace-nowrap">
                      ({criteriaPattern || "N/A"})
                    </span>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="min-h-[60vh] flex items-center justify-center pb-6 mb-6">
              <div className="w-full max-w-5xl mx-auto flex gap-4">
                {/* Columns List */}
                <div className="flex-1 pt-4 flex flex-col">
                  <h3 className="text-center text-lg font-normal mb-4">
                    Columns List
                  </h3>
                  <div className="bg-white p-4 rounded-md border border-gray-200">
                    <div className="mb-4">
                      <div className="relative">
                        <input
                          type="text"
                          placeholder="Search"
                          className="w-full rounded-md border border-gray-300 py-2 pl-10 pr-3 text-sm bg-gray-50 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          value={searchAvailable}
                          onChange={(e) => setSearchAvailable(e.target.value)}
                        />
                        <span className="absolute left-3 top-2.5 text-gray-400">
                          <Search size={20} />
                        </span>
                      </div>
                    </div>
                    <div className="flex-1 overflow-y-auto space-y-3">
                      {filteredAvailableColumns.map((col) => {
                        let displayText = col.name;

                        if (col.type === "metadata") {
                          if (col.source === "entity_level") {
                            displayText = col.name;
                          } else if (col.source === "field") {
                            displayText = col.label || col.name;
                          }
                        } else if (col.type === "form_field") {
                          displayText = col.name;
                        }

                        return (
                          <div
                            key={col.id}
                            className="flex items-center justify-between bg-white border border-gray-200 rounded-lg px-4 py-2 text-gray-900 font-normal text-base gap-2"
                          >
                            <span className="flex-1 min-w-0 max-w-[90%] text-sm">
                              {displayText}
                            </span>
                            <button
                              className="w-6 h-6 flex-shrink-0 rounded-full bg-blue-600 text-white flex items-center justify-center text-lg hover:bg-blue-700"
                              onClick={() => handleAddColumn(col)}
                            >
                              <Plus size={20} />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Arrows */}
                <div className="relative flex-0" style={{ minWidth: "60px" }}>
                  <div
                    className="absolute left-1/2 -translate-x-1/2"
                    style={{ top: "300px" }}
                  >
                    <div className="flex flex-col items-center gap-4">
                      <button
                        className="w-10 h-10 rounded-full bg-gray-200 text-gray-600 flex items-center justify-center text-2xl hover:bg-gray-300"
                        onClick={handleMoveAllToAvailable}
                        type="button"
                        aria-label="Move all to available"
                      >
                        <ArrowLeft size={18} />
                      </button>
                      <button
                        className="w-10 h-10 rounded-full bg-gray-200 text-gray-600 flex items-center justify-center text-2xl hover:bg-gray-300"
                        onClick={handleMoveAllToSelected}
                        type="button"
                        aria-label="Move all to selected"
                      >
                        <ArrowRight size={18} />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Columns Selected */}
                <div className="flex-1 pt-4 flex flex-col">
                  <h3 className="text-center text-lg font-normal mb-4">
                    Columns Selected
                  </h3>
                  <div className="bg-white p-4 rounded-md border border-gray-200">
                    <div className="mb-4">
                      <div className="relative">
                        <input
                          type="text"
                          placeholder="Search"
                          className="w-full rounded-md border border-gray-300 py-2 pl-10 pr-3 text-sm bg-gray-50 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          value={searchSelected}
                          onChange={(e) => setSearchSelected(e.target.value)}
                        />
                        <span className="absolute left-3 top-2.5 text-gray-400">
                          <Search size={16} />
                        </span>
                      </div>
                    </div>
                    <DndContext
                      sensors={sensors}
                      collisionDetection={rectIntersection}
                      onDragStart={handleDragStart}
                      onDragEnd={handleDragEnd}
                      onDragCancel={handleDragCancel}
                    >
                      <SortableContext
                        items={filteredSelectedColumns.map((col) => col.id)}
                        strategy={verticalListSortingStrategy}
                      >
                        <div className="flex-1 overflow-y-auto space-y-3">
                          {filteredSelectedColumns.map((col) => (
                            <SortableColumn
                              key={col.id}
                              column={col.id}
                              onRemove={handleRemoveColumn}
                            />
                          ))}
                        </div>
                      </SortableContext>
                      <DragOverlay dropAnimation={null}>
                        {activeDraggedItem ? (
                          <ColumnPreview column={activeDraggedItem} />
                        ) : null}
                      </DragOverlay>
                    </DndContext>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </SheetModal>
    </div>
  );
};

export default ReportBuilder;
