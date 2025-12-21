import {
  CreateEntityPayload,
  Entity,
  EntityLevelArgs,
  entityResponse,
  SingleEntityResponse,
  UpdateEntityPayload,
} from "@/features/entity-hierarchy/types/entity-hierarchy.types";
import { baseQueryWith401Handler } from "@/store/baseQueryWith401";
import { createApi } from "@reduxjs/toolkit/query/react";

interface PaginatedEntityResponse {
  data: Entity[];
  pagination: {
    total_records: number;
    page_count: number;
    page_size: number;
    current_page: number;
  };
  message: string;
}

export const entityMasterApiSlice = createApi({
  reducerPath: "entityMasterApi",
  keepUnusedDataFor: 0,
  baseQuery: baseQueryWith401Handler,
  tagTypes: ["Entity"],
  endpoints: (builder) => ({
    createEntity: builder.mutation<entityResponse, CreateEntityPayload>({
      query: (data) => ({
        url: "/entity/create",
        method: "POST",
        body: data,
      }),
      invalidatesTags: (_result, _error, { level_hierarchy_id }) => [
        { type: "Entity", id: "LIST" },
        { type: "Entity", id: level_hierarchy_id.toString() },
      ],
    }),

    getEntityTableData: builder.query<PaginatedEntityResponse, EntityLevelArgs>(
      {
        query: ({ id, page, limit, search }) => {
          let url = `/entity/get/${id}?page=${page}&limit=${limit}`;
          if (search) {
            url += `&q=${encodeURIComponent(search)}`;
          }
          return url;
        },
        providesTags: (result) => {
          return result
            ? [
                ...result.data.map(({ id }) => ({
                  type: "Entity" as const,
                  id,
                })),
                { type: "Entity", id: "LIST" },
              ]
            : [{ type: "Entity", id: "LIST" }];
        },
      }
    ),

    getEntity: builder.query<SingleEntityResponse, string>({
      query: (id) => `/entity/dropdown/${id}`,
      providesTags: (result, _error, id) => [
        { type: "Entity", id },
        ...(result?.data?.map((entity) => ({
          type: "Entity" as const,
          id: entity.id,
        })) || []),
        { type: "Entity", id: "LIST" },
      ],
    }),

    updateEntity: builder.mutation<
      entityResponse,
      { id: string; data: UpdateEntityPayload }
    >({
      query: ({ id, data }) => ({
        url: `/entity/${id}`,
        method: "PUT",
        body: data,
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: "Entity" as const, id },
        { type: "Entity" as const, id: "LIST" },
      ],
    }),

    toggleEntityStatus: builder.mutation<Entity, { ids: string[] }>({
      query: (payload) => ({
        url: `/entity/toggle-status`,
        method: "PATCH",
        body: payload,
      }),
      invalidatesTags: (_result, _error, { ids }) => [
        ...ids.map((id) => ({ type: "Entity" as const, id })),
        { type: "Entity" as const, id: "LIST" },
      ],
    }),
  }),
});

export const {
  useCreateEntityMutation,
  useGetEntityQuery,
  useUpdateEntityMutation,
  useToggleEntityStatusMutation,
  useLazyGetEntityQuery,
  useGetEntityTableDataQuery,
} = entityMasterApiSlice;
