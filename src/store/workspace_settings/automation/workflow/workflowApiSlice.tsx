import { createApi } from "@reduxjs/toolkit/query/react";
import { PaginationInfo } from "@/data/interfaces/shared.interface";
import { baseQueryWith401Handler } from "@/store/baseQueryWith401";

interface GetWorkflowResponse {
  data: any[];
  pagination: PaginationInfo;
}

interface GetWorkflowArgs {
  page: number;
  limit: number;
  search?: string;
}
interface UpdateWorkflowArgs {
  id: string;
  body: Partial<any>;
}
interface GetWorkflowByIdArgs {
  id: string | number;
}
export const workflowApiSlice = createApi({
  reducerPath: "workflowApi",
  keepUnusedDataFor: 0,
  baseQuery: baseQueryWith401Handler,
  tagTypes: ["Workflow"],
  endpoints: (builder) => ({
    getWorkflows: builder.query<GetWorkflowResponse, GetWorkflowArgs>({
      query: ({ page, limit, search }) => {
        let url = `/workflows?page=${page}&limit=${limit}`;
        if (search) {
          url += `&q=${encodeURIComponent(search)}`;
        }
        return url;
      },
      providesTags: (_result) => {
        return _result
          ? [
              ..._result.data.map(({ id }) => ({
                type: "Workflow" as const,
                id,
              })),
              { type: "Workflow", id: "LIST" },
            ]
          : [{ type: "Workflow", id: "LIST" }];
      },
    }),
    getWorkflowById: builder.query<any, GetWorkflowByIdArgs>({
      query: ({ id }) => `/workflows/${id}`,
      providesTags: (_result, _error, { id }) => [{ type: "Workflow", id }],
    }),
    addWorkflow: builder.mutation<any, Partial<any>>({
      query: (userData) => ({
        url: "/workflows",
        method: "POST",
        body: userData,
      }),
      invalidatesTags: [{ type: "Workflow", id: "LIST" }],
    }),
    updateWorkflow: builder.mutation<any, UpdateWorkflowArgs>({
      query: ({ id, body }) => ({
        url: `/workflows/${id}`,
        method: "PUT",
        body,
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: "Workflow", id },
        { type: "Workflow", id: "LIST" },
      ],
    }),
    updateWorkflowRules: builder.mutation<any, any>({
      query: (payload) => ({
        url: `/workflow/rules`,
        method: "POST",
        body: payload,
      }),
      invalidatesTags: (_result, _error, arg) => [
        { type: "Workflow", id: arg.workflow_id },
      ],
    }),
    reorderWorkflow: builder.mutation<
      any,
      { id: string; sequence_order: number }
    >({
      query: (body) => ({
        url: `/workflows/actions/reorder`,
        method: "PUT",
        body,
      }),
      invalidatesTags: [{ type: "Workflow", id: "LIST" }],
    }),
    toggleWorkflowStatus: builder.mutation<any, { ids: string[] }>({
      query: (body) => ({
        url: `/workflows/toggle-status`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: (_result, _error, { ids }) => [
        ...ids.map((id) => ({ type: "Workflow" as const, id })),
        { type: "Workflow", id: "LIST" },
      ],
    }),
  }),
});

export const {
  useGetWorkflowsQuery,
  useGetWorkflowByIdQuery,
  useAddWorkflowMutation,
  useUpdateWorkflowMutation,
  useUpdateWorkflowRulesMutation,
  useReorderWorkflowMutation,
  useToggleWorkflowStatusMutation,
} = workflowApiSlice;
