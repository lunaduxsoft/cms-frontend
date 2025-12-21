import { createApi } from "@reduxjs/toolkit/query/react";
import { PaginationInfo } from "@/data/interfaces/shared.interface";
import { baseQueryWith401Handler } from "@/store/baseQueryWith401";

export interface EmailTemplate {
  id: string;
  template_type: string;
  subject: string;
  body?: string;
  placeholders?: string[];
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
  created?: {
    id: string;
    first_name: string;
    middle_name?: string;
    last_name: string;
  };
  updated?: {
    id: string;
    first_name: string;
    middle_name?: string;
    last_name: string;
  };
}

export interface TemplateType {
  key: string;
  label: string;
  description: string;
  category: string;
}

export interface Placeholder {
  key: string;
  label: string;
  description: string;
  example: string;
}

export interface PlaceholderResponse {
  common_placeholders: Placeholder[];
  template_specific_placeholders: Placeholder[];
}

export interface EmailLog {
  id: string;
  template_type: string;
  recipient_email: string;
  recipient_name: string;
  subject: string;
  body: string;
  status: "SENT" | "FAILED" | "PENDING";
  created_at: string;
  error_message?: string;
}

interface GetEmailTemplatesResponse {
  statusCode: number;
  message: string;
  data: EmailTemplate[];
  pagination: PaginationInfo;
  timestamp: string;
}

interface GetEmailTemplateResponse {
  statusCode: number;
  message: string;
  data: EmailTemplate;
  timestamp: string;
}

interface GetTemplateTypesResponse {
  statusCode: number;
  message: string;
  data: TemplateType[];
  timestamp: string;
}

interface GetPlaceholdersResponse {
  statusCode: number;
  message: string;
  data: PlaceholderResponse;
  timestamp: string;
}

interface GetEmailLogsResponse {
  data: EmailLog[];
  pagination: PaginationInfo;
}

interface GetEmailTemplatesArgs {
  page: number;
  limit: number;
  search?: string;
}

interface GetEmailLogsArgs {
  page: number;
  limit: number;
  search?: string;
}

interface AddEmailTemplateRequest {
  template_type: string;
  subject: string;
  body: string;
  placeholders: string[];
  is_active?: boolean;
}

interface UpdateEmailTemplateRequest {
  id: string;
  template_type?: string;
  subject?: string;
  body?: string;
  placeholders?: string[];
  is_active?: boolean;
}

interface ToggleStatusRequest {
  ids: string[];
}

interface ApiResponse {
  statusCode: number;
  message: string;
  timestamp: string;
}

export const emailTemplatesApiSlice = createApi({
  reducerPath: "emailTemplatesApi",
  keepUnusedDataFor: 0,
  baseQuery: baseQueryWith401Handler,
  tagTypes: ["EmailTemplate", "EmailLog", "TemplateType", "Placeholder"],
  endpoints: (builder) => ({
    getEmailTemplates: builder.query<
      GetEmailTemplatesResponse,
      GetEmailTemplatesArgs
    >({
      query: ({ page, limit, search }) => {
        let url = `/email-template?page=${page}&limit=${limit}`;
        if (search) {
          url += `&q=${encodeURIComponent(search)}`;
        }
        return url;
      },
      providesTags: (result) => {
        return result
          ? [
              ...result.data.map(({ id }) => ({
                type: "EmailTemplate" as const,
                id,
              })),
              { type: "EmailTemplate", id: "LIST" },
            ]
          : [{ type: "EmailTemplate", id: "LIST" }];
      },
    }),

    getEmailTemplate: builder.query<GetEmailTemplateResponse, string>({
      query: (id) => `/email-template/${id}`,
      providesTags: (_result, _error, id) => [{ type: "EmailTemplate", id }],
    }),

    getTemplateTypes: builder.query<GetTemplateTypesResponse, void>({
      query: () => "/email-template/template-types",
      providesTags: [{ type: "TemplateType", id: "LIST" }],
    }),

    getPlaceholders: builder.query<GetPlaceholdersResponse, string>({
      query: (templateType) => `/email-template/placeholders/${templateType}`,
      providesTags: (_result, _error, templateType) => [
        { type: "Placeholder", id: templateType },
      ],
    }),

    addEmailTemplate: builder.mutation<ApiResponse, AddEmailTemplateRequest>({
      query: (templateData) => ({
        url: "/email-template",
        method: "POST",
        body: templateData,
      }),
      invalidatesTags: [{ type: "EmailTemplate", id: "LIST" }],
    }),

    updateEmailTemplate: builder.mutation<
      ApiResponse,
      UpdateEmailTemplateRequest
    >({
      query: ({ id, ...payload }) => ({
        url: `/email-template/${id}`,
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: "EmailTemplate", id },
        { type: "EmailTemplate", id: "LIST" },
      ],
    }),

    toggleEmailTemplateStatus: builder.mutation<
      ApiResponse,
      ToggleStatusRequest
    >({
      query: (body) => ({
        url: "/email-template/toggle-status",
        method: "PATCH",
        body: body,
      }),
      invalidatesTags: [{ type: "EmailTemplate", id: "LIST" }],
    }),

    getEmailLogs: builder.query<GetEmailLogsResponse, GetEmailLogsArgs>({
      query: ({ page, limit, search }) => {
        let url = `/email-logs?page=${page}&limit=${limit}`;
        if (search) {
          url += `&q=${encodeURIComponent(search)}`;
        }
        return url;
      },
      providesTags: (result) => {
        return result
          ? [
              ...result.data.map(({ id }) => ({
                type: "EmailLog" as const,
                id,
              })),
              { type: "EmailLog", id: "LIST" },
            ]
          : [{ type: "EmailLog", id: "LIST" }];
      },
    }),

    getEmailLog: builder.query<{ data: EmailLog }, string>({
      query: (id) => `/email-logs/${id}`,
      providesTags: (_result, _error, id) => [{ type: "EmailLog", id }],
    }),
  }),
});

export const {
  useGetEmailTemplatesQuery,
  useGetEmailTemplateQuery,
  useLazyGetEmailTemplateQuery,
  useGetTemplateTypesQuery,
  useGetPlaceholdersQuery,
  useAddEmailTemplateMutation,
  useUpdateEmailTemplateMutation,
  useToggleEmailTemplateStatusMutation,
  useGetEmailLogsQuery,
  useGetEmailLogQuery,
} = emailTemplatesApiSlice;
