import { createApi } from "@reduxjs/toolkit/query/react";
import { PaginationInfo } from "@/data/interfaces/shared.interface";
import { baseQueryWith401Handler } from "../baseQueryWith401";

interface GetCaseResponse {
  data: any[];
  pagination: PaginationInfo;
}

interface GetCaseArgs {
  page: number;
  limit: number;
  search?: string;
  type?: string;
}
interface GetCaseByIdArgs {
  id: string | number;
}
interface DeleteDocumentPayload {
  id: string;
  caseId: string;
}

interface GetTasksResponse {
  data: any[];
  pagination: PaginationInfo;
}

interface GetTasksArgs {
  page: number;
  limit: number;
  search?: string;
}

export const caseApiSlice = createApi({
  reducerPath: "caseApi",
  keepUnusedDataFor: 0,
  baseQuery: baseQueryWith401Handler,
  tagTypes: [
    "Case",
    "CaseDocuments",
    "CaseAuditLogs",
    "CaseRemarks",
    "UpdateCase",
    "CaseAssigment",
    "Tasks",
  ],
  endpoints: (builder) => ({
    getCase: builder.query<GetCaseResponse, GetCaseArgs>({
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
                type: "Case" as const,
                id,
              })),
              { type: "Case", id: "LIST" },
            ]
          : [{ type: "Case", id: "LIST" }];
      },
    }),
    getCaseById: builder.query<any, GetCaseByIdArgs>({
      query: ({ id }) => `/case/${id}`,
      providesTags: (_result, _error, { id }) => [{ type: "Case", id }],
    }),
    getCaseCount: builder.query<any, void>({
      query: () => `/case/metadata/status-filters/counts`,
      providesTags: (_result, _error) => [{ type: "Case", id: "LIST" }],
    }),
    getCaseDocuments: builder.query<any, { caseId: string }>({
      query: ({ caseId }) => `/case-document?caseId=${caseId}`,
      providesTags: (_result, _error, { caseId }) => [
        { type: "CaseDocuments", id: caseId },
      ],
    }),
    getCaseAuditLogs: builder.query<
      any,
      { caseId: string; page: number; limit: number }
    >({
      query: ({ caseId, page, limit }) =>
        `/case-audit-trail/${caseId}?page=${page}&limit=${limit}`,
      providesTags: (_result, _error, { caseId }) => [
        { type: "CaseAuditLogs", id: caseId },
      ],
    }),

    getWorkflowUserLevels: builder.query<any, { id: string }>({
      query: ({ id }) => `/get-workflow-user-level/${id}`,
      providesTags: (_result, _error, { id }) => [{ type: "Case", id: id }],
    }),
    addCase: builder.mutation<any, Partial<any>>({
      query: (body) => ({
        url: "/case",
        method: "POST",
        body,
      }),
      invalidatesTags: [{ type: "Case", id: "LIST" }],
    }),
    addCaseDocument: builder.mutation<any, FormData>({
      query: (formDataBody) => ({
        url: "/case-document/upload",
        method: "POST",
        body: formDataBody,
      }),
      invalidatesTags: (_result, _error, formDataBody) => {
        const caseId = formDataBody.get("case_id") as string;
        if (caseId) {
          return [{ type: "CaseDocuments", id: caseId }];
        }
        return [];
      },
    }),
    deleteCaseDocument: builder.mutation<any, DeleteDocumentPayload>({
      query: ({ id }) => ({
        url: `/case-document/delete?caseDocumentId=${id}`,
        method: "DELETE",
      }),
      invalidatesTags: (_result, _error, { caseId }) => {
        return [{ type: "CaseDocuments", id: caseId }];
      },
    }),

    // Fetch Case Remarks

    getCaseRemarks: builder.query<any, { caseId: string }>({
      query: ({ caseId }) => {
        return `/case-remark/${caseId}`;
      },
      transformResponse: (response: any) => {
        return response;
      },
      providesTags: (_result, _error, { caseId }) => [
        { type: "CaseRemarks", id: caseId },
      ],
    }),

    addCaseRemark: builder.mutation<any, { caseId: string; remark: string }>({
      query: ({ caseId, remark }) => ({
        url: `/case-remark`,
        method: "POST",
        body: { case_id: caseId, remark },
      }),
      invalidatesTags: (_r, _e, { caseId }) => [
        { type: "CaseRemarks", id: caseId },
      ],
    }),

    // Execute Worklow Step

    executeWorkflowStep: builder.mutation<
      any,
      { caseId: string; payload: Record<string, any> }
    >({
      query: ({ payload }) => ({
        url: `/execute-workflow-step`,
        method: "POST",
        body: payload,
      }),
    }),

    directUserAssignment: builder.mutation<
      any,
      { payload: Record<string, any> }
    >({
      query: ({ payload }) => ({
        url: `/direct-user-assignment`,
        method: "POST",
        body: payload,
      }),
    }),
    getCaseAssigment: builder.query<any, { caseId: string }>({
      query: ({ caseId }) => {
        return `/case/case-assignment/${caseId}`;
      },
      transformResponse: (response: any) => {
        return response;
      },
      providesTags: (_result, _error, { caseId }) => [
        { type: "CaseAssigment", id: caseId },
      ],
    }),

    // Tasks Start Here

    // Get All Taks

    getCaseTasks: builder.query<GetTasksResponse, GetTasksArgs>({
      query: ({ page, limit, search }) => {
        let url = `/tasks?page=${page}&limit=${limit}`;
        if (search) {
          url += `&q=${encodeURIComponent(search)}`;
        }
        return url;
      },
      providesTags: (_result) => {
        return _result
          ? [
              ..._result.data.map(({ id }) => ({ type: "Tasks" as const, id })),
              { type: "Tasks", id: "LIST" },
            ]
          : [{ type: "Tasks", id: "LIST" }];
      },
    }),

    addCaseTask: builder.mutation<
      any,
      {
        task_id: string;
        case_id: string;
        form_id: string;
        formFields: string;
      }
    >({
      query: ({ task_id, case_id, form_id, formFields }) => ({
        url: `/tasks`,
        method: "POST",
        body: { task_id, case_id, form_id, formFields },
      }),
      invalidatesTags: (_result, _error, { case_id }) => [
        { type: "Tasks", id: case_id },
      ],
    }),

    assignTask: builder.mutation<
      any,
      { case_id: string; task_list_id: string; assigned_user_id: string }
    >({
      query: ({ case_id, task_list_id, assigned_user_id }) => ({
        url: `/tasks/assign`,
        method: "POST",
        body: { case_id, task_list_id, assigned_user_id },
      }),
      invalidatesTags: [{ type: "Tasks", id: "LIST" }],
    }),

    getTaskById: builder.query<any, { id: string; caseId: string }>({
      query: ({ id, caseId }) => `/tasks/${id}?caseId=${caseId}`,
      providesTags: (_result, _error, { id }) => [{ type: "Tasks", id }],
    }),

    // Tasks Ends Here

    uploadCaseBulk: builder.mutation<any, FormData>({
      query: (formData) => ({
        url: `/case-bulk-upload`,
        method: "POST",
        body: formData,
      }),
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          await queryFulfilled;
          dispatch(
            caseApiSlice.util.invalidateTags([{ type: "Case", id: "LIST" }])
          );
        } catch {}
      },
    }),
  }),
});

export const {
  useGetCaseQuery,
  useGetCaseByIdQuery,
  useGetCaseDocumentsQuery,
  useGetCaseCountQuery,
  useGetWorkflowUserLevelsQuery,
  useGetCaseAuditLogsQuery,
  useGetCaseRemarksQuery,
  useLazyGetCaseRemarksQuery,
  useAddCaseMutation,
  useAddCaseDocumentMutation,
  useDeleteCaseDocumentMutation,
  useExecuteWorkflowStepMutation,
  useAddCaseRemarkMutation,
  useGetCaseAssigmentQuery,
  useGetCaseTasksQuery,
  useAddCaseTaskMutation,
  useAssignTaskMutation,
  useGetTaskByIdQuery,
  useLazyGetTaskByIdQuery,
  useUploadCaseBulkMutation,
  useDirectUserAssignmentMutation,
} = caseApiSlice;
