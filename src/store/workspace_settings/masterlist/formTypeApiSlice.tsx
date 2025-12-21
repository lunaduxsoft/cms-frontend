import { createApi } from "@reduxjs/toolkit/query/react";
import { PaginationInfo } from "@/data/interfaces/shared.interface";
import { ProductKey } from "@/data/enums/shared.enums";
import { baseQueryWith401Handler } from "@/store/baseQueryWith401";

export interface FormType {
  id: string;
  name: string;
  is_active: boolean;
}
export interface FormTypeList {
  id: string;
  name: string;
}

interface GetFormTypesResponse {
  data: FormType[];
  pagination: PaginationInfo;
}

interface GetAllFormTypesResponse {
  data: FormType[];
}

interface GetFormTypesArgs {
  page: number;
  limit: number;
  search?: string | null;
  filter?: string | null;
}

type AddFormTypeArg = Omit<FormType, "id" | "is_active">;

type UpdateFormTypeArg = Partial<Omit<FormType, "id">> & Pick<FormType, "id">;

interface ToggleStatusArg {
  ids: string[];
}

export const formTypeApiSlice = createApi({
  reducerPath: "formTypeApi",
  keepUnusedDataFor: 0,
  baseQuery: baseQueryWith401Handler,
  tagTypes: ["FormType"],
  endpoints: (builder) => ({
    getFormTypes: builder.query<GetFormTypesResponse, GetFormTypesArgs>({
      query: ({ page, limit, search, filter }) => {
        const params = new URLSearchParams({
          page: String(page),
          limit: String(limit),
        });
        if (search) {
          params.append("q", search);
        }
        if (filter) params.append("productKey", filter);
        return `/form-type?${params.toString()}`;
      },
      providesTags: (result) => {
        return result
          ? [
              ...result.data.map(({ id }) => ({
                type: "FormType" as const,
                id,
              })),
              { type: "FormType", id: "LIST" },
            ]
          : [{ type: "FormType", id: "LIST" }];
      },
    }),

    getAllFormTypes: builder.query<GetAllFormTypesResponse, void>({
      query: () => "/form-type/dropdown/list",
      providesTags: (result) => {
        return result
          ? [
              ...result.data.map(({ id }) => ({
                type: "FormType" as const,
                id,
              })),
              { type: "FormType", id: "LIST_ALL" },
            ]
          : [{ type: "FormType", id: "LIST_ALL" }];
      },
    }),

    getAllFormTypesByProduct: builder.query<
      GetAllFormTypesResponse,
      ProductKey | void
    >({
      query: (productKey) => {
        const params = new URLSearchParams();
        if (productKey) {
          params.append("productKey", productKey);
        }
        return `/form-type/dropdown/list?${params.toString()}`;
      },
      providesTags: (result) =>
        result
          ? [
              ...result.data.map(({ id }) => ({
                type: "FormType" as const,
                id,
              })),
              { type: "FormType", id: "LIST_ALL" },
            ]
          : [{ type: "FormType", id: "LIST_ALL" }],
    }),

    getFormTypeById: builder.query<FormType, string>({
      query: (id) => `/form-type/${id}`,
      transformResponse: (response: { data: FormType }) => {
        return response.data;
      },
      providesTags: (_result, _error, id) => [{ type: "FormType", id }],
    }),

    addFormType: builder.mutation<FormType, AddFormTypeArg>({
      query: (newFormType) => ({
        url: "/form-type",
        method: "POST",
        body: newFormType,
      }),
      invalidatesTags: [{ type: "FormType", id: "LIST" }],
    }),

    updateFormType: builder.mutation<FormType, UpdateFormTypeArg>({
      query: ({ id, ...payload }) => ({
        url: `/form-type/${id}`,
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: "FormType", id: "LIST" },
        { type: "FormType", id },
      ],
    }),

    toggleFormTypeStatus: builder.mutation<
      { message: string },
      ToggleStatusArg
    >({
      query: ({ ids }) => ({
        url: `/form-type/toggle-status`,
        method: "PATCH",
        body: { ids },
      }),
      invalidatesTags: [{ type: "FormType", id: "LIST" }],
    }),

    deleteFormType: builder.mutation<{ success: boolean }, string>({
      query: (id) => ({
        url: `/form-type/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: (_result, _error, id) => [
        { type: "FormType", id: "LIST" },
        { type: "FormType", id },
      ],
    }),
  }),
});

export const {
  useGetFormTypesQuery,
  useLazyGetFormTypesQuery,
  useGetAllFormTypesQuery,
  useLazyGetAllFormTypesQuery,
  useGetFormTypeByIdQuery,
  useLazyGetFormTypeByIdQuery,
  useAddFormTypeMutation,
  useUpdateFormTypeMutation,
  useToggleFormTypeStatusMutation,
  useDeleteFormTypeMutation,
  useGetAllFormTypesByProductQuery,
  useLazyGetAllFormTypesByProductQuery,
} = formTypeApiSlice;
