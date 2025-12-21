import { createApi } from "@reduxjs/toolkit/query/react";
import { PaginationInfo } from "@/data/interfaces/shared.interface";
import { baseQueryWith401Handler } from "@/store/baseQueryWith401";

interface GetSubmissionRulesArgs {
  page: number;
  limit: number;
  search?: string;
}

interface GetSubmissionRulesResponse {
  data: any[];
  pagination: PaginationInfo;
  statusCode?: number;
  message?: string;
}

interface GetUpdateRulesArgs {
  page: number;
  limit: number;
  search?: string;
}

interface GetUpdateRulesResponse {
  data: any[];
  pagination: PaginationInfo;
  statusCode?: number;
  message?: string;
}

export const requestWorkflowApiSlice = createApi({
  reducerPath: "requestWorkflowApi",
  keepUnusedDataFor: 0,
  baseQuery: baseQueryWith401Handler,
  tagTypes: ["SubmissionRule", "UpdateRule"],
  endpoints: (builder) => ({
    getSubmissionRules: builder.query<
      GetSubmissionRulesResponse,
      GetSubmissionRulesArgs
    >({
      query: ({ page, limit, search }) => {
        let url = `/request-workflow-rules/submission?page=${page}&limit=${limit}`;
        if (search) {
          url += `&q=${encodeURIComponent(search)}`;
        }
        return url;
      },
      providesTags: (result) => {
        return result && result.data
          ? [
              ...result.data.map(({ id }: { id: string }) => ({
                type: "SubmissionRule" as const,
                id,
              })),
              { type: "SubmissionRule", id: "LIST" },
            ]
          : [{ type: "SubmissionRule", id: "LIST" }];
      },
    }),
    reorderSubmissionRule: builder.mutation<
      any,
      { id: string; sequence_order: number }
    >({
      query: (body) => ({
        url: `/request-workflow-rules/submission/actions/reorder`,
        method: "PUT",
        body,
      }),
      invalidatesTags: [{ type: "SubmissionRule", id: "LIST" }],
    }),
    toggleSubmissionRulesStatus: builder.mutation<any, { ids: string[] }>({
      query: (body) => ({
        url: `/request-workflow-rules/submission/toggle-status`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: (_result, _error, { ids }) => [
        ...ids.map((id) => ({ type: "SubmissionRule" as const, id })),
        { type: "SubmissionRule", id: "LIST" },
      ],
    }),

    getUpdateRules: builder.query<GetUpdateRulesResponse, GetUpdateRulesArgs>({
      query: ({ page, limit, search }) => {
        let url = `/request-workflow-rules/update?page=${page}&limit=${limit}`;
        if (search) {
          url += `&q=${encodeURIComponent(search)}`;
        }
        return url;
      },
      providesTags: (result) => {
        return result && result.data
          ? [
              ...result.data.map(({ id }: { id: string }) => ({
                type: "UpdateRule" as const,
                id,
              })),
              { type: "UpdateRule", id: "LIST" },
            ]
          : [{ type: "UpdateRule", id: "LIST" }];
      },
    }),
    reorderUpdateRule: builder.mutation<
      any,
      { id: string; sequence_order: number }
    >({
      query: (body) => ({
        url: `/request-workflow-rules/update/actions/reorder`,
        method: "PUT",
        body,
      }),
      invalidatesTags: [{ type: "UpdateRule", id: "LIST" }],
    }),
    toggleUpdateRuleStatus: builder.mutation<any, { ids: string[] }>({
      query: (body) => ({
        url: `/request-workflow-rules/update/toggle-status`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: (_result, _error, { ids }) => [
        ...ids.map((id) => ({ type: "UpdateRule" as const, id })),
        { type: "UpdateRule", id: "LIST" },
      ],
    }),
  }),
});

export const {
  useGetSubmissionRulesQuery,
  useReorderSubmissionRuleMutation,
  useToggleSubmissionRulesStatusMutation,
  useGetUpdateRulesQuery,
  useReorderUpdateRuleMutation,
  useToggleUpdateRuleStatusMutation,
} = requestWorkflowApiSlice;
