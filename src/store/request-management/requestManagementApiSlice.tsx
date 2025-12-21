import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import BASE_URL from "@/utils/config";
import { getSubhost } from "@/utils/api-functions";
import { PaginationInfo } from "@/data/interfaces/shared.interface";

interface GetRequestResponse {
  data: any[];
  pagination: PaginationInfo;
}

interface GetRequestArgs {
  page: number;
  limit: number;
  search?: string;
  requestTabFilter?: string;
}

interface FormFieldValue {
  form_field_id: string;
  rawValue: any;
}

interface FormDataPayload {
  form_id: string;
  formFields: FormFieldValue[];
}

export interface CreateRequestPayload {
  form_type_id: string;
  formData: FormDataPayload;
}

interface GetRequestByIdArgs {
  id: string | number;
}

interface GetActiveApprovalLevelArgs {
  requestId: string | number;
}

interface GetApprovalWorkflowArgs {
  requestId: string | number;
}

export const requestManagementApi = createApi({
  reducerPath: "requestManagementApi",
  keepUnusedDataFor: 0,
  baseQuery: fetchBaseQuery({
    baseUrl: BASE_URL,
    credentials: "include",
    prepareHeaders: (headers) => {
      headers.set("subhost", getSubhost());
      return headers;
    },
  }),
  tagTypes: [
    "Request",
    "RequestWorkflow",
    "RequestDocument",
    "RequestFilter",
    "RequestAuditLogs",
    "RequestDocumentAuditLogs",
    "RequestWorkflowAuditLogs",
  ],
  endpoints: (builder) => ({
    getRequestList: builder.query<
      GetRequestResponse,
      GetRequestArgs & { requestTabFilter?: string }
    >({
      query: ({ page, limit, search, requestTabFilter }) => {
        let url = `/request?page=${page}&limit=${limit}`;
        if (search) url += `&q=${encodeURIComponent(search)}`;
        if (requestTabFilter)
          url += `&requestTabFilter=${encodeURIComponent(requestTabFilter)}`;
        return url;
      },
      providesTags: (result) =>
        result
          ? [
              ...result.data.map(({ id }) => ({
                type: "Request" as const,
                id,
              })),
              { type: "Request", id: "LIST" },
            ]
          : [{ type: "Request", id: "LIST" }],
    }),
    getRequestById: builder.query<any, GetRequestByIdArgs>({
      query: ({ id }) => `/request/${id}`,
      providesTags: (_result, _error, { id }) => [{ type: "Request", id }],
    }),
    getRequestCount: builder.query<any, void>({
      query: () => `/request/metadata/status-filters/counts`,
      providesTags: (_result, _error) => [{ type: "Request", id: "LIST" }],
    }),
    getActiveApprovalLevel: builder.query<any, GetActiveApprovalLevelArgs>({
      query: ({ requestId }) =>
        `/approval-workflow/active-approval-level/${requestId}`,
      providesTags: (_result, _error, { requestId }) => [
        { type: "RequestWorkflow", id: requestId },
      ],
    }),
    getApprovalWorkflow: builder.query<any, GetApprovalWorkflowArgs>({
      query: ({ requestId }) => `/view-approval-workflow/${requestId}`,
      providesTags: (_result, _error, { requestId }) => [
        { type: "RequestWorkflow", id: requestId },
      ],
    }),
    createRequest: builder.mutation<any, FormData>({
      query: (body) => ({
        url: "/request",
        method: "POST",
        body,
      }),
      invalidatesTags: [{ type: "Request", id: "LIST" }],
    }),
    submitRequest: builder.mutation<any, any>({
      query: (body) => ({
        url: "/submit-request",
        method: "POST",
        body,
      }),
      invalidatesTags: (_result, _error, { request_id }) => [
        { type: "Request", id: request_id },
        { type: "RequestWorkflow", id: request_id },
        { type: "RequestAuditLogs", id: request_id },
        { type: "RequestWorkflowAuditLogs", id: request_id },
      ],
    }),
    executeApprovalWorkflowStep: builder.mutation<any, any>({
      query: (body) => ({
        url: "/execute-approval-workflow-step",
        method: "POST",
        body,
      }),
      invalidatesTags: (_result, _error, { request_id }) => [
        { type: "Request", id: request_id },
        { type: "RequestWorkflow", id: request_id },
        { type: "RequestAuditLogs", id: request_id },
        { type: "RequestWorkflowAuditLogs", id: request_id },
      ],
    }),
    uploadRequestDocument: builder.mutation<any, FormData>({
      query: (body) => ({
        url: "/request-document/upload",
        method: "POST",
        body,
      }),
      invalidatesTags: (_r, _e, body) => [
        { type: "RequestDocument", id: "LIST" },
        {
          type: "RequestAuditLogs",
          id: body.get("request_id") as string | undefined,
        },
        {
          type: "RequestDocumentAuditLogs",
          id: body.get("request_id") as string | undefined,
        },
      ],
    }),
    getRequestDocuments: builder.query<
      any,
      { requestId: string | number; requestDocumentType: string }
    >({
      query: ({ requestId, requestDocumentType }) =>
        `/request-document?requestId=${requestId}&requestDocumentType=${requestDocumentType}`,
      providesTags: (result) =>
        result
          ? [
              ...result.data.map((doc: any) => ({
                type: "RequestDocument" as const,
                id: doc.id,
              })),
              { type: "RequestDocument", id: "LIST" },
            ]
          : [{ type: "RequestDocument", id: "LIST" }],
    }),
    deleteRequestDocument: builder.mutation<
      any,
      { requestDocumentId: string; requestId: string }
    >({
      query: ({ requestDocumentId }) => ({
        url: `/request-document/delete/${requestDocumentId}`,
        method: "DELETE",
      }),
      invalidatesTags: (_r, _e, { requestDocumentId, requestId }) => [
        { type: "RequestDocument", id: requestDocumentId },
        { type: "RequestDocument", id: "LIST" },
        { type: "RequestAuditLogs", id: requestId },
        { type: "RequestDocumentAuditLogs", id: requestId },
      ],
    }),
    getRequestAuditLogs: builder.query<
      any,
      { requestId: string; page: number; limit: number }
    >({
      query: ({ requestId, page, limit }) =>
        `/request-audit-trail/${requestId}?page=${page}&limit=${limit}`,
      providesTags: (_result, _error, { requestId }) => [
        { type: "RequestAuditLogs", id: requestId },
      ],
    }),
    getRequestDocumentAuditLogs: builder.query<
      any,
      { requestId: string; page: number; limit: number }
    >({
      query: ({ requestId, page, limit }) =>
        `/request-document-audit-trail/${requestId}?page=${page}&limit=${limit}`,
      providesTags: (_result, _error, { requestId }) => [
        { type: "RequestDocumentAuditLogs", id: requestId },
      ],
    }),
    getRequestWorkflowAuditLogs: builder.query<
      any,
      { requestId: string; page: number; limit: number }
    >({
      query: ({ requestId, page, limit }) =>
        `/request-step-logs/${requestId}?page=${page}&limit=${limit}`,
      providesTags: (_result, _error, { requestId }) => [
        { type: "RequestWorkflowAuditLogs", id: requestId },
      ],
    }),
    markAsComplete: builder.mutation<any, any>({
      query: (body) => ({
        url: "/request/update/status",
        method: "PUT",
        body,
      }),
      invalidatesTags: (_result, _error, { request_id }) => [
        { type: "Request", id: request_id },
        { type: "RequestWorkflow", id: request_id },
        { type: "RequestAuditLogs", id: request_id },
        { type: "RequestWorkflowAuditLogs", id: request_id },
      ],
    }),
  }),
});

export const {
  useGetRequestListQuery,
  useGetRequestByIdQuery,
  useCreateRequestMutation,
  useSubmitRequestMutation,
  useGetActiveApprovalLevelQuery,
  useExecuteApprovalWorkflowStepMutation,
  useGetApprovalWorkflowQuery,
  useUploadRequestDocumentMutation,
  useGetRequestDocumentsQuery,
  useDeleteRequestDocumentMutation,
  useGetRequestCountQuery,
  useGetRequestAuditLogsQuery,
  useGetRequestDocumentAuditLogsQuery,
  useGetRequestWorkflowAuditLogsQuery,
  useMarkAsCompleteMutation,
} = requestManagementApi;
