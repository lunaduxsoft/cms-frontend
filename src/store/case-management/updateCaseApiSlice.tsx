import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import BASE_URL from "@/utils/config";
import { getSubhost } from "@/utils/api-functions";
import { PaginationState } from "@tanstack/react-table";
import { MasterDataItem } from "@/data/interfaces/shared.interface";
import { ApprovalItem } from "@/components/table/columns/case-management/tatApprovalColumns";

interface TatInfo {
  id?: string;
  case_tat_action_date?: string;
  case_assigned_date?: string;
  tat_days?: number;
  tat_due_date?: string;
  tat_status?: string;
}
interface SubStatusItem extends MasterDataItem {
  tat_days?: number;
}

export interface ApproverUser {
  id: string;
  first_name: string;
  middle_name?: string | null;
  last_name: string;
  email?: string | null;
}

export interface TatExtensionApproval {
  id: string;
  status: string;
  approver_remark: string | null;
  approved_at: string | null;
  approver_user?: ApproverUser | null;
}

export interface ExtensionHistoryItem {
  id: string;
  tat_type: string;
  case: { case_id: string };
  tat_extension_days: number;
  requester_remark: string;
  requested_at: string;
  requested_from_user: {
    first_name: string;
    last_name: string;
    middle_name: string;
  };
  is_approver: boolean;
  tat_extension_approval: TatExtensionApproval[];
}

export interface Pagination {
  limit: number;
  currentPage: number;
  totalRecords: number;
  totalPages: number;
}

export interface ApprovalReminderItem {
  id: string;
  status: string;
  approver_remark: string | null;
  approved_at: string | null;
  tat_extension_request: {
    id: string;
    tat_type: string;
    tat_extension_days: number;
    requester_remark: string;
    requested_at: string;
    case: {
      case_id: string;
    };
    requested_from_user: {
      first_name: string;
      middle_name: string | null;
      last_name: string;
    };
  };
}

export interface ExtensionHistoryResponse {
  data: ExtensionHistoryItem[];
  pagination: Pagination;
}
export const updateCaseApiSlice = createApi({
  reducerPath: "updateCaseApi",
  baseQuery: fetchBaseQuery({
    baseUrl: BASE_URL,
    credentials: "include",
    prepareHeaders: (headers) => {
      headers.set("subhost", getSubhost());
      return headers;
    },
  }),
  tagTypes: [
    "ExtensionHistory",
    "Case",
    "TatApprovals",
    "Tat",
    "CaseTatReminders",
  ],
  endpoints: (builder) => ({
    getSubStatuses: builder.query<SubStatusItem[], string>({
      query: (statusId) => `/sub-status/dropdown/${statusId}`,
      transformResponse: (response: { data?: SubStatusItem[] }) =>
        response.data || [],
    }),
    getTatInfo: builder.query<TatInfo, { caseId: string; subStatusId: string }>(
      {
        query: ({ caseId, subStatusId }) =>
          `/case-tat/${caseId}/${subStatusId}`,
        transformResponse: (response: { data?: { subStatusTat?: TatInfo } }) =>
          response.data?.subStatusTat || ({} as TatInfo),
        providesTags: (_result, _error, { caseId }) => [
          { type: "Tat", id: caseId },
        ],
      }
    ),
    getUserTat: builder.query<TatInfo, string>({
      query: (userId) => `/case-tat/${userId}`,
      transformResponse: (response: { data?: TatInfo }) =>
        response.data || ({} as TatInfo),
      providesTags: (_result, _error, userId) => [{ type: "Tat", id: userId }],
    }),

    getCaseTatReminders: builder.query<ApprovalReminderItem[], string>({
      query: (caseId) =>
        `/case-tat-extension/approvals?caseId=${caseId}&filter=reminders`,
      transformResponse: (response: {
        data?: { data?: ApprovalReminderItem[] } | ApprovalReminderItem[];
      }) => {
        if (Array.isArray(response.data)) {
          return response.data;
        }
        return response.data?.data || [];
      },
      providesTags: (_result, _error, caseId) => [
        { type: "CaseTatReminders", id: caseId },
      ],
    }),

    getTatApprovals: builder.query<
      { data: ApprovalItem[]; pagination: Pagination },
      {
        pagination: PaginationState;
        filters?: Record<string, string | number | boolean>;
      }
    >({
      query: ({ pagination, filters }) => {
        const params = new URLSearchParams({
          page: String(pagination.pageIndex + 1),
          limit: String(pagination.pageSize),
        });

        if (filters) {
          Object.entries(filters).forEach(([key, value]) => {
            if (value !== undefined && value !== null) {
              params.append(key, String(value));
            }
          });
        }
        return `/case-tat-extension/approvals?${params.toString()}`;
      },
      transformResponse: (response: {
        data?: ApprovalItem[];
        pagination?: Pagination;
      }) => ({
        data: response.data || [],
        pagination: response.pagination || {
          totalPages: 0,
          totalRecords: 0,
          limit: 10,
          currentPage: 1,
        },
      }),
      providesTags: (_result) => [{ type: "TatApprovals", id: "LIST" }],
      keepUnusedDataFor: 0,
    }),

    evaluateTargetDate: builder.query<
      string | null,
      { sub_status_id: string; case_tat_action_date: string }
    >({
      queryFn: async (arg, _queryApi, _extraOptions, fetchWithBQ) => {
        const result = await fetchWithBQ({
          url: "/case-tat/evaluate-substatus-tat",
          method: "POST",
          body: arg,
        });

        if (result.error) return { error: result.error };

        const data = result.data as {
          statusCode: number;
          message: string;
          data?: { tat?: string };
          timestamp: string;
        };

        return data.data?.tat ? { data: data.data.tat } : { data: null };
      },
    }),
    updateCaseDetails: builder.mutation<void, { caseId: string; payload: any }>(
      {
        query: ({ caseId, payload }) => ({
          url: `/case/${caseId}`,
          method: "PUT",
          body: payload,
        }),
        invalidatesTags: (_result, _error, { caseId }) => [
          { type: "Case", id: "LIST" },
          { type: "Case", id: caseId },
        ],
      }
    ),
    requestTatExtension: builder.mutation<void, any>({
      query: (payload) => ({
        url: "/case-tat-extension",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: (_result, _error, { case_id }) => [
        { type: "ExtensionHistory", id: case_id },
      ],
    }),

    getExtensionRequests: builder.query<
      { data: ExtensionHistoryItem[]; pagination: Pagination },
      {
        pagination: PaginationState;
        filters?: Record<string, string | number | boolean>;
      }
    >({
      query: ({ pagination, filters }) => {
        const params = new URLSearchParams({
          page: String(pagination.pageIndex + 1),
          limit: String(pagination.pageSize),
        });

        if (filters) {
          Object.entries(filters).forEach(([key, value]) => {
            if (value !== undefined && value !== null) {
              params.append(key, String(value));
            }
          });
        }
        return `/case-tat-extension/requests?${params.toString()}`;
      },
      transformResponse: (response: {
        data?: ExtensionHistoryItem[];
        pagination?: Pagination;
      }) => ({
        data: response.data || [],
        pagination: response.pagination || {
          totalPages: 0,
          totalRecords: 0,
          limit: 10,
          currentPage: 1,
        },
      }),
      providesTags: (_result) => [{ type: "TatApprovals", id: "LIST" }],
      keepUnusedDataFor: 0,
    }),

    updateTatApproval: builder.mutation<
      { success?: boolean; message?: string },
      {
        requestId: string;
        payload: { status: string; approver_remark: string };
        caseId: string;
      }
    >({
      query: ({ requestId, payload }) => ({
        url: `/case-tat-extension/${requestId}`,
        method: "PATCH",
        body: payload,
      }),
      invalidatesTags: (_result, _error, { caseId }) => [
        { type: "TatApprovals", id: "LIST" },
        { type: "Tat" },
        { type: "CaseTatReminders", id: caseId },
      ],
    }),
  }),
});

export const {
  useLazyGetSubStatusesQuery,
  useLazyGetTatInfoQuery,
  useGetTatInfoQuery,
  useGetUserTatQuery,
  useGetCaseTatRemindersQuery,
  useLazyEvaluateTargetDateQuery,
  useUpdateCaseDetailsMutation,
  useRequestTatExtensionMutation,
  useGetExtensionRequestsQuery,
  useGetTatApprovalsQuery,
  useUpdateTatApprovalMutation,
} = updateCaseApiSlice;
