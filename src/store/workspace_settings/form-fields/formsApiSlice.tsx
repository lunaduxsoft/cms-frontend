import { createApi } from "@reduxjs/toolkit/query/react";
import { PaginationInfo } from "@/data/interfaces/shared.interface";
import { baseQueryWith401Handler } from "@/store/baseQueryWith401";

export interface Form {
  id: string;
  name: string;
  description?: string;
  is_active?: boolean;
}

interface GetFormsResponse {
  data: Form[];
  pagination: PaginationInfo;
}

interface GetAllFormsResponse {
  data: Form[];
}

interface GetFormsArgs {
  page: number;
  limit: number;
  search?: string;
  filter?: string;
  formType?: string;
}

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
  success: boolean;
  message: string;
  data?: any;
}

interface FormMutationResponse {
  message: string;
  data?: {
    form_id?: string;
  };
}

type AddFormArg = Omit<Form, "id" | "isActive">;
type UpdateFormArg = Partial<Omit<Form, "id">> & Pick<Form, "id">;
interface ToggleStatusArg {
  ids: string[];
}

export const formsApiSlice = createApi({
  reducerPath: "formsApi",
  keepUnusedDataFor: 0,
  baseQuery: baseQueryWith401Handler,
  tagTypes: ["Form", "Dependency"],
  endpoints: (builder) => ({
    getForms: builder.query<GetFormsResponse, GetFormsArgs>({
      query: ({ page, limit, search, filter, formType }) => {
        const params = new URLSearchParams({
          page: String(page),
          limit: String(limit),
        });
        if (search) {
          params.append("q", search);
        }
        if (filter) params.append("productKey", filter);
        if (formType) params.append("formType", formType);

        return `/forms?${params.toString()}`;
      },
      providesTags: (result) => {
        return result
          ? [
              ...result.data.map(({ id }) => ({ type: "Form" as const, id })),
              { type: "Form", id: "LIST" },
            ]
          : [{ type: "Form", id: "LIST" }];
      },
    }),
    getAllForms: builder.query<GetAllFormsResponse, void>({
      query: () => "/forms",
      providesTags: (result) => {
        return result
          ? [
              ...result.data.map(({ id }) => ({ type: "Form" as const, id })),
              { type: "Form", id: "LIST_ALL" },
            ]
          : [{ type: "Form", id: "LIST_ALL" }];
      },
    }),
    addForm: builder.mutation<FormMutationResponse, AddFormArg>({
      query: (newForm) => ({
        url: "/forms",
        method: "POST",
        body: newForm,
      }),
      invalidatesTags: [{ type: "Form", id: "LIST" }],
    }),
    updateForm: builder.mutation<FormMutationResponse, UpdateFormArg>({
      query: ({ id, ...payload }) => ({
        url: `/forms/${id}`,
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: "Form", id: "LIST" },
        { type: "Form", id },
      ],
    }),
    deleteForm: builder.mutation<{ success: boolean }, string>({
      query: (id) => ({
        url: `/forms/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: (_result, _error, id) => [
        { type: "Form", id: "LIST" },
        { type: "Form", id },
      ],
    }),
    toggleFormStatus: builder.mutation<{ message: string }, ToggleStatusArg>({
      query: (body) => ({
        url: `/forms/toggle-status`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: [{ type: "Form", id: "LIST" }],
    }),

    getDependency: builder.query<GetDependencyResponse, GetDependencyArgs>({
      query: ({ id, page, limit, search }) => {
        let url = `/form-field-dependency/formId/${id}?page=${page}&limit=${limit}`;
        if (search) {
          url += `&q=${encodeURIComponent(search)}`;
        }
        return url;
      },
      providesTags: (result) => {
        return result
          ? [
              ...result.data.map(({ id }) => ({
                type: "Dependency" as const,
                id,
              })),
              { type: "Dependency", id: "LIST" },
            ]
          : [{ type: "Dependency", id: "LIST" }];
      },
    }),
    addDependency: builder.mutation<AddDependencyResponse, Partial<any>>({
      query: (data) => ({
        url: "/form-field-dependency",
        method: "POST",
        body: data,
      }),
      invalidatesTags: [{ type: "Dependency", id: "LIST" }],
    }),
    getFormFieldById: builder.query<any, string>({
      query: (id) => `/forms/formFields/${id}`,
    }),
  }),
});

export const {
  useGetFormsQuery,
  useLazyGetFormsQuery,
  useGetAllFormsQuery,
  useAddFormMutation,
  useUpdateFormMutation,
  useDeleteFormMutation,
  useToggleFormStatusMutation,
  useGetDependencyQuery,
  useAddDependencyMutation,
  useGetFormFieldByIdQuery,
} = formsApiSlice;
