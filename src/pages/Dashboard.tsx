import React, { useEffect, useState, useCallback, useRef, FC } from "react";
import {
  AlertCircle,
  Building,
  Maximize,
  Download,
  LayoutDashboardIcon,
  Plus,
  ChevronDown,
  Eye,
  Inbox,
  CircleUserRound,
} from "lucide-react";
import { DateRange } from "react-day-picker";
import { format, startOfMonth, endOfMonth } from "date-fns";
import { toPng } from "html-to-image";
import { Pie } from "react-chartjs-2";
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip as ChartTooltip,
  Legend,
  ChartOptions,
} from "chart.js";
import ChartDataLabels from "chartjs-plugin-datalabels";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";
import TabButton from "@/components/ui/custom/tab-button";
import StatsCard from "@/features/dashboard/StatsCard";
import { getRequest } from "@/utils/api-functions";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import EntityLevelDashboard from "@/features/dashboard/EntityLevelDashboard";
import SheetModal from "@/components/ui/custom/sheet-modal";
import KPISelectorModal from "@/features/dashboard/KPI/KPISelectorModal";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import ChartSelectorModal from "@/features/dashboard/Charts/ChartSelectorModal";
import DashboardBuilder from "@/features/dashboard/DashboardBuilder";
import { DateRangePicker } from "@/components/ui/custom/date-range-picker";
import { H4, SmallText } from "@/components/ui/custom/typography";
import { usePermissions } from "@/routes/context/PermissionContext";
import { actionPermissions } from "@/routes/constants/permissionRouteMapping";
import MySubmissionsDashboard from "@/features/dashboard/request-management/MySubmissionsDashboard";
import MyApprovalsDashboard from "@/features/dashboard/request-management/MyApprovalsDashboard";
import RequestOrgDashboard from "@/features/dashboard/request-management/RequestOrgDashboard";
import { MdOutlineDesktopAccessDisabled } from "react-icons/md";

ChartJS.register(ArcElement, ChartTooltip, Legend, ChartDataLabels);

const COLORS = [
  "#0088FE",
  "#00C49F",
  "#FFBB28",
  "#FF8042",
  "#AF19FF",
  "#FF4560",
  "#775DD0",
];
export interface ChartData {
  label: string;
  count: number;
}

interface ChartRendererProps {
  data: ChartData[];
  chartRef: React.RefObject<ChartJS<"pie", number[], string> | null>;
}

const ChartRenderer: FC<ChartRendererProps> = ({ data, chartRef }) => {
  const chartData = {
    labels: data.map((item) => item.label),
    datasets: [
      {
        label: "Count",
        data: data.map((item) => item.count),
        backgroundColor: data.map((_, index) => COLORS[index % COLORS.length]),
        borderColor: "#FFFFFF",
        borderWidth: 2,
      },
    ],
  };

  const chartOptions: ChartOptions<"pie"> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        enabled: true,
      },
      datalabels: {
        formatter: (value: number, context: any) => {
          const { total } = context.chart.getDatasetMeta(0);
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

  return <Pie ref={chartRef} data={chartData} options={chartOptions} />;
};

interface CustomLegendProps {
  data: ChartData[];
  onItemClick: (index: number) => void;
  hiddenIndices: number[];
  layout?: "vertical" | "horizontal";
}

const CustomLegend: FC<CustomLegendProps> = ({
  data,
  onItemClick,
  hiddenIndices,
  layout = "vertical",
}) => {
  const ulClasses =
    layout === "vertical"
      ? "space-y-2 text-sm text-gray-600"
      : "flex flex-row flex-wrap justify-center items-center gap-x-4 gap-y-2 text-sm text-gray-600";

  return (
    <TooltipProvider>
      <div className="flex items-center justify-center h-full w-full">
        <ul className={ulClasses}>
          {data.map((entry, index) => {
            const isHidden = hiddenIndices.includes(index);
            const fullText = `${entry.label} (${entry.count})`;
            const CHARACTER_LIMIT = 15;
            const isLongText = entry.label.length > CHARACTER_LIMIT;

            const displayText = isLongText
              ? `${entry.label.substring(0, CHARACTER_LIMIT)}...`
              : entry.label;

            return (
              <li
                key={`legend-${index}`}
                className={cn(
                  "flex items-center cursor-pointer",
                  isHidden && "opacity-50 line-through"
                )}
                onClick={() => onItemClick(index)}
              >
                <span
                  className="h-3 w-3 inline-block mr-2 flex-shrink-0"
                  style={{
                    backgroundColor: COLORS[index % COLORS.length],
                  }}
                ></span>

                <span className="truncate" title={fullText}>
                  {displayText} ({entry.count})
                </span>

                {isLongText && (
                  <Tooltip delayDuration={100}>
                    <TooltipTrigger asChild>
                      <button type="button" className="ml-2 flex-shrink-0">
                        <Eye className="h-4 w-4 text-gray-500 hover:text-gray-800" />
                      </button>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>{entry.label}</p>
                    </TooltipContent>
                  </Tooltip>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </TooltipProvider>
  );
};

interface ChartCardProps {
  title: string;
  data: ChartData[];
  loading: boolean;
  error: string;
  dateRange: DateRange | undefined;
  onDateRangeApply: (date: DateRange | undefined) => void;
}

export const ChartCard: FC<ChartCardProps> = ({
  title,
  data,
  loading,
  error,
  dateRange,
  onDateRangeApply,
}) => {
  const cardContentRef = useRef<HTMLDivElement>(null);
  const chartjsRef = useRef<ChartJS<"pie", number[], string> | null>(null);
  const [hiddenIndices, setHiddenIndices] = useState<number[]>([]);
  const isActionDisabled = loading || !data || data.length === 0;

  const handleLegendClick = (index: number) => {
    const chart = chartjsRef.current;
    if (!chart) return;

    chart.toggleDataVisibility(index);
    chart.update();

    const isHidden = !chart.getDataVisibility(index);
    setHiddenIndices((prev) => {
      return isHidden ? [...prev, index] : prev.filter((i) => i !== index);
    });
  };

  const handleDownload = useCallback(() => {
    const node = cardContentRef.current;
    if (node === null) {
      return;
    }

    toPng(node, {
      cacheBust: true,
      backgroundColor: "white",
      style: { padding: "10px" },
    })
      .then((dataUrl) => {
        const link = document.createElement("a");
        link.download = `${title.replace(/\s+/g, "_").toLowerCase()}_chart.png`;
        link.href = dataUrl;
        link.click();
      })
      .catch((err) => {
        console.error("Failed to download chart image!", err);
      });
  }, [cardContentRef, title]);

  const renderChartLayout = (isModal: boolean = false) => {
    if (loading) {
      return (
        <div className="flex w-full flex-row items-center justify-center space-x-8">
          <Skeleton className="h-[180px] w-[180px] rounded-full" />
          <div className="flex flex-col w-1/2 space-y-4">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-4 w-4/5" />
          </div>
        </div>
      );
    }
    if (error) {
      return (
        <Alert variant="destructive" className="w-auto">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      );
    }
    if (!data || data.length === 0) {
      return (
        <div className="flex flex-col items-center justify-center h-40">
          <Inbox className="h-10 w-10 text-gray-400" />{" "}
          <p className="mt-2 text-gray-500">No data available.</p>
        </div>
      );
    }
    const chartContainerClass = isModal
      ? "relative flex-grow w-full"
      : "relative h-[180px] w-2/3 flex-shrink-0";
    const legendContainerClass = isModal
      ? "flex-shrink-0 w-full"
      : "relative flex-1 h-full overflow-y-auto w-1/3 ml-[-50px]";

    return (
      <div
        className={cn(
          "items-center justify-center w-full h-full",
          isModal ? "flex flex-col" : "flex flex-row"
        )}
      >
        <div className={chartContainerClass}>
          <ChartRenderer data={data} chartRef={chartjsRef} />
        </div>
        <div className={legendContainerClass}>
          <CustomLegend
            data={data}
            layout={isModal ? "horizontal" : "vertical"}
            onItemClick={handleLegendClick}
            hiddenIndices={hiddenIndices}
          />
        </div>
      </div>
    );
  };

  return (
    <Card className="rounded-t-xl border-t border-x border-b-0">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pt-4">
        <DateRangePicker date={dateRange} onApply={onDateRangeApply} />
        <div className={`${isActionDisabled && "hidden"}`}>
          <Dialog>
            <DialogTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="focus-visible:ring-0 focus-visible:ring-offset-0"
                disabled={isActionDisabled}
              >
                <Maximize className="h-4 w-4" />
              </Button>
            </DialogTrigger>
            <DialogContent
              className="max-w-4xl h-[70vh]"
              onOpenAutoFocus={(e) => e.preventDefault()}
            >
              <DialogHeader>
                <p>{title}</p>
              </DialogHeader>
              <div className="h-full w-full flex items-center p-4 border-t">
                {renderChartLayout(true)}
              </div>
            </DialogContent>
          </Dialog>
          <Button
            variant="ghost"
            size="icon"
            onClick={handleDownload}
            disabled={isActionDisabled}
          >
            <Download className="h-4 w-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent
        ref={cardContentRef}
        className="h-[280px] flex items-center justify-center p-4 bg-white relative"
      >
        {renderChartLayout(false)}
      </CardContent>
      <CardFooter className="flex justify-center p-0 pb-4">
        <SmallText>{title}</SmallText>
      </CardFooter>
    </Card>
  );
};

const Dashboard: FC = () => {
  const initialDateRange = {
    from: startOfMonth(new Date()),
    to: endOfMonth(new Date()),
  };

  const [activeTab, setActiveTab] = useState<number>(0);
  const [awaitingActionDateRange, setAwaitingActionDateRange] = useState<
    DateRange | undefined
  >(initialDateRange);
  const [activeStatusDateRange, setActiveStatusDateRange] = useState<
    DateRange | undefined
  >(initialDateRange);
  const [activeGroupDateRange, setActiveGroupDateRange] = useState<
    DateRange | undefined
  >(initialDateRange);
  const [internalStatusDateRange, setInternalStatusDateRange] = useState<
    DateRange | undefined
  >(initialDateRange);

  const [awaitingAction, setAwaitingAction] = useState<{
    data: ChartData[];
    loading: boolean;
    error: string;
  }>({ data: [], loading: true, error: "" });
  const [activeStatus, setActiveStatus] = useState<{
    data: ChartData[];
    loading: boolean;
    error: string;
  }>({ data: [], loading: true, error: "" });
  const [activeGroup, setActiveGroup] = useState<{
    data: ChartData[];
    loading: boolean;
    error: string;
  }>({ data: [], loading: true, error: "" });
  const [internalStatus, setInternalStatus] = useState<{
    data: ChartData[];
    loading: boolean;
    error: string;
  }>({ data: [], loading: true, error: "" });

  const fetchDataForApi = useCallback(
    async (
      endpoint: string,
      setState: React.Dispatch<
        React.SetStateAction<{
          data: ChartData[];
          loading: boolean;
          error: string;
        }>
      >,
      dateRange: DateRange | undefined
    ) => {
      setState((prev) => ({ ...prev, loading: true, error: "" }));
      let url = endpoint;
      if (dateRange?.from) {
        const fromDate = format(dateRange.from, "yyyy-MM-dd");
        const toDate = format(dateRange.to || dateRange.from, "yyyy-MM-dd");
        url += `?fromDate=${fromDate}&toDate=${toDate}`;
      }
      try {
        const response = await getRequest(url);
        let rawData;
        if (endpoint === "/analytics/my-active/internal-status") {
          rawData = response?.data?.data?.statusBreakdown;
        } else {
          rawData = response?.data?.data;
        }

        if (Array.isArray(rawData)) {
          const processedData = rawData.map((item) => ({
            label: item.label ?? "Not Specified",
            count:
              typeof item.count === "string"
                ? parseInt(item.count, 10)
                : item.count,
          }));
          setState({ data: processedData, loading: false, error: "" });
        } else {
          setState({ data: [], loading: false, error: "" });
        }
      } catch (err: unknown) {
        setState({
          data: [],
          loading: false,
          error:
            err instanceof Error
              ? err.message
              : `Failed to fetch data from ${endpoint}`,
        });
      }
    },
    []
  );

  useEffect(() => {
    fetchDataForApi(
      "/analytics/awaiting-my-action/action-pending",
      setAwaitingAction,
      awaitingActionDateRange
    );
  }, [awaitingActionDateRange, fetchDataForApi]);

  useEffect(() => {
    fetchDataForApi(
      "/analytics/my-active/case-status",
      setActiveStatus,
      activeStatusDateRange
    );
  }, [activeStatusDateRange, fetchDataForApi]);

  useEffect(() => {
    fetchDataForApi(
      "/analytics/my-active/group",
      setActiveGroup,
      activeGroupDateRange
    );
  }, [activeGroupDateRange, fetchDataForApi]);

  useEffect(() => {
    fetchDataForApi(
      "/analytics/my-active/internal-status",
      setInternalStatus,
      internalStatusDateRange
    );
  }, [internalStatusDateRange, fetchDataForApi]);

  const { hasPermission } = usePermissions();

  const permissionTabs = [
    {
      id: "my-dashboard-main",
      label: "My Dashboard",
      icon: <CircleUserRound />,
      permission: actionPermissions.VIEW_MY_DASHBOARD,
    },
    {
      id: "entity-level",
      label: "Entity Level",
      icon: <Building />,
      permission: actionPermissions.VIEW_ENTITY_DASHBOARD,
    },
    {
      id: "my-org",
      label: "My Org",
      icon: <LayoutDashboardIcon />,
      permission: actionPermissions.VIEW_ORG_DASHBOARD,
    },
    {
      id: "my-dashboard-submissions",
      label: "My Dashboard",
      icon: <CircleUserRound />,
      permission: actionPermissions.VIEW_SUBMISSIONS,
      excludeIf: actionPermissions.VIEW_ALL_REQUESTS,
    },
    {
      id: "my-dashboard-approvals",
      label: "My Dashboard",
      icon: <CircleUserRound />,
      permission: actionPermissions.VIEW_MY_APPROVALS,
      excludeIf: actionPermissions.VIEW_ALL_REQUESTS,
    },
    {
      id: "org-dashboard-extended",
      label: "Org Dashboard",
      icon: <CircleUserRound />,
      permission: actionPermissions.VIEW_ALL_REQUESTS,
    },
  ];

  const allTabs = permissionTabs.filter((tab) => {
    const hasPerm =
      !tab.permission ||
      (typeof tab.permission !== "boolean" && hasPermission(tab.permission));

    const shouldExclude =
      typeof tab.excludeIf === "string"
        ? hasPermission(tab.excludeIf)
        : tab.excludeIf === true;

    return hasPerm && !shouldExclude;
  });

  const [activeComponentModal, setActiveComponentModal] = useState<string>("");
  const [modalTitle, setModalTitle] = useState<string>("");
  useEffect(() => {
    const setTitle = () => {
      if (activeComponentModal === "KPI") {
        setModalTitle("Choose KPI Style");
      } else if (activeComponentModal == "Chart") {
        setModalTitle("Choose Chart Type");
      }
    };
    setTitle();
  }, [activeComponentModal]);

  const closeComponentModal = () => {
    setActiveComponentModal("");
  };

  if (allTabs.length === 0) {
    return (
      <div className="w-full h-[70vh] flex flex-col items-center justify-center text-center p-10">
        <div className="max-w-md">
          <MdOutlineDesktopAccessDisabled className="h-10 w-10 mx-auto mb-3" />
          <H4>No Analytics Access</H4>
          <SmallText variant="muted" className="mt-2">
            It looks like you currently don’t have access to any analytics
            modules. If you believe you should have access, please reach out to
            your administrator.
          </SmallText>
        </div>
      </div>
    );
  }

  const activeTabId = allTabs[activeTab]?.id;

  return (
    <div className="min-h-screen h-full">
      <div className="w-full border-b px-6 z-50 flex flex-col md:flex-row items-start md:items-center justify-between rounded-t-lg bg-white">
        <div className="flex items-center space-x-2 sm:space-x-4 mb-4 md:mb-[-1px]">
          {allTabs.map((tab, index) => (
            <TabButton
              key={tab.label}
              label={tab.label}
              icon={tab.icon}
              isActive={activeTab === index}
              onClick={() => setActiveTab(index)}
              className="!py-[10px]"
            />
          ))}
        </div>

        {activeTabId === "my-org" && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button size="sm" className="h-9 !px-5">
                <Plus />
                Component <ChevronDown size={16} className="" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => setActiveComponentModal("KPI")}>
                KPI
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => setActiveComponentModal("Chart")}
              >
                Charts
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>

      {activeTabId === "my-org" && (
        <DashboardBuilder
          onOpenKpiModal={() => setActiveComponentModal("KPI")}
          onOpenChartModal={() => setActiveComponentModal("Chart")}
        />
      )}
      {activeTabId === "my-dashboard-main" && (
        <div className="px-6 mt-6 overflow-y-auto max-h-screen scrollbar-hidden">
          <div>
            <StatsCard />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6 h-full pb-[200px] overflow-y-auto scrollbar-hidden">
            <ChartCard
              title="Awaiting My Action"
              data={awaitingAction.data}
              loading={awaitingAction.loading}
              error={awaitingAction.error}
              dateRange={awaitingActionDateRange}
              onDateRangeApply={setAwaitingActionDateRange}
            />
            <ChartCard
              title="My Active Cases - Status Breakdown"
              data={activeStatus.data}
              loading={activeStatus.loading}
              error={activeStatus.error}
              dateRange={activeStatusDateRange}
              onDateRangeApply={setActiveStatusDateRange}
            />
            <ChartCard
              title="My Active Cases - Group Breakdown"
              data={activeGroup.data}
              loading={activeGroup.loading}
              error={activeGroup.error}
              dateRange={activeGroupDateRange}
              onDateRangeApply={setActiveGroupDateRange}
            />
            <ChartCard
              title="My Active Cases - Incident Status Breakdown"
              data={internalStatus.data}
              loading={internalStatus.loading}
              error={internalStatus.error}
              dateRange={internalStatusDateRange}
              onDateRangeApply={setInternalStatusDateRange}
            />
          </div>
        </div>
      )}

      {activeTabId === "entity-level" && <EntityLevelDashboard />}
      {activeTabId === "my-dashboard-submissions" && <MySubmissionsDashboard />}

      {activeTabId === "my-dashboard-approvals" && <MyApprovalsDashboard />}

      {activeTabId === "org-dashboard-extended" && <RequestOrgDashboard />}
      <SheetModal
        isOpen={activeComponentModal !== ""}
        title={modalTitle}
        onClose={closeComponentModal}
        hideFooter={true}
        maxWidth="lg:max-w-[80%]"
      >
        <div className="">
          {activeComponentModal === "KPI" && (
            <KPISelectorModal onClose={closeComponentModal} />
          )}
          {activeComponentModal === "Chart" && (
            <ChartSelectorModal onClose={closeComponentModal} />
          )}
        </div>
      </SheetModal>
    </div>
  );
};

export default Dashboard;
