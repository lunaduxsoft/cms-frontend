import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWith401Handler } from "@/store/baseQueryWith401";

export interface GetInvestigationConfigResponse {
  statusCode: number;
  message: string;
  timestamp: string;
  data: {
    id: string;
    is_enabled: boolean;
    form_type_id: string;
    investigation_configuration_form_mapping: { form_id: string }[];
    group_id: string | null;
    is_group_mapped: boolean;
    created: any;
    created_at: string;
    updated: any;
    updated_at: string;
  };
}

interface InvestigationForm {
  id: string;
  name: string;
  description: string | null;
  pages: any[];
}

interface InvestigationSubmission {
  id: string;
  form_field_submission: {
    form_field_id: string;
    rawValue: any;
    form_field_submission_attachments: any[];
  }[];
  form: InvestigationForm;
}

export interface GetInvestigationSubmissionResponse {
  statusCode: number;
  message: string;
  timestamp: string;
  data: InvestigationSubmission;
}
export interface GetInvestigationFallbackDocumentsResponse {
  statusCode: number;
  message: string;
  timestamp: string;
  data: InvestigationSubmission;
}
interface GetInvestigationParams {
  caseId: string;
}
interface GetInvestigationFallbackDocumentParams {
  investigationMappingId: string;
}

export const investigationApiSlice = createApi({
  reducerPath: "investigationApi",
  keepUnusedDataFor: 0,
  baseQuery: baseQueryWith401Handler,
  tagTypes: ["Investigation Config", "Investigation"],
  endpoints: (builder) => ({
    getInvestigationConfig: builder.query<GetInvestigationConfigResponse, void>(
      {
        query: () => `/investigation/configuration`,
        providesTags: (result) => {
          return result
            ? [
                { type: "Investigation Config" as const, id: "singleton" },
                { type: "Investigation Config", id: "LIST" },
              ]
            : [{ type: "Investigation Config", id: "LIST" }];
        },
      }
    ),
    addInvestigationConfig: builder.mutation<
      { message: string },
      Omit<any, "id" | "isActive">
    >({
      query: (data) => ({
        url: "/investigation/configuration",
        method: "POST",
        body: data,
      }),
      invalidatesTags: [{ type: "Investigation Config", id: "LIST" }],
    }),
    updateInvestigationConfig: builder.mutation<
      any,
      {
        id: string;
        form_type_id: string;
        form_ids: string[];
        is_enabled: boolean;
        group_id?: string;
      }
    >({
      query: ({ id, ...body }) => ({
        url: `/investigation/configuration/${id}`,
        method: "PUT",
        body,
      }),
      invalidatesTags: () => [{ type: "Investigation Config", id: "LIST" }],
    }),
    addInvestigation: builder.mutation<{ message: string }, any>({
      query: (data) => ({
        url: "/investigation/submit",
        method: "POST",
        body: data,
      }),
      invalidatesTags: (_result, _error, args) => [
        { type: "Investigation", id: args.case_id },
      ],
    }),
    getInvestigation: builder.query<
      GetInvestigationSubmissionResponse,
      GetInvestigationParams
    >({
      query: ({ caseId }) => ({
        url: `/investigation/submission`,
        params: { caseId },
      }),
      providesTags: (result, _error, { caseId }) => {
        return result ? [{ type: "Investigation", id: caseId }] : [];
      },
    }),
    updateInvestigation: builder.mutation<
      { message: string },
      { id: string; payload: any; caseId: string }
    >({
      query: ({ id, payload }) => ({
        url: `/investigation/update-form/${id}`,
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: (_result, _error, args) => [
        { type: "Investigation", id: args.caseId },
      ],
    }),
    uploadFallbackInvestigationDocument: builder.mutation<any, FormData>({
      query: (formData) => ({
        url: `/investigation/upload`,
        method: "POST",
        body: formData,
      }),
    }),
    getInvestigationFallbackDocuments: builder.query<
      GetInvestigationFallbackDocumentsResponse,
      GetInvestigationFallbackDocumentParams
    >({
      query: ({ investigationMappingId }) => ({
        url: `/investigation/document/${investigationMappingId}`,
      }),
      providesTags: (result, _error, {}) => {
        return result ? [{ type: "Investigation", id: "LIST" }] : [];
      },
    }),
  }),
});

export const {
  useGetInvestigationConfigQuery,
  useAddInvestigationConfigMutation,
  useUpdateInvestigationConfigMutation,
  useLazyGetInvestigationConfigQuery,
  useAddInvestigationMutation,
  useUpdateInvestigationMutation,
  useGetInvestigationQuery,
  useUploadFallbackInvestigationDocumentMutation,
  useGetInvestigationFallbackDocumentsQuery,
} = investigationApiSlice;
