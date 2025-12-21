/* eslint-disable @typescript-eslint/no-explicit-any */
import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { PaginationInfo } from "@/data/interfaces/shared.interface";
import BASE_URL from "@/utils/config";
import { getSubhost } from "@/utils/api-functions";
import { FilterMetadata } from "@/data/interfaces/report.interface";

interface Report {
  id: string;
  name: string;
  description: string;
  created: {
    first_name: string;
    middle_name?: string;
    last_name: string;
  };
  created_at: string;
}

interface GetReportsResponse {
  data: Report[];
  pagination: PaginationInfo;
}

interface GetReportsArgs {
  page: number;
  limit: number;
  search?: string;
}

interface GetReportResponse {
  statusCode: number;
  message: string;
  data: {
    id: string;
    name: string;
    description: string;
    criteria_pattern: string;
    form_type: {
      id: string;
      name: string;
    };
    form: {
      id: string;
      name: string;
    };
    created_at: string;
    updated_at: string;
    created: {
      first_name: string;
      middle_name: string | null;
      last_name: string;
    };
    updated: {
      first_name: string;
      middle_name: string | null;
      last_name: string;
    } | null;
    report_condition: Array<{
      id: string;
      sequence_order: number;
      logical_operator: string;
      column_name: string | null;
      column_id: string;
      column_type?: string;
      operator: string;
      values: string[];
    }>;
    report_columns: Array<{
      id: string;
      sequence_order: number;
    }>;
  };
  timestamp: string;
}
interface GenerateReportResponse {
  success: boolean;
  data: {
    excelBuffer: string; // base64 string
    reportName: string;
  };
  metadata: {
    generated_at: string;
  };
}

interface FilterMetadataResponse {
  statusCode: number;
  message: string;
  data: FilterMetadata[];
  timestamp: string;
}

export const reportApiSlice = createApi({
  reducerPath: "reportApi",
  keepUnusedDataFor: 0,
  baseQuery: fetchBaseQuery({
    baseUrl: BASE_URL,
    credentials: "include",
    prepareHeaders: (headers) => {
      headers.set("subhost", getSubhost());
      return headers;
    },
  }),
  tagTypes: ["Report", "ReportHistory"],
  endpoints: (builder) => ({
    getFilterMetadata: builder.query<FilterMetadataResponse, void>({
      query: () => "/report/filters/metadata",
      providesTags: ["Report"],
    }),
    getReports: builder.query<GetReportsResponse, GetReportsArgs>({
      query: ({ page, limit, search }) => {
        let url = `/report?page=${page}&limit=${limit}`;
        if (search) {
          url += `&q=${encodeURIComponent(search)}`;
        }
        return url;
      },
      providesTags: (result) => {
        return result
          ? [
              ...result.data.map(({ id }) => ({
                type: "Report" as const,
                id,
              })),
              { type: "Report", id: "LIST" },
            ]
          : [{ type: "Report", id: "LIST" }];
      },
    }),

    addReport: builder.mutation<Report, Partial<Report>>({
      query: (reportData) => ({
        url: "/report",
        method: "POST",
        body: reportData,
      }),
      invalidatesTags: [{ type: "Report", id: "LIST" }],
    }),

    updateReport: builder.mutation<Report, Partial<Report> & { id: string }>({
      query: ({ id, ...reportData }) => ({
        url: `/report/${id}`,
        method: "PUT",
        body: reportData,
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: "Report", id },
        { type: "Report", id: "LIST" },
      ],
    }),

    deleteReport: builder.mutation<void, string>({
      query: (id) => ({
        url: `/report/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: (_result, _error, id) => [
        { type: "Report", id },
        { type: "Report", id: "LIST" },
      ],
    }),

    downloadReport: builder.mutation<Blob, string>({
      query: (id) => ({
        url: `/report/${id}/download`,
        method: "GET",
        responseHandler: async (response) => response.blob(),
      }),
    }),

    generateReport: builder.mutation<GenerateReportResponse, string>({
      query: (id) => ({
        url: `/report/generate/${id}`,
        method: "POST", // Changed from GET to POST
      }),
    }),
    getReport: builder.query<GetReportResponse, string>({
      query: (id) => `/report/${id}`,
      providesTags: (_result, _error, id) => [{ type: "Report", id }],
    }),

    generateReportNew: builder.mutation<any, string>({
      query: (id) => ({
        url: `/report/generate/${id}`,
        method: "POST",
      }),
    }),
    getReportHistory: builder.query<
      any,
      { id: string; page: number; limit: number }
    >({
      query: ({ id, page, limit }) => ({
        url: `/report/history/list/${id}?page=${page}&limit=${limit}`,
        method: "GET",
      }),
      providesTags: ["ReportHistory"],
    }),
    downloadReportHistory: builder.mutation<any, string>({
      query: (id) => ({
        url: `/report/download/${id}`,
        method: "GET",
      }),
    }),
  }),
});

export const {
  useGetReportsQuery,
  useAddReportMutation,
  useUpdateReportMutation,
  useDeleteReportMutation,
  useDownloadReportMutation,
  useGetReportQuery,
  useGenerateReportMutation,
  useGetFilterMetadataQuery,
  useGenerateReportNewMutation,
  useGetReportHistoryQuery,
  useDownloadReportHistoryMutation,
} = reportApiSlice;
