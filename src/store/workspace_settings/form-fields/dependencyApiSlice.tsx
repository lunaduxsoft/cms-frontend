import { createApi } from "@reduxjs/toolkit/query/react";
import { PaginationInfo } from "@/data/interfaces/shared.interface";
import { baseQueryWith401Handler } from "@/store/baseQueryWith401";

interface GetDependencyResponse {
  data: any[];
  pagination: PaginationInfo;
}

interface GetDependencyArgs {
  id: string;
  page: number;
  limit: number;
  search?: string;
}
interface AddDependencyResponse {
  statusCode: number;
  message: string;
  data?: any;
}

export const dependencyApiSlice = createApi({
  reducerPath: "dependencyApi",
  keepUnusedDataFor: 0,
  baseQuery: baseQueryWith401Handler,
  tagTypes: ["Dependency"],
  endpoints: (builder) => ({
    getDependency: builder.query<GetDependencyResponse, GetDependencyArgs>({
      query: ({ id, page, limit, search }) => {
        let url = `/form-field-dependency/formId/${id}?page=${page}&limit=${limit}`;
        if (search) {
          url += `&q=${encodeURIComponent(search)}`;
        }
        return url;
      },
      providesTags: (_result) => {
        return _result
          ? [
              ..._result.data.map(({ id }) => ({
                type: "Dependency" as const,
                id,
              })),
              { type: "Dependency", id: "LIST" },
            ]
          : [{ type: "Dependency", id: "LIST" }];
      },
    }),
    getDependencyById: builder.query<any, any>({
      query: ({ id }) => `/form-field-dependency/${id}`,
      providesTags: (_result, _error, { id }) => [{ type: "Dependency", id }],
    }),
    addDependency: builder.mutation<AddDependencyResponse, Partial<any>>({
      query: (data) => ({
        url: "/form-field-dependency",
        method: "POST",
        body: data,
      }),
      invalidatesTags: [{ type: "Dependency", id: "LIST" }],
    }),
    updateDependency: builder.mutation<any, { id: string; data: Partial<any> }>(
      {
        query: ({ id, data }) => ({
          url: `/form-field-dependency/${id}`,
          method: "PUT",
          body: data,
        }),
        invalidatesTags: (_result, _error, { id }) => [
          { type: "Dependency", id: "LIST" },
          { type: "Dependency", id },
        ],
      }
    ),
    deleteDependency: builder.mutation<{ id: string }, string>({
      query: (id) => ({
        url: `/form-field-dependency/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: [{ type: "Dependency", id: "LIST" }],
    }),
  }),
});

export const {
  useGetDependencyQuery,
  useAddDependencyMutation,
  useGetDependencyByIdQuery,
  useUpdateDependencyMutation,
  useDeleteDependencyMutation,
} = dependencyApiSlice;
