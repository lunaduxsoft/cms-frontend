import React, { useCallback, useEffect, useState } from "react";
import { DateRange } from "react-day-picker";
import { endOfMonth, format, startOfMonth } from "date-fns";
import { getRequest } from "@/utils/api-functions";
import { ChartCard, ChartData } from "@/pages/Dashboard";
import { useSelector } from "react-redux";
import { RootState } from "@/store/store";
import { CheckCircle } from "lucide-react";
import SimpleStatCard from "@/components/ui/custom/simple-stats-card";

const MyApprovalsDashboard: React.FC = () => {
  const user = useSelector((state: RootState) => state.auth.user);
  const userId = user?.id;

  const initialDateRange = {
    from: startOfMonth(new Date()),
    to: endOfMonth(new Date()),
  };

  const [statusesDateRange, setStatusesDateRange] = useState<
    DateRange | undefined
  >(initialDateRange);

  const [pendingMyApprovalDateRange] = useState<DateRange | undefined>(
    initialDateRange
  );

  const [pendingMyApproval, setPendingMyApproval] = useState<{
    count: number;
    loading: boolean;
    error: string;
  }>({ count: 0, loading: true, error: "" });

  const [statuses, setStatuses] = useState<{
    data: ChartData[];
    loading: boolean;
    error: string;
  }>({ data: [], loading: true, error: "" });

  const fetchDataForApi = useCallback(
    async (endpoint: string, dateRange: DateRange | undefined) => {
      let url = endpoint;
      if (dateRange?.from) {
        const fromDate = format(dateRange.from, "yyyy-MM-dd");
        const toDate = format(dateRange.to || dateRange.from, "yyyy-MM-dd");
        url += `?fromDate=${fromDate}&toDate=${toDate}`;
      }
      url += `${url.includes("?") ? "&" : "?"}userId=${userId}`;
      const response = await getRequest(url);
      return response?.data?.data;
    },
    [userId]
  );

  useEffect(() => {
    const fetchPendingApprovals = async () => {
      setPendingMyApproval((prev) => ({ ...prev, loading: true, error: "" }));
      try {
        const result = await fetchDataForApi(
          "/requests/analytics/pending-my-approval/count",
          pendingMyApprovalDateRange
        );
        const count =
          typeof result === "number"
            ? result
            : Array.isArray(result)
            ? result[0]?.count ?? 0
            : 0;
        setPendingMyApproval({ count, loading: false, error: "" });
      } catch (err: any) {
        setPendingMyApproval({
          count: 0,
          loading: false,
          error:
            err instanceof Error
              ? err.message
              : "Failed to fetch pending approvals",
        });
      }
    };

    fetchPendingApprovals();
  }, [fetchDataForApi, pendingMyApprovalDateRange]);

  useEffect(() => {
    const fetchStatuses = async () => {
      setStatuses((prev) => ({ ...prev, loading: true, error: "" }));
      try {
        const data = await fetchDataForApi(
          "/requests/analytics/statuses",
          statusesDateRange
        );
        const processed = Array.isArray(data)
          ? data.map((item) => ({
              label: item.label ?? "Not Specified",
              count:
                typeof item.count === "string"
                  ? parseInt(item.count, 10)
                  : item.count,
            }))
          : [];
        setStatuses({ data: processed, loading: false, error: "" });
      } catch (err: any) {
        setStatuses({
          data: [],
          loading: false,
          error:
            err instanceof Error
              ? err.message
              : "Failed to fetch statuses data",
        });
      }
    };

    fetchStatuses();
  }, [fetchDataForApi, statusesDateRange]);

  return (
    <div className="px-6 mt-6 overflow-y-auto max-h-screen scrollbar-hidden">
      <div className="grid grid-cols-1 gap-6 h-full pb-[200px] overflow-y-auto scrollbar-hidden">
        <SimpleStatCard
          title="Pending My Approval"
          count={pendingMyApproval.count}
          icon={CheckCircle}
          color="bg-red-100"
          textColor="text-red"
          loading={pendingMyApproval.loading}
        />
        <ChartCard
          title="Statuses"
          data={statuses.data}
          loading={statuses.loading}
          error={statuses.error}
          dateRange={statusesDateRange}
          onDateRangeApply={setStatusesDateRange}
        />
      </div>
    </div>
  );
};

export default MyApprovalsDashboard;
