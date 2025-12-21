import React, { useEffect, useMemo, useState } from "react";
import { Clock, Eye, UserRoundPen } from "lucide-react";
import { getRequest } from "@/utils/api-functions";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Card, CardContent } from "@/components/ui/card";
import { useDebounce } from "use-debounce";
import { useGetCaseQuery } from "@/store/case-management/caseManagementApiSlice";
import { PaginationState } from "@tanstack/react-table";
import SheetModal from "@/components/ui/custom/sheet-modal";
import { analyticsManagementColumns } from "@/components/table/columns/case-management/analyticsCaseColumns";
import { AnalyticsDataTable } from "@/components/table/AnalyticsDataTable";

interface StatCardProps {
  title: string;
  value: number;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  textColor: string;
  loading: boolean;
  onEyeClick: () => void;
}

const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  icon: Icon,
  textColor,
  color,
  loading,
  onEyeClick,
}) => (
  <Card className="card-item group">
    <CardContent className="p-4">
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <p className="text-black text-sm">{title}</p>
            <button
              onClick={onEyeClick}
              className="cursor-pointer opacity-0 group-hover:opacity-100 transition-opacity duration-200"
            >
              <Eye className="w-4 h-4 text-gray-500 hover:text-gray-700" />
            </button>
          </div>

          {loading ? (
            <Skeleton className="h-10 w-10 rounded-md text-muted" />
          ) : (
            <div className={`text-4xl font-bold ${textColor}`}>{value}</div>
          )}
        </div>
        <div className={`p-3 rounded-lg ${color}`}>
          <Icon className={`w-6 h-6 ${textColor}`} />
        </div>
      </div>
    </CardContent>
  </Card>
);

const StatsCard: React.FC = () => {
  const [awaitingAction, setAwaitingAction] = useState(0);
  const [activeCases, setActiveCases] = useState(0);
  const [awaitingLoading, setAwaitingLoading] = useState(true);
  const [activeCasesLoading, setActiveCasesLoading] = useState(true);
  const [awaitingError, setAwaitingError] = useState("");
  const [activeCasesError, setActiveCasesError] = useState("");
  const [sheetType, setSheetType] = useState<
    "AwaitingAction" | "MyActive" | null
  >(null);
  const [search, setSearch] = useState("");
  const [debouncedSearch] = useDebounce(search, 500);

  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });

  const { data, isLoading, isFetching } = useGetCaseQuery(
    {
      page: pagination.pageIndex + 1,
      limit: pagination.pageSize,
      search: debouncedSearch || undefined,
      type: sheetType || undefined,
    },
    {
      skip: !sheetType,
    }
  );

  // Extract dynamic hierarchy levels from cases data
  const dynamicHierarchyLevels = useMemo(() => {
    const levels = new Set<string>();
    const dataToCheck = data?.data || [];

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
  }, [data?.data]);

  const columns = useMemo(
    () => analyticsManagementColumns(dynamicHierarchyLevels),
    [dynamicHierarchyLevels]
  );

  useEffect(() => {
    const fetchAwaitingAction = async () => {
      setAwaitingLoading(true);
      try {
        const response = await getRequest(
          `/analytics/awaiting-my-action/count`
        );
        if (!response.success) throw new Error(response.error as string);
        setAwaitingAction(response?.data?.data || 0);
      } catch (err: any) {
        setAwaitingError(err.message || "Failed to fetch awaiting actions");
      } finally {
        setAwaitingLoading(false);
      }
    };

    const fetchActiveCases = async () => {
      setActiveCasesLoading(true);
      try {
        const response = await getRequest(`/analytics/my-active/count`);
        if (!response.success) throw new Error(response.error as string);
        setActiveCases(response?.data?.data || 0);
      } catch (err: any) {
        setActiveCasesError(
          err.message || "Failed to fetch pending ActiveCases"
        );
      } finally {
        setActiveCasesLoading(false);
      }
    };

    fetchAwaitingAction();
    fetchActiveCases();
  }, []);

  const handleEyeClick = (type: "AwaitingAction" | "MyActive") => {
    setSheetType(type);
  };

  const statCardsData = [
    {
      title: "Awaiting My Action",
      value: awaitingAction,
      icon: Clock,
      color: "bg-red-100",
      textColor: "text-red-600",
      loading: awaitingLoading,
      type: "AwaitingAction" as const,
    },
    {
      title: "My Active Cases",
      value: activeCases,
      icon: UserRoundPen,
      color: "bg-primary/10",
      textColor: "text-primary",
      loading: activeCasesLoading,
      type: "MyActive" as const,
    },
  ];

  const tableData = data?.data ?? [];
  const paginationInfo = data?.pagination;
  const pageCount = paginationInfo?.totalPages ?? -1;
  const totalRecords = paginationInfo?.totalRecords ?? 0;

  return (
    <>
      <div className="space-y-4">
        {awaitingError || activeCasesError ? (
          <Alert variant="destructive">
            <AlertTitle>Error</AlertTitle>
            <AlertDescription>
              {awaitingError && <div>{awaitingError}</div>}
              {activeCasesError && <div>{activeCasesError}</div>}
            </AlertDescription>
          </Alert>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {statCardsData.map((card) => (
              <StatCard
                key={card.type}
                {...card}
                onEyeClick={() => handleEyeClick(card.type)}
              />
            ))}
          </div>
        )}
      </div>

      <SheetModal
        isOpen={Boolean(sheetType)}
        onClose={() => setSheetType(null)}
        title={
          sheetType === "AwaitingAction"
            ? "Awaiting My Action"
            : "My Active Cases"
        }
        maxWidth="max-w-4xl"
        hideFooter={true}
        childClassName="h-full"
      >
        <div className="px-4 h-full pb-1 pt-2">
          <AnalyticsDataTable
            data={tableData}
            isLoading={isLoading || isFetching}
            columnConfig={{
              columns: columns,
              showColumnVisibilityToggle: true,
            }}
            paginationConfig={{
              pagination: pagination,
              onPaginationChange: setPagination,
              pageCount: pageCount,
              totalRecords: totalRecords,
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
    </>
  );
};

export default StatsCard;
