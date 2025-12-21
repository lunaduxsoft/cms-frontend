import { createApi } from "@reduxjs/toolkit/query/react";
import { PaginationInfo } from "@/data/interfaces/shared.interface";
import { baseQueryWith401Handler } from "@/store/baseQueryWith401";

interface GetApprovalWorkflowResponse {
  data: any[];
  pagination: PaginationInfo;
}

interface GetApprovalWorkflowArgs {
  page: number;
  limit: number;
  search?: string;
}
interface UpdateApprovalWorkflowArgs {
  id: string;
  body: Partial<any>;
}
interface GetApprovalWorkflowByIdArgs {
  id: string | number;
}
export const approvalWorkflowApiSlice = createApi({
  reducerPath: "approvalWorkflowApi",
  keepUnusedDataFor: 0,
  baseQuery: baseQueryWith401Handler,
  tagTypes: ["Workflow"],
  endpoints: (builder) => ({
    getApprovalWorkflows: builder.query<
      GetApprovalWorkflowResponse,
      GetApprovalWorkflowArgs
    >({
      query: ({ page, limit, search }) => {
        let url = `/approval-workflow?page=${page}&limit=${limit}`;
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
    getApprovalWorkflowById: builder.query<any, GetApprovalWorkflowByIdArgs>({
      query: ({ id }) => `/approval-workflow/${id}`,
      providesTags: (_result, _error, { id }) => [{ type: "Workflow", id }],
    }),
    addApprovalWorkflow: builder.mutation<any, Partial<any>>({
      query: (userData) => ({
        url: "/approval-workflow",
        method: "POST",
        body: userData,
      }),
      invalidatesTags: [{ type: "Workflow", id: "LIST" }],
    }),
    updateApprovalWorkflow: builder.mutation<any, UpdateApprovalWorkflowArgs>({
      query: ({ id, body }) => ({
        url: `/approval-workflow/${id}`,
        method: "PUT",
        body,
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: "Workflow", id },
        { type: "Workflow", id: "LIST" },
      ],
    }),
    reorderApprovalWorkflow: builder.mutation<
      any,
      { id: string; sequence_order: number }
    >({
      query: (body) => ({
        url: `/approval-workflow/actions/reorder`,
        method: "PUT",
        body,
      }),
      invalidatesTags: [{ type: "Workflow", id: "LIST" }],
    }),
    toggleApprovalWorkflowStatus: builder.mutation<any, { ids: string[] }>({
      query: (body) => ({
        url: `/approval-workflow/toggle-status`,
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
  useGetApprovalWorkflowsQuery,
  useGetApprovalWorkflowByIdQuery,
  useAddApprovalWorkflowMutation,
  useUpdateApprovalWorkflowMutation,
  useReorderApprovalWorkflowMutation,
  useToggleApprovalWorkflowStatusMutation,
} = approvalWorkflowApiSlice;
