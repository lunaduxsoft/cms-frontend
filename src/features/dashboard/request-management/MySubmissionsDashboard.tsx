import React, { useCallback, useEffect, useState } from "react";
import { DateRange } from "react-day-picker";
import { endOfMonth, format, startOfMonth } from "date-fns";
import { getRequest } from "@/utils/api-functions";
import { ChartCard, ChartData } from "@/pages/Dashboard";
import { useSelector } from "react-redux";
import { RootState } from "@/store/store";

const MySubmissionsDashboard: React.FC = () => {
  const user = useSelector((state: RootState) => state.auth.user);
  const userId = user?.id;
  const initialDateRange = {
    from: startOfMonth(new Date()),
    to: endOfMonth(new Date()),
  };

  const [requestTypesDateRange, setRequestTypesDateRange] = useState<
    DateRange | undefined
  >(initialDateRange);
  const [statusesDateRange, setStatusesDateRange] = useState<
    DateRange | undefined
  >(initialDateRange);

  const [requestTypes, setRequestTypes] = useState<{
    data: ChartData[];
    loading: boolean;
    error: string;
  }>({ data: [], loading: true, error: "" });
  const [statuses, setStatuses] = useState<{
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
      url += `${url.includes("?") ? "&" : "?"}userId=${userId}`;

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
      "/requests/analytics/request-types",
      setRequestTypes,
      requestTypesDateRange
    );
  }, [requestTypesDateRange, fetchDataForApi]);

  useEffect(() => {
    fetchDataForApi(
      "/requests/analytics/statuses",
      setStatuses,
      statusesDateRange
    );
  }, [statusesDateRange, fetchDataForApi]);

  return (
    <div>
      {" "}
      <div className="px-6 mt-6 overflow-y-auto max-h-screen scrollbar-hidden">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 h-full pb-[200px] overflow-y-auto scrollbar-hidden">
          <ChartCard
            title="Statuses"
            data={statuses.data}
            loading={statuses.loading}
            error={statuses.error}
            dateRange={statusesDateRange}
            onDateRangeApply={setStatusesDateRange}
          />
          <ChartCard
            title="Request Types"
            data={requestTypes.data}
            loading={requestTypes.loading}
            error={requestTypes.error}
            dateRange={requestTypesDateRange}
            onDateRangeApply={setRequestTypesDateRange}
          />
        </div>
      </div>
    </div>
  );
};

export default MySubmissionsDashboard;
