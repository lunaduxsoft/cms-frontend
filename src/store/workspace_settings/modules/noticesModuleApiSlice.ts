import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWith401Handler } from "@/store/baseQueryWith401";

export interface GetNoticeConfigResponse {
  statusCode: number;
  message: string;
  timestamp: string;
  data: {
    id: boolean;
    is_enabled: boolean;
    is_inside_case: boolean;
    form_type_id: string;
    form_id: string;
    created_at: string;
    updated_at: string;
    updated: {
      first_name: string;
      middle_name: string;
      last_name: string;
    };
  };
}

export interface NoticeConfigPayload {
  is_enabled: boolean;
  is_inside_case: boolean;
  form_type_id?: string;
  form_id?: string;
}

interface GetNoticeParams {
  formId: string;
  page: number;
  limit: number;
  caseId?: string;
}

export const noticeModuleApiSlice = createApi({
  reducerPath: "noticeModuleApi",
  keepUnusedDataFor: 0,
  baseQuery: baseQueryWith401Handler,
  tagTypes: ["Notice Config", "Notices"],
  endpoints: (builder) => ({
    getNoticeConfig: builder.query<GetNoticeConfigResponse, void>({
      query: () => `/notice-configuration`,
      providesTags: (result) => {
        return result
          ? [
              { type: "Notice Config" as const, id: "singleton" },
              { type: "Notice Config", id: "LIST" },
            ]
          : [{ type: "Notice Config", id: "LIST" }];
      },
    }),

    addNoticeConfig: builder.mutation<{ message: string }, NoticeConfigPayload>(
      {
        query: (data) => ({
          url: "/notice-configuration",
          method: "POST",
          body: data,
        }),
        invalidatesTags: [{ type: "Notice Config", id: "LIST" }],
      }
    ),

    updateNoticeConfig: builder.mutation<
      { message: string },
      NoticeConfigPayload
    >({
      query: (data) => ({
        url: `/notice-configuration`,
        method: "PUT",
        body: data,
      }),
      invalidatesTags: () => [{ type: "Notice Config", id: "LIST" }],
    }),
    addNoticeModule: builder.mutation<any, FormData>({
      query: (formData) => ({
        url: "/notice",
        method: "POST",
        body: formData,
      }),
      invalidatesTags: (_result, _error, args) => [
        { type: "Notices", id: args.get?.("case_id")?.toString() },
        "Notices",
      ],
    }),
    updateNoticeModule: builder.mutation<
      any,
      { id: string; formData: FormData }
    >({
      query: ({ id, formData }) => ({
        url: `/notice/${id}`,
        method: "PUT",
        body: formData,
      }),
      invalidatesTags: [{ type: "Notices" }],
    }),

    getNotice: builder.query<any, GetNoticeParams>({
      query: ({ formId, page, limit, caseId }) => {
        const params: Record<string, any> = { formId, page, limit };
        if (caseId) {
          params.caseId = caseId;
        }
        return {
          url: `/notice`,
          params,
        };
      },
      providesTags: (result) => {
        return result ? [{ type: "Notices" }] : [{ type: "Notices" }];
      },
    }),
  }),
});

export const {
  useGetNoticeConfigQuery,
  useAddNoticeConfigMutation,
  useUpdateNoticeConfigMutation,
  useGetNoticeQuery,
  useAddNoticeModuleMutation,
  useUpdateNoticeModuleMutation,
} = noticeModuleApiSlice;
