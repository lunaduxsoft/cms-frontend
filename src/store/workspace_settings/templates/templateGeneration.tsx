import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWith401Handler } from "@/store/baseQueryWith401";

interface PaginationResponse {
  data: any[];
  pagination: any;
  statusCode?: number;
  message?: string;
  timestamp?: string;
}

interface GenericResponse {
  statusCode: number;
  message: string;
  timestamp?: string;
  data?: any;
}

interface ListArgs {
  page: number;
  limit: number;
  search?: string;
}

export const templateGenerationApiSlice = createApi({
  reducerPath: "templateGenerationApi",
  baseQuery: baseQueryWith401Handler,
  keepUnusedDataFor: 0,
  tagTypes: ["Template", "TemplateCategory"],
  endpoints: (builder) => ({
    getTemplates: builder.query<PaginationResponse, ListArgs>({
      query: ({ page, limit, search }) => {
        let url = `/template?page=${page}&limit=${limit}`;
        if (search) url += `&q=${encodeURIComponent(search)}`;
        return url;
      },
      providesTags: (result) =>
        result
          ? [
              ...result.data.map((item: any) => ({
                type: "Template" as const,
                id: item.id,
              })),
              { type: "Template", id: "LIST" },
            ]
          : [{ type: "Template", id: "LIST" }],
    }),

    getTemplateById: builder.query<GenericResponse, string>({
      query: (id) => `/template/${id}`,
      providesTags: (_res, _err, id) => [{ type: "Template", id }],
    }),

    getAllTemplates: builder.query<any, void>({
      query: () => `/template/dropdown/list`,
      providesTags: (_result) => {
        return _result
          ? [{ type: "Template", id: "LIST" }]
          : [{ type: "Template", id: "LIST" }];
      },
    }),
    createTemplate: builder.mutation<GenericResponse, any>({
      query: (body) => ({
        url: `/template`,
        method: "POST",
        body,
      }),
      invalidatesTags: [{ type: "Template", id: "LIST" }],
    }),

    updateTemplate: builder.mutation<
      GenericResponse,
      { id: string; data: any }
    >({
      query: ({ id, data }) => ({
        url: `/template/${id}`,
        method: "PUT",
        body: data,
      }),
      invalidatesTags: (_res, _err, { id }) => [
        { type: "Template", id },
        { type: "Template", id: "LIST" },
      ],
    }),

    toggleTemplateStatus: builder.mutation<GenericResponse, { ids: string[] }>({
      query: (body) => ({
        url: `/template/toggle-status`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: [{ type: "Template", id: "LIST" }],
    }),

    deleteTemplate: builder.mutation<GenericResponse, string>({
      query: (id) => ({
        url: `/template/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: [{ type: "Template", id: "LIST" }],
    }),
  }),
});

export const {
  useGetTemplatesQuery,
  useLazyGetTemplatesQuery,
  useGetTemplateByIdQuery,
  useLazyGetTemplateByIdQuery,
  useLazyGetAllTemplatesQuery,
  useGetAllTemplatesQuery,
  useCreateTemplateMutation,
  useUpdateTemplateMutation,
  useToggleTemplateStatusMutation,
  useDeleteTemplateMutation,
} = templateGenerationApiSlice;
