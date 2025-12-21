import { createApi } from "@reduxjs/toolkit/query/react";
import { PaginationInfo } from "@/data/interfaces/shared.interface";
import { baseQueryWith401Handler } from "@/store/baseQueryWith401";

interface GetCreationRulesArgs {
  page: number;
  limit: number;
  search?: string;
}

interface GetCreationRulesResponse {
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

interface GetTimeTriggerRulesArgs {
  page: number;
  limit: number;
  search?: string;
}

interface GetTimeTriggerRulesResponse {
  data: any[];
  pagination: PaginationInfo;
  statusCode?: number;
  message?: string;
}

export const caseWorkflowApiSlice = createApi({
  reducerPath: "caseWorkflowApi",
  keepUnusedDataFor: 0,
  baseQuery: baseQueryWith401Handler,
  tagTypes: ["CreationRule", "UpdateRule", "TimeTriggerRule"],
  endpoints: (builder) => ({
    getCreationRules: builder.query<
      GetCreationRulesResponse,
      GetCreationRulesArgs
    >({
      query: ({ page, limit, search }) => {
        let url = `/case-workflow-rules/creation?page=${page}&limit=${limit}`;
        if (search) {
          url += `&q=${encodeURIComponent(search)}`;
        }
        return url;
      },
      providesTags: (result) => {
        return result && result.data
          ? [
              ...result.data.map(({ id }: { id: string }) => ({
                type: "CreationRule" as const,
                id,
              })),
              { type: "CreationRule", id: "LIST" },
            ]
          : [{ type: "CreationRule", id: "LIST" }];
      },
    }),
    reorderCreationRule: builder.mutation<
      any,
      { id: string; sequence_order: number }
    >({
      query: (body) => ({
        url: `/case-workflow-rules/creation/actions/reorder`,
        method: "PUT",
        body,
      }),
      invalidatesTags: [{ type: "CreationRule", id: "LIST" }],
    }),
    toggleCreationRuleStatus: builder.mutation<any, { ids: string[] }>({
      query: (body) => ({
        url: `/case-workflow-rules/creation/toggle-status`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: (_result, _error, { ids }) => [
        ...ids.map((id) => ({ type: "CreationRule" as const, id })),
        { type: "CreationRule", id: "LIST" },
      ],
    }),

    getUpdateRules: builder.query<GetUpdateRulesResponse, GetUpdateRulesArgs>({
      query: ({ page, limit, search }) => {
        let url = `/case-workflow-rules/update?page=${page}&limit=${limit}`;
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
        url: `/case-workflow-rules/update/actions/reorder`,
        method: "PUT",
        body,
      }),
      invalidatesTags: [{ type: "UpdateRule", id: "LIST" }],
    }),
    toggleUpdateRuleStatus: builder.mutation<any, { ids: string[] }>({
      query: (body) => ({
        url: `/case-workflow-rules/update/toggle-status`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: (_result, _error, { ids }) => [
        ...ids.map((id) => ({ type: "UpdateRule" as const, id })),
        { type: "UpdateRule", id: "LIST" },
      ],
    }),

    getTimeTriggerRules: builder.query<
      GetTimeTriggerRulesResponse,
      GetTimeTriggerRulesArgs
    >({
      query: ({ page, limit, search }) => {
        let url = `/case-workflow-rules/time-trigger?page=${page}&limit=${limit}`;
        if (search) {
          url += `&q=${encodeURIComponent(search)}`;
        }
        return url;
      },
      providesTags: (result) => {
        return result && result.data
          ? [
              ...result.data.map(({ id }: { id: string }) => ({
                type: "TimeTriggerRule" as const,
                id,
              })),
              { type: "TimeTriggerRule", id: "LIST" },
            ]
          : [{ type: "TimeTriggerRule", id: "LIST" }];
      },
    }),
    reorderTimeTriggerRule: builder.mutation<
      any,
      { id: string; sequence_order: number }
    >({
      query: (body) => ({
        url: `/case-workflow-rules/time-trigger/actions/reorder`,
        method: "PUT",
        body,
      }),
      invalidatesTags: [{ type: "TimeTriggerRule", id: "LIST" }],
    }),
    toggleTimeTriggerRuleStatus: builder.mutation<any, { ids: string[] }>({
      query: (body) => ({
        url: `/case-workflow-rules/time-trigger/toggle-status`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: (_result, _error, { ids }) => [
        ...ids.map((id) => ({ type: "TimeTriggerRule" as const, id })),
        { type: "TimeTriggerRule", id: "LIST" },
      ],
    }),
  }),
});

export const {
  useGetCreationRulesQuery,
  useReorderCreationRuleMutation,
  useToggleCreationRuleStatusMutation,
  useGetUpdateRulesQuery,
  useReorderUpdateRuleMutation,
  useToggleUpdateRuleStatusMutation,
  useGetTimeTriggerRulesQuery,
  useReorderTimeTriggerRuleMutation,
  useToggleTimeTriggerRuleStatusMutation,
} = caseWorkflowApiSlice;
