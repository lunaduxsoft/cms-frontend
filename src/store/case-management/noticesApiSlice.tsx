import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import BASE_URL from "@/utils/config";
import { getSubhost } from "@/utils/api-functions";
import { PaginationInfo } from "@/data/interfaces/shared.interface";

interface GetNoticeResponse {
  data: any[];
  pagination: PaginationInfo;
}

interface GetNoticeArgs {
  id: string;
  page: number;
  limit: number;
  search?: string;
  type?: string;
  trigger?: number;
}
interface GetNoticeByIdArgs {
  id: string | number;
}
interface DeleteDocumentPayload {
  id: string;
  caseNoticeId: string;
}
export const noticeApiSlice = createApi({
  reducerPath: "noticeApi",
  keepUnusedDataFor: 0,
  baseQuery: fetchBaseQuery({
    baseUrl: BASE_URL,
    credentials: "include",
    prepareHeaders: (headers) => {
      headers.set("subhost", getSubhost());
      return headers;
    },
  }),
  tagTypes: ["Notice"],
  endpoints: (builder) => ({
    getNotice: builder.query<GetNoticeResponse, GetNoticeArgs>({
      query: ({ id, page, limit, search, type, trigger: _trigger }) => {
        let url = `/case-notice/case/${id}?page=${page}&limit=${limit}`;
        if (search) {
          url += `&q=${encodeURIComponent(search)}`;
        }
        if (type) {
          url += `&statusFilter=${encodeURIComponent(type)}`;
        }
        return url;
      },
      providesTags: (result) => {
        return result
          ? [
              ...result.data.map(({ id }) => ({
                type: "Notice" as const,
                id,
              })),
              { type: "Notice", id: "LIST" },
            ]
          : [{ type: "Notice", id: "LIST" }];
      },
    }),
    getNoticeById: builder.query<any, GetNoticeByIdArgs>({
      query: ({ id }) => `/case-notice/${id}`,
      providesTags: (_result, _error, { id }) => [{ type: "Notice", id }],
    }),
    createNotice: builder.mutation<any, FormData>({
      query: (formData) => ({
        url: `/case-notice`,
        method: "POST",
        body: formData,
      }),
      invalidatesTags: [{ type: "Notice", id: "LIST" }],
    }),
    updateNotice: builder.mutation<any, { id: string; formData: FormData }>({
      query: ({ id, formData }) => ({
        url: `/case-notice/${id}`,
        method: "PUT",
        body: formData,
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: "Notice", id },
        { type: "Notice", id: "LIST" },
      ],
    }),
    deleteCaseNoticeDocument: builder.mutation<any, DeleteDocumentPayload>({
      query: ({ id }) => ({
        url: `/case-notice/document/delete?caseNoticeDocumentId=${id}`,
        method: "DELETE",
      }),
      invalidatesTags: (_result, _error, { caseNoticeId }) => {
        return [
          { type: "Notice", id: caseNoticeId },
          { type: "Notice", id: "LIST" },
        ];
      },
    }),
  }),
});

export const {
  useGetNoticeQuery,
  useGetNoticeByIdQuery,
  useCreateNoticeMutation,
  useUpdateNoticeMutation,
  useDeleteCaseNoticeDocumentMutation,
} = noticeApiSlice;
