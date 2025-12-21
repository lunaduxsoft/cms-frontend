import { createApi } from "@reduxjs/toolkit/query/react";
import { PaginationInfo } from "@/data/interfaces/shared.interface";
import { baseQueryWith401Handler } from "@/store/baseQueryWith401";

interface GetSubmissionValidationResponse {
  data: any[];
  pagination: PaginationInfo;
}

interface GetSubmissionValidationArgs {
  id: string;
  page: number;
  limit: number;
  search?: string;
}
interface AddSubmissionValidationResponse {
  statusCode: number;
  message: string;
  data?: any;
}

export const submissionValidationApiSlice = createApi({
  reducerPath: "submissionValidationApi",
  keepUnusedDataFor: 0,
  baseQuery: baseQueryWith401Handler,
  tagTypes: ["SubmissionValidation"],
  endpoints: (builder) => ({
    getSubmissionValidation: builder.query<
      GetSubmissionValidationResponse,
      GetSubmissionValidationArgs
    >({
      query: ({ id, page, limit, search }) => {
        let url = `/form-field-submission-restriction/formId/${id}?page=${page}&limit=${limit}`;
        if (search) {
          url += `&q=${encodeURIComponent(search)}`;
        }
        return url;
      },
      providesTags: (_result) => {
        return _result
          ? [
              ..._result.data.map(({ id }) => ({
                type: "SubmissionValidation" as const,
                id,
              })),
              { type: "SubmissionValidation", id: "LIST" },
            ]
          : [{ type: "SubmissionValidation", id: "LIST" }];
      },
    }),
    getSubmissionValidationById: builder.query<any, any>({
      query: ({ id }) => `/form-field-submission-restriction/${id}`,
      providesTags: (_result, _error, { id }) => [
        { type: "SubmissionValidation", id },
      ],
    }),
    addSubmissionValidation: builder.mutation<
      AddSubmissionValidationResponse,
      Partial<any>
    >({
      query: (data) => ({
        url: "/form-field-submission-restriction",
        method: "POST",
        body: data,
      }),
      invalidatesTags: [{ type: "SubmissionValidation", id: "LIST" }],
    }),
    updateSubmissionValidation: builder.mutation<
      any,
      { id: string; data: Partial<any> }
    >({
      query: ({ id, data }) => ({
        url: `/form-field-submission-restriction/${id}`,
        method: "PUT",
        body: data,
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: "SubmissionValidation", id: "LIST" },
        { type: "SubmissionValidation", id },
      ],
    }),
    deleteSubmissionValidation: builder.mutation<{ id: string }, string>({
      query: (id) => ({
        url: `/form-field-submission-restriction/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: [{ type: "SubmissionValidation", id: "LIST" }],
    }),
  }),
});

export const {
  useGetSubmissionValidationQuery,
  useAddSubmissionValidationMutation,
  useGetSubmissionValidationByIdQuery,
  useUpdateSubmissionValidationMutation,
  useDeleteSubmissionValidationMutation,
} = submissionValidationApiSlice;
