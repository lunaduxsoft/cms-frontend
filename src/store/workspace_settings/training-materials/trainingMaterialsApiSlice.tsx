import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { PaginationInfo } from "@/data/interfaces/shared.interface";
import BASE_URL from "@/utils/config";
import { getSubhost } from "@/utils/api-functions";

interface TrainingMaterial {
  id: string;
  name: string;
  description: string;
  is_active: boolean;
}

interface GetTrainingMaterialsResponse {
  data: TrainingMaterial[];
  pagination: PaginationInfo;
}

interface GetAllTrainingMaterialsResponse {
  data: TrainingMaterial[];
}

interface GetTrainingMaterialsArgs {
  page: number;
  limit: number;
  search?: string;
}

interface ToggleStatusArg {
  ids: string[];
}

export const trainingMaterialsApiSlice = createApi({
  reducerPath: "trainingMaterialsApi",
  keepUnusedDataFor: 0,
  baseQuery: fetchBaseQuery({
    baseUrl: BASE_URL,
    credentials: "include",
    prepareHeaders: (headers) => {
      headers.set("subhost", getSubhost());
      return headers;
    },
  }),
  tagTypes: ["TrainingMaterial"],
  endpoints: (builder) => ({
    getTrainingMaterials: builder.query<
      GetTrainingMaterialsResponse,
      GetTrainingMaterialsArgs
    >({
      query: ({ page, limit, search }) => {
        const params = new URLSearchParams({
          page: String(page),
          limit: String(limit),
        });
        if (search) {
          params.append("q", search);
        }
        return `/training?${params.toString()}`;
      },
      providesTags: (result) => {
        return result
          ? [
              ...result.data.map(({ id }) => ({
                type: "TrainingMaterial" as const,
                id,
              })),
              { type: "TrainingMaterial", id: "LIST" },
            ]
          : [{ type: "TrainingMaterial", id: "LIST" }];
      },
    }),
    getAllTrainingMaterials: builder.query<
      GetAllTrainingMaterialsResponse,
      void
    >({
      query: () => "/training/dropdown/list",
      providesTags: (result) => {
        return result
          ? [
              ...result.data.map(({ id }) => ({
                type: "TrainingMaterial" as const,
                id,
              })),
              { type: "TrainingMaterial", id: "LIST_ALL" },
            ]
          : [{ type: "TrainingMaterial", id: "LIST_ALL" }];
      },
    }),
    addTrainingMaterial: builder.mutation<any, FormData>({
      query: (payload) => ({
        url: "/training",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: [{ type: "TrainingMaterial", id: "LIST" }],
    }),
    updateTrainingMaterial: builder.mutation<
      any,
      { id: string; formData: FormData }
    >({
      query: ({ id, formData }) => ({
        url: `/training/update/${id}`,
        method: "PUT",
        body: formData,
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: "TrainingMaterial", id: "LIST" },
        { type: "TrainingMaterial", id },
      ],
    }),
    deleteTrainingMaterialDocument: builder.mutation<
      { success: boolean },
      string
    >({
      query: (id) => ({
        url: `/training/delete-document/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: (_result, _error, id) => [
        { type: "TrainingMaterial", id: "LIST" },
        { type: "TrainingMaterial", id },
      ],
    }),
    toggleTrainingMaterialStatus: builder.mutation<
      { message: string },
      ToggleStatusArg
    >({
      query: (body) => ({
        url: `/training-material/toggle-status`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: [{ type: "TrainingMaterial", id: "LIST" }],
    }),
  }),
});

export const {
  useGetTrainingMaterialsQuery,
  useLazyGetTrainingMaterialsQuery,
  useGetAllTrainingMaterialsQuery,
  useAddTrainingMaterialMutation,
  useUpdateTrainingMaterialMutation,
  useToggleTrainingMaterialStatusMutation,
  useDeleteTrainingMaterialDocumentMutation,
} = trainingMaterialsApiSlice;
