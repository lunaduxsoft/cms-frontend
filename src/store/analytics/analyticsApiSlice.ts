import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import BASE_URL from "@/utils/config";
import { getSubhost } from "@/utils/api-functions";
import {
  ChartDataItem,
  StackedChartData,
  TableChartData,
  PaginationInfo,
} from "@/data/interfaces/shared.interface";
interface ApiResponse<T = any> {
  statusCode: number;
  message: string;
  data: T;
  timestamp: string;
}

// Types for analytics data
export interface AnalyticsComponent {
  id: string;
  component_type: string;
  sequence_order: number;
  kpi_component_id: string | null;
  chart_component_id: string | null;
}

export interface KpiComponentData {
  id: string;
  analytics_id: string;
  analytics_sequence_order: number;
  graph_type: string;
  name: string;
  kpi_metric: string;
  kpi_metric_subtype: string | null;
  duration_type: string;
  computed_kpi_value: number;
  compare_objective: string | null;
}

export interface KpiRule {
  sequence_order: number;
  rule_type: string;
  logical_operator: string;
  form_type_id: string | null;
  form_id: string | null;
  column_name: string | null;
  column_id: string | null;
  operator: string;
  values: string[];
}

export interface KpiDetailsData {
  id: string;
  graph_type: string;
  name: string;
  kpi_metric: string;
  kpi_metric_subtype: string | null;
  duration_type: string;
  duration_column_name: string | null;
  duration_form_field_id: string | null;
  duration_custom_from_date: string | null;
  duration_custom_to_date: string | null;
  compare_type: string | null;
  compare_from_date: string | null;
  compare_to_date: string | null;
  compare_objective: string | null;
  kpi_component_rules: KpiRule[];
}

export interface ChartComponentData {
  id: string;
  analytics_id: string;
  analytics_sequence_order: number;
  graph_type: string;
  name: string;
  charts_measure: string;
  charts_measure_subtype: string | null;
  grouping_type: string;
  grouping_column_name: string | null;
  grouping_form_field_id: string | null;
  grouping_custom_from_date: string | null;
  grouping_custom_to_date: string | null;
  grouping_stacked_type: string | null;
  grouping_stacked_column_name: string | null;
  grouping_stacked_form_field_id: string | null;
  grouping_stacked_custom_from_date: string | null;
  grouping_stacked_custom_to_date: string | null;
  sort_by: string;
  maximum_grouping: number;
  computed_charts_data: ChartDataItem[] | StackedChartData | TableChartData;
}

export interface ChartRule {
  sequence_order: number;
  rule_type: string;
  logical_operator: string;
  form_type_id: string | null;
  form_id: string | null;
  column_name: string | null;
  column_id: string | null;
  operator: string;
  values: string[];
}

export interface ChartDetailsData {
  id: string;
  graph_type: string;
  name: string;
  charts_measure: string;
  charts_measure_subtype: string | null;
  grouping_type: string;
  grouping_column_name: string | null;
  grouping_form_field_id: string | null;
  grouping_custom_from_date: string | null;
  grouping_custom_to_date: string | null;
  grouping_stacked_type: string | null;
  grouping_stacked_column_name: string | null;
  grouping_stacked_form_field_id: string | null;
  grouping_stacked_custom_from_date: string | null;
  grouping_stacked_custom_to_date: string | null;
  sort_by: string;
  maximum_grouping: number;
  form_type_id: string | null;
  form_id: string | null;
  charts_component_rules: ChartRule[];
}

export const analyticsApiSlice = createApi({
  reducerPath: "analyticsApi",
  baseQuery: fetchBaseQuery({
    baseUrl: BASE_URL,
    credentials: "include",
    prepareHeaders: (headers) => {
      headers.set("subhost", getSubhost());
      return headers;
    },
  }),
  tagTypes: ["KPI", "Chart", "Analytics"],
  endpoints: (builder) => ({
    // Cases listing via analytics slice (mirrors caseApi getCase)
    getAnalyticsCases: builder.query<
      { data: any[]; pagination: PaginationInfo },
      { page: number; limit: number; search?: string; type?: string }
    >({
      query: ({ page, limit, search, type }) => {
        let url = `/case?page=${page}&limit=${limit}`;
        if (search) {
          url += `&q=${encodeURIComponent(search)}`;
        }
        if (type) {
          url += `&caseTabFilter=${encodeURIComponent(type)}`;
        }
        return url;
      },
      providesTags: (result) => {
        return result
          ? [
              ...result.data.map(({ id }) => ({
                type: "Analytics" as const,
                id,
              })),
              { type: "Analytics", id: "CASES_LIST" },
            ]
          : [{ type: "Analytics", id: "CASES_LIST" }];
      },
    }),
    getChartCases: builder.query<
      { data: any[]; pagination: PaginationInfo },
      { chartId: string; page: number; limit: number; search?: string }
    >({
      query: ({ chartId, page, limit, search }) => {
        let url = `/analytics/charts/${chartId}/cases?page=${page}&limit=${limit}`;
        if (search) {
          url += `&q=${encodeURIComponent(search)}`;
        }
        return url;
      },
      providesTags: (result, _, { chartId }) => {
        return result
          ? [
              ...result.data.map(({ id }) => ({
                type: "Chart" as const,
                id: `cases-${id}`,
              })),
              { type: "Chart", id: `cases-list-${chartId}` },
            ]
          : [{ type: "Chart", id: `cases-list-${chartId}` }];
      },
    }),
    getKpiCases: builder.query<
      { data: any[]; pagination: PaginationInfo },
      { kpiId: string; page: number; limit: number; search?: string }
    >({
      query: ({ kpiId, page, limit, search }) => {
        let url = `/analytics/kpi/${kpiId}/cases?page=${page}&limit=${limit}`;
        if (search) {
          url += `&q=${encodeURIComponent(search)}`;
        }
        return url;
      },
      providesTags: (result, _, { kpiId }) => {
        return result
          ? [
              ...result.data.map(({ id }) => ({
                type: "KPI" as const,
                id: `cases-${id}`,
              })),
              { type: "KPI", id: `cases-list-${kpiId}` },
            ]
          : [{ type: "KPI", id: `cases-list-${kpiId}` }];
      },
    }),
    addKpi: builder.mutation<ApiResponse, any>({
      query: (payload) => ({
        url: "/analytics/kpi",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["KPI", "Analytics"],
    }),
    addChart: builder.mutation<ApiResponse, any>({
      query: (payload) => ({
        url: "/analytics/charts",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["Chart", "Analytics"],
    }),
    getAnalytics: builder.query<ApiResponse<AnalyticsComponent[]>, void>({
      query: () => "/analytics",
      providesTags: [{ type: "Analytics", id: "LIST" }],
    }),
    getKpiById: builder.query<ApiResponse<KpiComponentData>, string>({
      query: (kpiId) => `/analytics/kpi/id/${kpiId}`,
      providesTags: (_, __, kpiId) => [{ type: "KPI", id: kpiId }],
    }),
    getKpiDetails: builder.query<ApiResponse<KpiDetailsData>, string>({
      query: (kpiId) => `/analytics/kpi/${kpiId}`,
      providesTags: (_, __, kpiId) => [{ type: "KPI", id: `details-${kpiId}` }],
    }),
    getChartById: builder.query<ApiResponse<ChartComponentData>, string>({
      query: (chartId) => `/analytics/charts/id/${chartId}`,
      providesTags: (_, __, chartId) => [{ type: "Chart", id: chartId }],
    }),
    getChartDetails: builder.query<ApiResponse<ChartDetailsData>, string>({
      query: (chartId) => `/analytics/charts/${chartId}`,
      providesTags: (_, __, chartId) => [
        { type: "Chart", id: `details-${chartId}` },
      ],
    }),
    reorderAnalytics: builder.mutation<
      ApiResponse,
      { id: string; sequence_order: number }
    >({
      query: (payload) => ({
        url: "/analytics/reorder",
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["Analytics"],
    }),
    deleteChart: builder.mutation<ApiResponse, string>({
      query: (chartId) => ({
        url: `/analytics/charts/${chartId}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Chart", "Analytics"],
    }),
    deleteKpi: builder.mutation<ApiResponse, string>({
      query: (kpiId) => ({
        url: `/analytics/kpi/${kpiId}`,
        method: "DELETE",
      }),
      invalidatesTags: ["KPI", "Analytics"],
    }),
    updateChart: builder.mutation<
      ApiResponse,
      { chartId: string; payload: any }
    >({
      query: ({ chartId, payload }) => ({
        url: `/analytics/charts/${chartId}`,
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["Chart", "Analytics"],
    }),
    updateKpi: builder.mutation<ApiResponse, { kpiId: string; payload: any }>({
      query: ({ kpiId, payload }) => ({
        url: `/analytics/kpi/${kpiId}`,
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["KPI", "Analytics"],
    }),
  }),
});

export const {
  useGetAnalyticsCasesQuery,
  useGetChartCasesQuery,
  useGetKpiCasesQuery,
  useAddKpiMutation,
  useAddChartMutation,
  useGetAnalyticsQuery,
  useGetKpiByIdQuery,
  useGetKpiDetailsQuery,
  useGetChartByIdQuery,
  useGetChartDetailsQuery,
  useReorderAnalyticsMutation,
  useDeleteChartMutation,
  useDeleteKpiMutation,
  useUpdateChartMutation,
  useUpdateKpiMutation,
} = analyticsApiSlice;
