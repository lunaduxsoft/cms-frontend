import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { getSubhost } from "@/utils/api-functions";
import BASE_URL from "@/utils/config";
import { PaginationInfo } from "@/data/interfaces/shared.interface";

export interface UploadedEntity {
  id: string;
  name: string;
  first_name: string;
  middle_name: string;
  last_name: string;
  email_id: string;
}

export interface BulkUploadAuditLog {
  id: string;
  row_number: number;
  error_message: string;
}

export interface BulkUploadSummary {
  id: string;
  entity_type: string;
  total: number;
  success: number;
  failed: number;
  uploaded: UploadedEntity;
  created_at: string;
}

export interface BulkUploadDetail extends BulkUploadSummary {
  bulkUploadAuditLog: BulkUploadAuditLog[];
}

export interface BulkUploadDetailResponse {
  statusCode: number;
  message: string;
  data: BulkUploadDetail;
  timestamp: string;
}

interface GetBulkUploadResponse {
  data: BulkUploadSummary[];
  pagination: PaginationInfo;
}

interface GetBulkUploadLogsArgs {
  entityType: string;
  formId?: string;
  page: number;
  pageSize: number;
  search?: string;
}

export const bulkUploadLogsApiSlice = createApi({
  reducerPath: "bulkUploadLogs",
  keepUnusedDataFor: 0,
  baseQuery: fetchBaseQuery({
    baseUrl: BASE_URL,
    credentials: "include",
    prepareHeaders: (headers) => {
      headers.set("subhost", getSubhost());
      return headers;
    },
  }),
  tagTypes: ["BulkUploadLogs"],
  endpoints: (builder) => ({
    getBulkUploadLogs: builder.query<
      GetBulkUploadResponse,
      GetBulkUploadLogsArgs
    >({
      query: ({ entityType, formId, page, pageSize: limit, search }) => {
        const params = new URLSearchParams({
          entityType,

          page: String(page),
          limit: String(limit),
        });
        if (search) {
          params.append("q", search);
        }
        if (formId) {
          params.append("formId", formId);
        }
        return {
          url: `/bulk-upload-summary-logs?${params.toString()}`,
          method: "GET",
        };
      },
      providesTags: (result) =>
        result
          ? [
              ...result.data.map(({ id }) => ({
                type: "BulkUploadLogs" as const,
                id,
              })),
              { type: "BulkUploadLogs", id: "LIST_ALL" },
            ]
          : [{ type: "BulkUploadLogs", id: "LIST_ALL" }],
    }),
    getBulkUploadLogDetail: builder.query<BulkUploadDetailResponse, string>({
      query: (bulkSummaryLogId) => ({
        url: `/bulk-upload-summary-logs/detail/${bulkSummaryLogId}`,
        method: "GET",
      }),
      providesTags: (_result, _error, id) => [{ type: "BulkUploadLogs", id }],
    }),
  }),
});

export const { useGetBulkUploadLogsQuery, useGetBulkUploadLogDetailQuery } =
  bulkUploadLogsApiSlice;
