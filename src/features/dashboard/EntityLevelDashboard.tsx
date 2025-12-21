import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useGetEntityLevelsQuery } from "@/store/workspace_settings/automation/entity-hierarchy/entityLevelApiSlice";
import { getRequest } from "@/utils/api-functions";
import { AlertCircle, Eye, Inbox, Download } from "lucide-react";
import React, {
  useEffect,
  useMemo,
  useState,
  useCallback,
  useRef,
} from "react";
import { DateRange } from "react-day-picker";
import { format, startOfMonth, endOfMonth } from "date-fns";
import { Bar, Pie } from "react-chartjs-2";
import { toPng } from "html-to-image";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ChartOptions,
  ChartData,
  TooltipItem,
  ArcElement,
} from "chart.js";
import ChartDataLabels from "chartjs-plugin-datalabels";
import TabButton from "@/components/ui/custom/tab-button";
import { ColumnDef } from "@tanstack/react-table";
import {
  TooltipProvider,
  Tooltip as ShadTooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Button } from "@/components/ui/button";
import SearchSelect from "@/components/ui/custom/search-select";
import { DateRangePicker } from "@/components/ui/custom/date-range-picker";
import { EntityLevel } from "../entity-hierarchy/types/entity-hierarchy.types";
import EHDataTable from "@/components/table/EHDataTable";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  ChartDataLabels
);

const CHART_COLORS = [
  "#0088FE",
  "#00C49F",
  "#FFBB28",
  "#FF8042",
  "#AF19FF",
  "#FF4560",
  "#775DD0",
];

type AnalyticType = "case_status" | "internal_status";
type BarChartJsData = ChartData<"bar", number[], string>;
type PieChartJsData = ChartData<"pie", number[], string>;
type TableData = { [key: string]: string | number };

const PieChartPresenter: React.FC<{
  data: PieChartJsData;
  loading: boolean;
  error: string;
}> = ({ data, loading, error }) => {
  const chartOptions = useMemo((): ChartOptions<"pie"> => {
    return {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: "right",
          align: "center",
          labels: {
            boxWidth: 12,
            padding: 15,
          },
        },
        tooltip: {
          callbacks: {
            label: function (context) {
              let label = context.label || "";
              if (label) {
                label += ": ";
              }
              if (context.parsed !== null) {
                label += context.parsed;
              }
              return label;
            },
          },
        },
        datalabels: {
          formatter: (value: number, context: any) => {
            const meta = context.chart.getDatasetMeta(0);
            const total = (meta.total as number) || 0;
            const percentage =
              total > 0 ? `${((value / total) * 100).toFixed(0)}%` : "0%";
            return percentage;
          },
          color: "#fff",
          font: {
            size: 10,
            weight: "bold" as const,
          },
        },
      },
    };
  }, []);

  if (loading) {
    return (
      <div className="w-full h-[400px] flex items-center justify-center">
        <Skeleton className="h-full w-full rounded-md" />
      </div>
    );
  }

  if (error) {
    return (
      <Alert variant="destructive" className="w-auto m-auto">
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>{error}</AlertDescription>
      </Alert>
    );
  }

  if (!data.datasets || data.datasets.every((ds) => ds.data.length === 0)) {
    return (
      <div className="flex flex-col items-center justify-center h-40">
        <Inbox className="h-10 w-10 text-gray-400" />
        <p className="mt-2 text-gray-500">No data available.</p>
      </div>
    );
  }

  return (
    <div className="w-full h-[400px] relative">
      <Pie options={chartOptions} data={data} />
    </div>
  );
};

const BarChartPresenter: React.FC<{
  data: BarChartJsData;
  loading: boolean;
  error: string;
}> = ({ data, loading, error }) => {
  const chartOptions = useMemo((): ChartOptions<"bar"> => {
    return {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { position: "top" },
        tooltip: {
          backgroundColor: "#fff",
          titleColor: "#333",
          bodyColor: "#666",
          borderColor: "#ddd",
          borderWidth: 1,
          padding: 10,
          filter: (tooltipItem: TooltipItem<"bar">) =>
            Number(tooltipItem.raw) > 0,
          callbacks: {
            label: (context: any) =>
              `${context.dataset.label}: ${context.formattedValue}`,
          },
        },
        datalabels: {
          display: false,
        },
      },
      scales: {
        x: { stacked: true, grid: { display: false } },
        y: { stacked: true, beginAtZero: true },
      },
    };
  }, []);

  if (loading) {
    return (
      <div className="w-full h-[400px] flex items-center justify-center">
        <Skeleton className="h-full w-full rounded-md" />
      </div>
    );
  }

  if (error) {
    return (
      <Alert variant="destructive" className="w-auto m-auto">
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>{error}</AlertDescription>
      </Alert>
    );
  }

  if (!data.datasets || data.datasets.every((ds) => ds.data.length === 0)) {
    return (
      <div className="flex flex-col items-center justify-center h-40">
        <Inbox className="h-10 w-10 text-gray-400" />
        <p className="mt-2 text-gray-500">No data available.</p>
      </div>
    );
  }

  return (
    <div className="w-full h-[400px]">
      <Bar options={chartOptions} data={data} />
    </div>
  );
};

const processDataForPieChart = (
  apiData: any[],
  dataKey: string
): PieChartJsData => {
  if (!apiData || apiData.length === 0) return { labels: [], datasets: [] };

  const labels = apiData.map((item) => item[dataKey] ?? "Not Specified");
  const data = apiData.map((item) => parseInt(String(item.count), 10) || 0);

  return {
    labels,
    datasets: [
      {
        label: "Count",
        data,
        backgroundColor: CHART_COLORS,
        borderColor: "#fff",
        borderWidth: 1,
      },
    ],
  };
};

const processDataForStackedBarChart = (
  apiData: any[],
  dataKey: string
): BarChartJsData => {
  if (!apiData || apiData.length === 0) return { labels: [], datasets: [] };

  const cleanData = apiData.map((item) => ({
    entity_name: item.entity_name,
    status: item[dataKey] ?? "Not Specified",
    count: parseInt(String(item.count), 10) || 0,
  }));

  const entities = [...new Set(cleanData.map((item) => item.entity_name))];
  const statuses = [...new Set(cleanData.map((item) => item.status))];

  const datasets = statuses.map((status, index) => ({
    label: status,
    data: entities.map((entity) =>
      cleanData
        .filter((item) => item.entity_name === entity && item.status === status)
        .reduce((sum, current) => sum + current.count, 0)
    ),
    backgroundColor: CHART_COLORS[index % CHART_COLORS.length],
    borderRadius: 4,
  }));

  return { labels: entities, datasets };
};

const processDataForTable = (
  apiData: any[],
  dataKey: string
): { tableData: TableData[]; tableColumns: ColumnDef<TableData>[] } => {
  if (!apiData || apiData.length === 0) {
    return { tableData: [], tableColumns: [] };
  }

  const cleanData = apiData.map((item) => ({
    entity_name: item.entity_name,
    status: item[dataKey] ?? "Not Specified",
    count: parseInt(String(item.count), 10) || 0,
  }));

  const entities = [...new Set(cleanData.map((item) => item.entity_name))];
  const statuses = [...new Set(cleanData.map((item) => item.status))];

  const tableData = entities.map((entity) => {
    const row: TableData = { entity_name: entity };
    statuses.forEach((status) => {
      const total = cleanData
        .filter((item) => item.entity_name === entity && item.status === status)
        .reduce((sum, current) => sum + current.count, 0);
      row[status] = total;
    });
    return row;
  });

  const tableColumns: ColumnDef<TableData>[] = [
    {
      accessorKey: "entity_name",
      header: "Entity Name",
    },
    ...statuses.map((status) => ({
      accessorKey: status,
      header: () => {
        const CHARACTER_LIMIT = 20;
        if (status.length > CHARACTER_LIMIT) {
          return (
            <ShadTooltip>
              <TooltipTrigger asChild>
                <div className="flex items-center space-x-1 cursor-help">
                  <span>{`${status.substring(0, CHARACTER_LIMIT)}...`}</span>
                  <Eye className="h-4 w-4 text-gray-500" />
                </div>
              </TooltipTrigger>
              <TooltipContent>
                <p>{status}</p>
              </TooltipContent>
            </ShadTooltip>
          );
        }
        return <span>{status}</span>;
      },
    })),
  ];

  return { tableData, tableColumns };
};

const OverallAnalyticsPresenter: React.FC<{
  analyticType: AnalyticType;
  dateRange: DateRange | undefined;
}> = ({ analyticType, dateRange }) => {
  const [state, setState] = useState<{
    chartData: PieChartJsData;
    loading: boolean;
    error: string;
  }>({
    chartData: { labels: [], datasets: [] },
    loading: true,
    error: "",
  });

  const chartCardRef = useRef<HTMLDivElement>(null);
  const chartTitle =
    analyticType === "case_status"
      ? "Overall Case Stage"
      : "Overall Incident Status";

  const analyticConfig = useMemo(() => {
    if (analyticType === "internal_status") {
      return {
        endpoint: "/analytics/entity/internal-status",
        dataKey: "label",
        responseDataKey: "statusBreakdown",
      };
    }
    return {
      endpoint: "/analytics/entity/case-status",
      dataKey: "case_status",
      responseDataKey: undefined,
    };
  }, [analyticType]);

  const handleDownload = useCallback(() => {
    if (chartCardRef.current) {
      toPng(chartCardRef.current, {
        cacheBust: true,
        backgroundColor: "white",
        style: { padding: "16px" },
      })
        .then((dataUrl) => {
          const link = document.createElement("a");
          link.download = `${chartTitle
            .replace(/\s+/g, "_")
            .toLowerCase()}.png`;
          link.href = dataUrl;
          link.click();
        })
        .catch((err) => {
          console.error("Failed to download chart:", err);
        });
    }
  }, [chartCardRef, chartTitle]);

  const fetchData = useCallback(async () => {
    setState({
      chartData: { labels: [], datasets: [] },
      loading: true,
      error: "",
    });

    let url = analyticConfig.endpoint;
    const params = new URLSearchParams();

    if (dateRange?.from) {
      params.append("fromDate", format(dateRange.from, "yyyy-MM-dd"));
      params.append(
        "toDate",
        format(dateRange.to ?? dateRange.from, "yyyy-MM-dd")
      );
    }
    if (params.toString()) {
      url += `?${params.toString()}`;
    }

    try {
      const response = await getRequest(url);
      const apiDataArray = analyticConfig.responseDataKey
        ? response?.data?.data?.[analyticConfig.responseDataKey]
        : response?.data?.data;

      if (Array.isArray(apiDataArray)) {
        const chartData = processDataForPieChart(
          apiDataArray,
          analyticConfig.dataKey
        );
        setState({ chartData, loading: false, error: "" });
      } else {
        setState({
          chartData: { labels: [], datasets: [] },
          loading: false,
          error: "No data available.",
        });
      }
    } catch (err: any) {
      setState({
        chartData: { labels: [], datasets: [] },
        loading: false,
        error: err.message || "Failed to fetch data",
      });
    }
  }, [analyticConfig, dateRange]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const { chartData, loading, error } = state;
  const isActionDisabled: boolean =
    Boolean(loading) ||
    Boolean(error) ||
    !chartData.datasets ||
    chartData.datasets.every((ds) => ds.data.length === 0);

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between py-3">
        <CardTitle className="text-sm font-light">{chartTitle}</CardTitle>
        <Button
          variant="ghost"
          size="icon"
          onClick={handleDownload}
          disabled={isActionDisabled}
        >
          <Download className="h-4 w-4" />
        </Button>
      </CardHeader>
      <CardContent className="p-4" ref={chartCardRef}>
        <PieChartPresenter
          data={state.chartData}
          loading={state.loading}
          error={state.error}
        />
      </CardContent>
    </Card>
  );
};

const AnalyticsChartAndTablePresenter: React.FC<{
  level: EntityLevel;
  analyticType: AnalyticType;
  dateRange: DateRange | undefined;
}> = ({ level, analyticType, dateRange }) => {
  const [state, setState] = useState<{
    chartData: BarChartJsData;
    tableData: TableData[];
    tableColumns: ColumnDef<TableData>[];
    loading: boolean;
    error: string;
  }>({
    chartData: { labels: [], datasets: [] },
    tableData: [],
    tableColumns: [],
    loading: true,
    error: "",
  });

  const chartCardRef = useRef<HTMLDivElement>(null);
  const statusTypeString =
    analyticType === "case_status" ? "Case Stage" : "Incident Status";
  const chartTitle = `${level.name} - ${statusTypeString} Breakdown`;

  const analyticConfig = useMemo(() => {
    const baseEndpoint =
      analyticType === "internal_status"
        ? `/analytics/entity/internal-status`
        : `/analytics/entity/case-status`;

    const dataKey =
      analyticType === "internal_status" ? "label" : "case_status";
    const responseDataKey =
      analyticType === "internal_status" ? "statusBreakdown" : undefined;

    return {
      endpoint: `${baseEndpoint}?levelId=${level.level_hierarchy}&entityBreakdown=true`,
      dataKey,
      responseDataKey,
    };
  }, [level.level_hierarchy, analyticType]);

  const handleDownload = useCallback(() => {
    if (chartCardRef.current) {
      toPng(chartCardRef.current, {
        cacheBust: true,
        backgroundColor: "white",
        style: { padding: "16px" },
      })
        .then((dataUrl) => {
          const link = document.createElement("a");
          link.download = `${chartTitle
            .replace(/\s+/g, "_")
            .toLowerCase()}.png`;
          link.href = dataUrl;
          link.click();
        })
        .catch((err) => {
          console.error("Failed to download chart:", err);
        });
    }
  }, [chartCardRef, chartTitle]);

  const fetchData = useCallback(async () => {
    setState({
      chartData: { labels: [], datasets: [] },
      tableData: [],
      tableColumns: [],
      loading: true,
      error: "",
    });

    let url = analyticConfig.endpoint;
    if (dateRange?.from) {
      const from = format(dateRange.from, "yyyy-MM-dd");
      const to = format(dateRange.to ?? dateRange.from, "yyyy-MM-dd");
      url += `&fromDate=${from}&toDate=${to}`;
    }

    try {
      const response = await getRequest(url);
      const apiDataArray = analyticConfig.responseDataKey
        ? response?.data?.data?.[analyticConfig.responseDataKey]
        : response?.data?.data;

      if (Array.isArray(apiDataArray)) {
        const chartData = processDataForStackedBarChart(
          apiDataArray,
          analyticConfig.dataKey
        );
        const { tableData, tableColumns } = processDataForTable(
          apiDataArray,
          analyticConfig.dataKey
        );
        setState({
          chartData,
          tableData,
          tableColumns,
          loading: false,
          error: "",
        });
      } else {
        setState({
          chartData: { labels: [], datasets: [] },
          tableData: [],
          tableColumns: [],
          loading: false,
          error: "",
        });
      }
    } catch (err: any) {
      setState({
        chartData: { labels: [], datasets: [] },
        tableData: [],
        tableColumns: [],
        loading: false,
        error: err.message || "Failed to fetch data",
      });
    }
  }, [analyticConfig, dateRange]);

  useEffect(() => {
    if (level?.id) {
      fetchData();
    }
  }, [level.id, fetchData]);

  const { chartData, loading, error } = state;
  const isActionDisabled: boolean =
    Boolean(loading) ||
    Boolean(error) ||
    !chartData.datasets ||
    chartData.datasets.every((ds) => ds.data.length === 0);

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between py-3">
          <CardTitle className="text-sm font-light">{chartTitle}</CardTitle>

          <Button
            variant="ghost"
            size="icon"
            onClick={handleDownload}
            disabled={isActionDisabled}
          >
            <Download className="h-4 w-4" />
          </Button>
        </CardHeader>
        <CardContent className="p-4" ref={chartCardRef}>
          <BarChartPresenter
            data={state.chartData}
            loading={state.loading}
            error={state.error}
          />
        </CardContent>
      </Card>

      {!state.loading && !state.error && state.tableData.length > 0 && (
        <Card>
          <CardHeader className="border-b py-3">
            <CardTitle className="text-base font-medium">
              {level.name} - Data Table
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 pt-0">
            <EHDataTable columns={state.tableColumns} data={state.tableData} />
          </CardContent>
        </Card>
      )}
    </div>
  );
};

interface EntityLevelDashboardProps {}

const EntityLevelDashboard: React.FC<EntityLevelDashboardProps> = () => {
  const { data: levelsResponse, isLoading: isLoadingLevels } =
    useGetEntityLevelsQuery();
  const [currentActiveTab, setCurrentActiveTab] = useState<
    EntityLevel | "overall"
  >("overall");

  const [activeEntityType, setActiveEntityType] = useState<
    "case_status" | "internal_status"
  >("case_status");
  const [entityLevelDateRange, setEntityLevelDateRange] = useState<
    DateRange | undefined
  >({
    from: startOfMonth(new Date()),
    to: endOfMonth(new Date()),
  });

  const entityChartType = [
    {
      id: "case_status",
      name: "Case Stage",
      label: "Case Stage",
      value: "case_status",
    },
    {
      id: "internal_status",
      name: "Incident Status",
      label: "Incident Status",
      value: "internal_status",
    },
  ];

  const activeLevels = useMemo(() => {
    return (
      levelsResponse?.data
        ?.filter((l: EntityLevel) => l.is_active)
        .sort(
          (a: EntityLevel, b: EntityLevel) =>
            a.level_hierarchy - b.level_hierarchy
        ) || []
    );
  }, [levelsResponse]);

  useEffect(() => {
    setCurrentActiveTab("overall");
  }, []);

  return (
    <TooltipProvider>
      <div className="h-full pb-[200px] overflow-y-auto scrollbar-hidden space-y-6">
        <div className="sticky top-0 w-full mb-4 border-b z-50 px-6 flex flex-col md:flex-row items-start md:items-center justify-between rounded-t-lg bg-white">
          <div className="flex items-center space-x-2 sm:space-x-4 md:mb-0">
            <div className="space-x-2 flex">
              <TabButton
                key="overall"
                label="Overall"
                icon={undefined}
                isActive={currentActiveTab === "overall"}
                onClick={() => setCurrentActiveTab("overall")}
              />

              {isLoadingLevels
                ? Array.from({ length: 4 }).map((_, idx) => (
                    <div className="py-2" key={idx}>
                      <Skeleton className="h-8 w-[100px] rounded-md" />
                    </div>
                  ))
                : activeLevels.map((level: EntityLevel) => (
                    <TabButton
                      key={level.id}
                      label={level.name}
                      icon={undefined}
                      isActive={
                        (currentActiveTab as EntityLevel)?.id === level.id
                      }
                      onClick={() => setCurrentActiveTab(level)}
                    />
                  ))}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="w-[160px]">
              <SearchSelect
                disabled={false}
                value={activeEntityType}
                onValueChange={(value) => {
                  if (value === "case_status" || value === "internal_status") {
                    setActiveEntityType(value);
                  }
                }}
                options={entityChartType}
                placeholder="Select Status"
                search={false}
              />
            </div>

            <div>
              <DateRangePicker
                date={entityLevelDateRange}
                onApply={setEntityLevelDateRange}
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-2 px-6">
          {currentActiveTab === "overall" ? (
            <OverallAnalyticsPresenter
              analyticType={activeEntityType}
              dateRange={entityLevelDateRange}
            />
          ) : currentActiveTab ? (
            <AnalyticsChartAndTablePresenter
              level={currentActiveTab as EntityLevel}
              analyticType={activeEntityType}
              dateRange={entityLevelDateRange}
            />
          ) : (
            !isLoadingLevels && (
              <Card className="flex items-center justify-center h-40 m-6 mt-20">
                <p className="text-muted-foreground">
                  Please select an entity level to view analytics.
                </p>
              </Card>
            )
          )}
        </div>
      </div>
    </TooltipProvider>
  );
};

export default EntityLevelDashboard;
