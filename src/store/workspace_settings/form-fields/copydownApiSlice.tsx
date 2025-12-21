import { createApi } from "@reduxjs/toolkit/query/react";
import { PaginationInfo } from "@/data/interfaces/shared.interface";
import { baseQueryWith401Handler } from "@/store/baseQueryWith401";

interface GetCopydownResponse {
  data: any[];
  pagination: PaginationInfo;
}

interface GetCopydownArgs {
  id: string;
  page: number;
  limit: number;
  search?: string;
}
interface AddCopydownResponse {
  statusCode: number;
  message: string;
  data?: any;
}

export const copydownApiSlice = createApi({
  reducerPath: "copydownApi",
  keepUnusedDataFor: 0,
  baseQuery: baseQueryWith401Handler,
  tagTypes: ["Copydown"],
  endpoints: (builder) => ({
    getCopydown: builder.query<GetCopydownResponse, GetCopydownArgs>({
      query: ({ id, page, limit, search }) => {
        let url = `/form-field-copy-down/formId/${id}?page=${page}&limit=${limit}`;
        if (search) {
          url += `&q=${encodeURIComponent(search)}`;
        }
        return url;
      },
      providesTags: (_result) => {
        return _result
          ? [
              ..._result.data.map(({ id }) => ({
                type: "Copydown" as const,
                id,
              })),
              { type: "Copydown", id: "LIST" },
            ]
          : [{ type: "Copydown", id: "LIST" }];
      },
    }),
    getCopydownById: builder.query<any, any>({
      query: ({ id }) => `/form-field-copy-down/${id}`,
      providesTags: (_result, _error, { id }) => [{ type: "Copydown", id }],
    }),
    addCopydown: builder.mutation<AddCopydownResponse, Partial<any>>({
      query: (data) => ({
        url: "/form-field-copy-down",
        method: "POST",
        body: data,
      }),
      invalidatesTags: [{ type: "Copydown", id: "LIST" }],
    }),
    updateCopydown: builder.mutation<any, { id: string; data: Partial<any> }>({
      query: ({ id, data }) => ({
        url: `/form-field-copy-down/${id}`,
        method: "PUT",
        body: data,
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: "Copydown", id: "LIST" },
        { type: "Copydown", id },
      ],
    }),
    deleteCopydown: builder.mutation<{ id: string }, string>({
      query: (id) => ({
        url: `/form-field-copy-down/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: [{ type: "Copydown", id: "LIST" }],
    }),
  }),
});

export const {
  useGetCopydownQuery,
  useAddCopydownMutation,
  useGetCopydownByIdQuery,
  useUpdateCopydownMutation,
  useDeleteCopydownMutation,
} = copydownApiSlice;
