import { FC, useEffect, useMemo, useState } from "react";
import {
  useGetAnalyticsQuery,
  AnalyticsComponent,
  KpiComponentData,
  ChartComponentData,
  useGetKpiDetailsQuery,
  useGetChartDetailsQuery,
  useReorderAnalyticsMutation,
  useDeleteChartMutation,
  useDeleteKpiMutation,
  useGetChartCasesQuery,
  useGetKpiCasesQuery,
} from "@/store/analytics/analyticsApiSlice";
import StatCard from "@/components/ui/custom/stat-card";
import ConfirmationModal from "@/components/ui/custom/confirmation-modal";
import SheetModal from "@/components/ui/custom/sheet-modal";
import KPIStyleModal from "@/features/dashboard/KPI/KPIStyleModal";
import ChartStyleModal from "@/features/dashboard/Charts/ChartStyleModal";
import KPISelectorModal from "@/features/dashboard/KPI/KPISelectorModal";
import ChartSelectorModal from "@/features/dashboard/Charts/ChartSelectorModal";
import { ChartCard } from "@/features/dashboard/Charts/ChartCard";
import { GraphType, ChartsGraphType } from "@/data/enums/analytics.enums";
import { getRequest } from "@/utils/api-functions";
import { useDebounce } from "use-debounce";
import { PaginationState } from "@tanstack/react-table";
import { analyticsManagementColumns } from "@/components/table/columns/case-management/analyticsCaseColumns";
import { AnalyticsDataTable } from "@/components/table/AnalyticsDataTable";
import {
  LucideGripVertical,
  /* Eye, */ MoreVertical,
  BarChart3,
  Plus,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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
import { toast } from "sonner";
import {
  ChartDataItem,
  StackedChartData,
  TableChartData,
} from "@/data/interfaces/shared.interface";

const getChartGraphType = (graphType: string | undefined): ChartsGraphType => {
  if (!graphType) return ChartsGraphType.COLUMN;

  switch (graphType) {
    case "COLUMN":
      return ChartsGraphType.COLUMN;
    case "STACKED_COLUMN":
      return ChartsGraphType.STACKED_COLUMN;
    case "DONUT":
      return ChartsGraphType.DONUT;
    case "PIE":
      return ChartsGraphType.PIE;
    case "BAR":
      return ChartsGraphType.BAR;
    case "STACKED_BAR":
      return ChartsGraphType.STACKED_BAR;
    case "LINE":
      return ChartsGraphType.LINE;
    case "TABLE":
      return ChartsGraphType.TABLE;
    case "AREA":
      return ChartsGraphType.AREA;
    default:
      return ChartsGraphType.COLUMN;
  }
};

interface SortableKpiCardProps {
  component: AnalyticsComponent;
  kpiInfo: KpiComponentData;
  graphType: GraphType;
  onEdit: () => void;
  onDelete: () => void;
  onView: () => void;
}

interface SortableChartCardProps {
  component: AnalyticsComponent;
  chartInfo: ChartComponentData;
  graphType: ChartsGraphType;
  onEdit: () => void;
  onDelete: () => void;
  // onView: () => void;
}

const SortableKpiCard: FC<SortableKpiCardProps> = ({
  component,
  kpiInfo,
  graphType,
  onEdit,
  onDelete,
  onView,
}) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: component.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition: isDragging ? "none" : transition,
    opacity: isDragging ? 0.3 : 1,
  };

  return (
    <div ref={setNodeRef} style={style} className="relative">
      <StatCard
        title={kpiInfo.name || "KPI"}
        value={kpiInfo.computed_kpi_value?.toString() || "0"}
        change={0}
        changeType={
          kpiInfo.compare_objective === "POSITIVE"
            ? "increase"
            : kpiInfo.compare_objective === "NEGATIVE"
            ? "decrease"
            : undefined
        }
        graphType={graphType}
        size="lg"
        showActions={true}
        showGraphTypeLabel={false}
        className="[&>div:first-child]:mb-4 pt-4 h-35 [&>*:last-child]:mb-0"
        onEdit={onEdit}
        onDelete={onDelete}
        onView={onView}
      />
      {/* Drag Handle */}
      <div
        {...attributes}
        {...listeners}
        className="absolute top-5 left-2 w-6 h-5 flex items-start justify-center cursor-grab active:cursor-grabbing transition-colors"
      >
        <LucideGripVertical className="w-4 h-4 text-gray-500" />
      </div>
    </div>
  );
};

const SortableChartCard: FC<SortableChartCardProps> = ({
  component,
  chartInfo,
  onEdit,
  onDelete,
  // onView,
}) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: component.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition: isDragging ? "none" : transition,
    opacity: isDragging ? 0.3 : 1,
  };

  return (
    <div ref={setNodeRef} style={style} className="relative">
      <div className="bg-white rounded-xl border border-gray-200 p-4 h-[500px] flex flex-col transition-all duration-200 group">
        {/* Header with drag handle, title, and actions */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            {/* Drag Handle */}
            <div
              {...attributes}
              {...listeners}
              className="w-6 h-5 flex items-center justify-center cursor-grab active:cursor-grabbing transition-colors"
            >
              <LucideGripVertical className="w-4 h-8 text-gray-500" />
            </div>
            {/* Component Name */}
            <p className="font-medium text-gray-900 truncate">
              {chartInfo.name || "Chart"}
            </p>
            {/* Eye Button */}
            {/* <div className="w-4 h-4 flex items-center justify-center">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onView?.();
                }}
                className="p-0 border-0 bg-transparent cursor-pointer"
              >
                <Eye className="w-4 h-4 text-gray-400 hover:text-gray-600 transition-colors opacity-0 group-hover:opacity-100" />
              </button>
            </div> */}
          </div>
          {/* Actions Dropdown */}
          <div className="w-8 h-8 flex items-center justify-center">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  className="h-8 w-8 p-0 transition-opacity opacity-0 group-hover:opacity-100"
                  onClick={(e) => {
                    e.stopPropagation();
                  }}
                >
                  <span className="sr-only">Open Actions</span>
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {onEdit && (
                  <DropdownMenuItem
                    onClick={(e) => {
                      e.stopPropagation();
                      onEdit();
                    }}
                  >
                    Edit
                  </DropdownMenuItem>
                )}
                {onDelete && (
                  <DropdownMenuItem
                    onClick={(e) => {
                      e.stopPropagation();
                      onDelete();
                    }}
                    className="text-red-600 focus:text-red-600"
                  >
                    Delete
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {/* Chart Content */}
        <div className="flex-1 min-h-0">
          <ChartCard
            graphType={getChartGraphType(chartInfo.graph_type)}
            data={
              (chartInfo.computed_charts_data as
                | ChartDataItem[]
                | StackedChartData
                | TableChartData) || []
            }
            loading={false}
            error=""
            colors={["#ef865b", "#f2a93c", "#84b6f9", "#5dcac8", "#9be9eb"]}
          />
        </div>
      </div>
    </div>
  );
};

interface DashboardBuilderProps {
  onOpenKpiModal?: () => void;
  onOpenChartModal?: () => void;
}

const DashboardBuilder: FC<DashboardBuilderProps> = ({
  onOpenKpiModal,
  onOpenChartModal,
}) => {
  const [kpiComponents, setKpiComponents] = useState<AnalyticsComponent[]>([]);
  const [chartComponents, setChartComponents] = useState<AnalyticsComponent[]>(
    []
  );
  const [kpiData, setKpiData] = useState<Map<string, KpiComponentData>>(
    new Map()
  );
  const [chartData, setChartData] = useState<Map<string, ChartComponentData>>(
    new Map()
  );
  const [failedKpiIds, setFailedKpiIds] = useState<Set<string>>(new Set());
  const [failedChartIds, setFailedChartIds] = useState<Set<string>>(new Set());
  const [isLoadingKpiData, setIsLoadingKpiData] = useState(false);
  const [isLoadingChartData, setIsLoadingChartData] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [selectedKpiTitle, setSelectedKpiTitle] = useState("");
  const [viewingComponentType, setViewingComponentType] = useState<
    "KPI" | "CHART" | null
  >(null);
  const [viewingComponentId, setViewingComponentId] = useState<string | null>(
    null
  );
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isChartEditModalOpen, setIsChartEditModalOpen] = useState(false);
  const [selectedKpiId, setSelectedKpiId] = useState<string | null>(null);
  const [selectedChartId, setSelectedChartId] = useState<string | null>(null);
  const [isDeleteConfirmModalOpen, setIsDeleteConfirmModalOpen] =
    useState(false);
  const [chartToDelete, setChartToDelete] = useState<AnalyticsComponent | null>(
    null
  );
  const [isDeletingChart, setIsDeletingChart] = useState(false);
  const [isKpiDeleteConfirmModalOpen, setIsKpiDeleteConfirmModalOpen] =
    useState(false);
  const [kpiToDelete, setKpiToDelete] = useState<AnalyticsComponent | null>(
    null
  );
  const [isDeletingKpi, setIsDeletingKpi] = useState(false);

  // View modal table state
  const [search, setSearch] = useState("");
  const [debouncedSearch] = useDebounce(search, 500);
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });

  // Chart cases query
  const {
    data: chartCasesData,
    isLoading: isChartCasesLoading,
    isFetching: isChartCasesFetching,
  } = useGetChartCasesQuery(
    {
      chartId: viewingComponentId || "",
      page: pagination.pageIndex + 1,
      limit: pagination.pageSize,
      search: debouncedSearch || undefined,
    },
    {
      skip:
        !isViewModalOpen ||
        viewingComponentType !== "CHART" ||
        !viewingComponentId,
    }
  );

  // KPI cases query
  const {
    data: kpiCasesData,
    isLoading: isKpiCasesLoading,
    isFetching: isKpiCasesFetching,
  } = useGetKpiCasesQuery(
    {
      kpiId: viewingComponentId || "",
      page: pagination.pageIndex + 1,
      limit: pagination.pageSize,
      search: debouncedSearch || undefined,
    },
    {
      skip:
        !isViewModalOpen ||
        viewingComponentType !== "KPI" ||
        !viewingComponentId,
    }
  );

  // Determine which data to use based on component type
  const casesData =
    viewingComponentType === "CHART"
      ? chartCasesData
      : viewingComponentType === "KPI"
      ? kpiCasesData
      : null;
  const isCasesLoading =
    viewingComponentType === "CHART"
      ? isChartCasesLoading
      : viewingComponentType === "KPI"
      ? isKpiCasesLoading
      : false;
  const isCasesFetching =
    viewingComponentType === "CHART"
      ? isChartCasesFetching
      : viewingComponentType === "KPI"
      ? isKpiCasesFetching
      : false;

  // Extract dynamic hierarchy levels from cases data
  const dynamicHierarchyLevels = useMemo(() => {
    const levels = new Set<string>();
    const dataToCheck = casesData?.data || [];

    if (dataToCheck && Array.isArray(dataToCheck)) {
      dataToCheck.forEach((caseItem: any) => {
        if (
          caseItem.entity_hierarchy_mapping &&
          Array.isArray(caseItem.entity_hierarchy_mapping)
        ) {
          caseItem.entity_hierarchy_mapping.forEach((mapping: any) => {
            if (mapping.level_hierarchy?.name) {
              levels.add(mapping.level_hierarchy.name);
            }
          });
        }
      });
    }

    return Array.from(levels);
  }, [casesData?.data]);

  const columns = useMemo(
    () => analyticsManagementColumns(dynamicHierarchyLevels),
    [dynamicHierarchyLevels]
  );

  // Change style flow state
  const [isKpiSelectorModalOpen, setIsKpiSelectorModalOpen] = useState(false);
  const [isChartSelectorModalOpen, setIsChartSelectorModalOpen] =
    useState(false);
  const [changeStyleData, setChangeStyleData] = useState<any>(null);

  const {
    data: analyticsData,
    isLoading: isLoadingAnalytics,
    error: analyticsError,
  } = useGetAnalyticsQuery();

  const { data: kpiDetailsData, isLoading: isLoadingKpiDetails } =
    useGetKpiDetailsQuery(selectedKpiId!, {
      skip: !selectedKpiId,
    });

  const { data: chartDetailsData, isLoading: isLoadingChartDetails } =
    useGetChartDetailsQuery(selectedChartId!, {
      skip: !selectedChartId,
    });

  const [reorderAnalytics] = useReorderAnalyticsMutation();
  const [deleteChart] = useDeleteChartMutation();
  const [deleteKpi] = useDeleteKpiMutation();

  const [activeDraggedItem, setActiveDraggedItem] = useState<string | null>(
    null
  );

  useEffect(() => {
    if (analyticsData?.data) {
      const kpiComponents = analyticsData.data
        .filter(
          (component: AnalyticsComponent) => component.component_type === "KPI"
        )
        .sort(
          (a: AnalyticsComponent, b: AnalyticsComponent) =>
            a.sequence_order - b.sequence_order
        );
      setKpiComponents(kpiComponents);

      const chartComponents = analyticsData.data
        .filter(
          (component: AnalyticsComponent) =>
            component.component_type === "CHART"
        )
        .sort(
          (a: AnalyticsComponent, b: AnalyticsComponent) =>
            a.sequence_order - b.sequence_order
        );
      setChartComponents(chartComponents);
    }
  }, [analyticsData]);

  useEffect(() => {
    const fetchKpiData = async () => {
      if (kpiComponents.length === 0) return;

      setIsLoadingKpiData(true);
      const newKpiData = new Map<string, KpiComponentData>();
      const newFailedKpiIds = new Set<string>();

      try {
        const promises = kpiComponents.map(async (component) => {
          if (component.kpi_component_id) {
            try {
              const response = await getRequest(
                `/analytics/kpi/id/${component.kpi_component_id}`
              );
              if (response.data) {
                newKpiData.set(component.id, response.data.data);
              } else {
                newFailedKpiIds.add(component.id);
                console.warn(
                  `No data returned for KPI component ${component.id}`
                );
              }
            } catch (error) {
              newFailedKpiIds.add(component.id);
              console.error(
                `Failed to fetch KPI data for component ${component.id}:`,
                error
              );
            }
          } else {
            newFailedKpiIds.add(component.id);
            console.warn(`No KPI component ID for component ${component.id}`);
          }
        });

        await Promise.all(promises);
        setKpiData(newKpiData);
        setFailedKpiIds(newFailedKpiIds);
      } catch (error) {
        console.error("Error fetching KPI data:", error);
      } finally {
        setIsLoadingKpiData(false);
      }
    };

    fetchKpiData();
  }, [kpiComponents]);

  useEffect(() => {
    const fetchChartData = async () => {
      if (chartComponents.length === 0) return;

      setIsLoadingChartData(true);
      const newChartData = new Map<string, ChartComponentData>();
      const newFailedChartIds = new Set<string>();

      try {
        const promises = chartComponents.map(async (component) => {
          if (component.chart_component_id) {
            try {
              const response = await getRequest(
                `/analytics/charts/id/${component.chart_component_id}`
              );
              if (response.data) {
                newChartData.set(component.id, response.data.data);
              } else {
                newFailedChartIds.add(component.id);
                console.warn(
                  `No data returned for Chart component ${component.id}`
                );
              }
            } catch (error) {
              newFailedChartIds.add(component.id);
              console.error(
                `Failed to fetch Chart data for component ${component.id}:`,
                error
              );
            }
          } else {
            newFailedChartIds.add(component.id);
            console.warn(`No Chart component ID for component ${component.id}`);
          }
        });

        await Promise.all(promises);
        setChartData(newChartData);
        setFailedChartIds(newFailedChartIds);
      } catch (error) {
        console.error("Error fetching Chart data:", error);
      } finally {
        setIsLoadingChartData(false);
      }
    };

    fetchChartData();
  }, [chartComponents]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 20 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragStart = (event: any) => {
    const { active } = event;
    setActiveDraggedItem(active.id);
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveDraggedItem(null);

    if (!over || active.id === over.id) return;

    // Combine all components for reordering
    const allComponents = [...kpiComponents, ...chartComponents].sort(
      (a, b) => a.sequence_order - b.sequence_order
    );
    const oldIndex = allComponents.findIndex((comp) => comp.id === active.id);
    const newIndex = allComponents.findIndex((comp) => comp.id === over.id);

    if (oldIndex !== -1 && newIndex !== -1) {
      const newComponents = [...allComponents];
      const [movedComponent] = newComponents.splice(oldIndex, 1);
      newComponents.splice(newIndex, 0, movedComponent);

      const updatedComponents = newComponents.map((comp, index) => ({
        ...comp,
        sequence_order: index + 1,
      }));

      // Separate back into KPI and Chart components
      const updatedKpiComponents = updatedComponents.filter(
        (comp) => comp.component_type === "KPI"
      );
      const updatedChartComponents = updatedComponents.filter(
        (comp) => comp.component_type === "CHART"
      );

      setKpiComponents(updatedKpiComponents);
      setChartComponents(updatedChartComponents);

      try {
        await reorderAnalytics({
          id: movedComponent.id,
          sequence_order: newIndex + 1,
        }).unwrap();

        toast.success("Component order updated successfully");
      } catch (error) {
        // Revert on error
        setKpiComponents(kpiComponents);
        setChartComponents(chartComponents);
        toast.error("Failed to update component order");
        console.error("Reorder error:", error);
      }
    }
  };

  const handleDragCancel = () => {
    setActiveDraggedItem(null);
  };

  const isLoading =
    isLoadingAnalytics || isLoadingKpiData || isLoadingChartData;

  const hasError = analyticsError;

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

  const handleViewClick = (kpiTitle: string, componentId: string) => {
    const component = kpiComponents.find((comp) => comp.id === componentId);
    if (component && component.kpi_component_id) {
      setSelectedKpiTitle(kpiTitle);
      setViewingComponentType("KPI");
      setViewingComponentId(component.kpi_component_id);
      setIsViewModalOpen(true);
    }
  };

  const handleEditClick = (componentId: string) => {
    const component = kpiComponents.find((comp) => comp.id === componentId);
    if (!component || !component.kpi_component_id) return;

    setSelectedKpiId(component.kpi_component_id);
    setIsEditModalOpen(true);
  };

  const handleChartEditClick = (component: AnalyticsComponent) => {
    if (!component.chart_component_id) return;
    setSelectedChartId(component.chart_component_id);
    setIsChartEditModalOpen(true);
  };

  // const handleChartViewClick = (chartTitle: string, component: AnalyticsComponent) => {
  //   if (component.chart_component_id) {
  //     setSelectedKpiTitle(chartTitle);
  //     setViewingComponentType("CHART");
  //     setViewingComponentId(component.chart_component_id);
  //     setIsViewModalOpen(true);
  //   }
  // };

  const handleChartDelete = (component: AnalyticsComponent) => {
    if (!component.chart_component_id) return;

    setChartToDelete(component);
    setIsDeleteConfirmModalOpen(true);
  };

  const confirmChartDeletion = async () => {
    if (!chartToDelete?.chart_component_id) return;

    setIsDeletingChart(true);
    try {
      await deleteChart(chartToDelete.chart_component_id).unwrap();
      toast.success("Chart deleted successfully");
      setIsDeleteConfirmModalOpen(false);
      setChartToDelete(null);
    } catch (error: any) {
      toast.error(
        error?.data?.message || error?.message || "Failed to delete chart"
      );
    } finally {
      setIsDeletingChart(false);
    }
  };

  const cancelChartDeletion = () => {
    setIsDeleteConfirmModalOpen(false);
    setChartToDelete(null);
  };

  const handleKpiDelete = (component: AnalyticsComponent) => {
    if (!component.kpi_component_id) return;

    setKpiToDelete(component);
    setIsKpiDeleteConfirmModalOpen(true);
  };

  const confirmKpiDeletion = async () => {
    if (!kpiToDelete?.kpi_component_id) return;

    setIsDeletingKpi(true);
    try {
      await deleteKpi(kpiToDelete.kpi_component_id).unwrap();
      toast.success("KPI deleted successfully");
      setIsKpiDeleteConfirmModalOpen(false);
      setKpiToDelete(null);
    } catch (error: any) {
      toast.error(
        error?.data?.message || error?.message || "Failed to delete KPI"
      );
    } finally {
      setIsDeletingKpi(false);
    }
  };

  const cancelKpiDeletion = () => {
    setIsKpiDeleteConfirmModalOpen(false);
    setKpiToDelete(null);
  };

  // Change style handlers
  const handleKpiChangeStyle = (currentData: any) => {
    setChangeStyleData(currentData);
    setIsEditModalOpen(false);
    setIsKpiSelectorModalOpen(true);
  };

  const handleChartChangeStyle = (currentData: any) => {
    setChangeStyleData(currentData);
    setIsChartEditModalOpen(false);
    setIsChartSelectorModalOpen(true);
  };

  const handleKpiChangeStyleComplete = (
    newGraphType: GraphType,
    preservedData: any
  ) => {
    setIsKpiSelectorModalOpen(false);
    setIsEditModalOpen(true);
    // Update the selected graph type and preserve the data
    // The KPIStyleModal will handle the new graph type and preserved data
    setChangeStyleData({ ...preservedData, newGraphType });
  };

  const handleChartChangeStyleComplete = (
    newChartData: any,
    preservedData: any
  ) => {
    setIsChartSelectorModalOpen(false);
    setIsChartEditModalOpen(true);
    // Update the selected chart and preserve the data
    setChangeStyleData({ ...preservedData, newChartData });
  };

  if (isLoading) {
    return (
      <div className="px-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mt-6 h-full pb-[200px] overflow-y-auto scrollbar-hidden">
        {[1, 2, 3].map((i) => (
          <StatCard
            key={i}
            title="Loading..."
            value=""
            isLoading={true}
            size="md"
          />
        ))}
      </div>
    );
  }

  if (hasError) {
    return (
      <div className="px-6 mt-6 h-full pb-[200px] overflow-y-auto scrollbar-hidden">
        <div className="text-center text-red-500">
          Error loading analytics data. Please try again.
        </div>
      </div>
    );
  }

  const validKpiComponents = kpiComponents.filter(
    (component) => !failedKpiIds.has(component.id)
  );
  const validChartComponents = chartComponents.filter(
    (component) => !failedChartIds.has(component.id)
  );
  const allValidComponents = [
    ...validKpiComponents,
    ...validChartComponents,
  ].sort((a, b) => a.sequence_order - b.sequence_order);

  // Show empty state if no components are configured
  if (
    allValidComponents.length === 0 &&
    !isLoadingKpiData &&
    !isLoadingChartData
  ) {
    return (
      <div className="px-6 mt-6 h-full pb-[200px] overflow-y-auto scrollbar-hidden">
        <div className="flex flex-col items-center justify-center h-96 text-center">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
            <BarChart3 className="w-8 h-8 text-gray-400" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            No Analytics Configured
          </h3>
          <p className="text-sm text-gray-500 mb-6 max-w-md">
            Get started by creating your first KPI or chart to visualize your
            data and gain valuable insights.
          </p>
          <div className="flex gap-3">
            <Button
              onClick={() => {
                onOpenKpiModal?.();
              }}
              className="flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              Create KPI
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                onOpenChartModal?.();
              }}
              className="flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              Create Chart
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <DndContext
        sensors={sensors}
        collisionDetection={rectIntersection}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
        onDragCancel={handleDragCancel}
      >
        <div className="px-6 mt-6 h-full pb-[200px] overflow-y-auto scrollbar-hidden relative">
          {/* KPI Components - 4 column layout */}
          {allValidComponents.some((comp) => comp.component_type === "KPI") && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mb-6">
              <SortableContext
                items={allValidComponents
                  .filter((comp) => comp.component_type === "KPI")
                  .map((comp) => comp.id)}
                strategy={verticalListSortingStrategy}
              >
                {allValidComponents.map((component) => {
                  if (component.component_type === "KPI") {
                    const kpiInfo = kpiData.get(component.id);
                    if (!kpiInfo) return null;

                    return (
                      <SortableKpiCard
                        key={component.id}
                        component={component}
                        kpiInfo={kpiInfo}
                        graphType={getGraphType(kpiInfo.graph_type)}
                        onEdit={() => handleEditClick(component.id)}
                        onDelete={() => handleKpiDelete(component)}
                        onView={() =>
                          handleViewClick(kpiInfo.name || "KPI", component.id)
                        }
                      />
                    );
                  }
                  return null;
                })}
              </SortableContext>
            </div>
          )}

          {/* Chart Components - 2 column layout */}
          {allValidComponents.some(
            (comp) => comp.component_type === "CHART"
          ) && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
              <SortableContext
                items={allValidComponents
                  .filter((comp) => comp.component_type === "CHART")
                  .map((comp) => comp.id)}
                strategy={verticalListSortingStrategy}
              >
                {allValidComponents.map((component) => {
                  if (component.component_type === "CHART") {
                    const chartInfo = chartData.get(component.id);
                    if (!chartInfo) return null;

                    return (
                      <SortableChartCard
                        key={component.id}
                        component={component}
                        chartInfo={chartInfo}
                        graphType={getChartGraphType(chartInfo.graph_type)}
                        onEdit={() => handleChartEditClick(component)}
                        onDelete={() => handleChartDelete(component)}
                        // onView={() =>
                        //   handleChartViewClick(chartInfo.name || "Chart", component)
                        // }
                      />
                    );
                  }
                  return null;
                })}
              </SortableContext>
            </div>
          )}
        </div>
        <DragOverlay dropAnimation={null}>
          {activeDraggedItem ? (
            <div className="w-[300px]">
              {allValidComponents
                .filter((comp) => comp.id === activeDraggedItem)
                .map((component) => {
                  if (component.component_type === "KPI") {
                    const kpiInfo = kpiData.get(component.id);
                    if (!kpiInfo) return null;

                    return (
                      <SortableKpiCard
                        key={component.id}
                        component={component}
                        kpiInfo={kpiInfo}
                        graphType={getGraphType(kpiInfo.graph_type)}
                        onEdit={() => {}}
                        onDelete={() => {}}
                        onView={() => {}}
                      />
                    );
                  } else if (component.component_type === "CHART") {
                    const chartInfo = chartData.get(component.id);
                    if (!chartInfo) return null;

                    return (
                      <SortableChartCard
                        key={component.id}
                        component={component}
                        chartInfo={chartInfo}
                        graphType={getChartGraphType(chartInfo.graph_type)}
                        onEdit={() => {}}
                        onDelete={() => {}}
                        // onView={() => {}}
                      />
                    );
                  }
                  return null;
                })}
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>

      <SheetModal
        isOpen={isViewModalOpen}
        onClose={() => {
          setIsViewModalOpen(false);
          setViewingComponentType(null);
          setViewingComponentId(null);
          setSearch("");
          setPagination({ pageIndex: 0, pageSize: 10 });
        }}
        title={selectedKpiTitle}
        hideFooter={true}
        maxWidth="max-w-4xl"
        childClassName="h-full"
      >
        <div className="px-4 h-full pb-1 pt-2">
          <AnalyticsDataTable
            data={casesData?.data ?? []}
            isLoading={isCasesLoading || isCasesFetching}
            columnConfig={{
              columns: columns,
              showColumnVisibilityToggle: true,
            }}
            paginationConfig={{
              pagination: pagination,
              onPaginationChange: setPagination,
              pageCount: casesData?.pagination?.totalPages ?? -1,
              totalRecords: casesData?.pagination?.totalRecords ?? 0,
            }}
            searchConfig={{
              searchQuery: search,
              onSearchChange: setSearch,
              manualFiltering: true,
            }}
            sortingConfig={{ manualSorting: true }}
            displayConfig={{ tableHeight: "h-full" }}
          />
        </div>
      </SheetModal>

      <KPIStyleModal
        isOpen={isEditModalOpen}
        onClose={() => {
          setIsEditModalOpen(false);
          setSelectedKpiId(null);
          setChangeStyleData(null);
        }}
        selectedGraphType={
          changeStyleData?.newGraphType ||
          (kpiDetailsData?.data
            ? getGraphType(kpiDetailsData.data.graph_type)
            : undefined)
        }
        prefilledData={changeStyleData?.prefilledData || kpiDetailsData?.data}
        isLoading={isLoadingKpiDetails}
        isEditMode={true}
        kpiId={selectedKpiId || undefined}
        onChangeStyle={handleKpiChangeStyle}
      />

      <ChartStyleModal
        isOpen={isChartEditModalOpen}
        onClose={() => {
          setIsChartEditModalOpen(false);
          setSelectedChartId(null);
          setChangeStyleData(null);
        }}
        selectedChart={
          changeStyleData?.newChartData ||
          (chartDetailsData?.data
            ? {
                title: chartDetailsData.data.name,
                component: null,
                graphType: getChartGraphType(chartDetailsData.data.graph_type),
              }
            : undefined)
        }
        prefilledData={changeStyleData?.prefilledData || chartDetailsData?.data}
        isLoading={isLoadingChartDetails}
        isEditMode={true}
        chartId={selectedChartId || undefined}
        onChangeStyle={handleChartChangeStyle}
      />

      <ConfirmationModal
        open={isDeleteConfirmModalOpen}
        onOpenChange={setIsDeleteConfirmModalOpen}
        title="Confirm Deletion"
        description={
          <>
            Are you sure you want to delete the chart{" "}
            <span className="font-semibold text-foreground">
              "
              {chartToDelete
                ? chartData.get(chartToDelete.id)?.name || "Chart"
                : ""}
              "
            </span>
            ? This action cannot be undone.
          </>
        }
        onConfirm={confirmChartDeletion}
        onCancel={cancelChartDeletion}
        isConfirming={isDeletingChart}
        confirmText="Delete"
        confirmButtonClass="bg-red-600 hover:bg-red-700"
      />

      <ConfirmationModal
        open={isKpiDeleteConfirmModalOpen}
        onOpenChange={setIsKpiDeleteConfirmModalOpen}
        title="Confirm Deletion"
        description={
          <>
            Are you sure you want to delete the KPI{" "}
            <span className="font-semibold text-foreground">
              "{kpiToDelete ? kpiData.get(kpiToDelete.id)?.name || "KPI" : ""}"
            </span>
            ? This action cannot be undone.
          </>
        }
        onConfirm={confirmKpiDeletion}
        onCancel={cancelKpiDeletion}
        isConfirming={isDeletingKpi}
        confirmText="Delete"
        confirmButtonClass="bg-red-600 hover:bg-red-700"
      />

      <SheetModal
        isOpen={isKpiSelectorModalOpen}
        onClose={() => {
          setIsKpiSelectorModalOpen(false);
          setChangeStyleData(null);
        }}
        title="Choose KPI Style"
        hideFooter={true}
        maxWidth="lg:max-w-[80%]"
      >
        <KPISelectorModal
          isOpen={isKpiSelectorModalOpen}
          onClose={() => {
            setIsKpiSelectorModalOpen(false);
            setChangeStyleData(null);
          }}
          changeStyleData={changeStyleData}
          onChangeStyleComplete={handleKpiChangeStyleComplete}
        />
      </SheetModal>

      <SheetModal
        isOpen={isChartSelectorModalOpen}
        onClose={() => {
          setIsChartSelectorModalOpen(false);
          setChangeStyleData(null);
        }}
        title="Choose Chart Type"
        hideFooter={true}
        maxWidth="lg:max-w-[80%]"
      >
        <ChartSelectorModal
          isOpen={isChartSelectorModalOpen}
          onClose={() => {
            setIsChartSelectorModalOpen(false);
            setChangeStyleData(null);
          }}
          changeStyleData={changeStyleData}
          onChangeStyleComplete={handleChartChangeStyleComplete}
        />
      </SheetModal>
    </>
  );
};

export default DashboardBuilder;
