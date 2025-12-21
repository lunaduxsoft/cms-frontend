import {
  EntityLevel,
  EntityLevelResponse,
} from "@/features/entity-hierarchy/types/entity-hierarchy.types";
import { baseQueryWith401Handler } from "@/store/baseQueryWith401";
import { createApi } from "@reduxjs/toolkit/query/react";

export const entityLevelApiSlice = createApi({
  reducerPath: "entityLevelApi",
  keepUnusedDataFor: 0,
  baseQuery: baseQueryWith401Handler,
  tagTypes: ["EntityLevel"],
  endpoints: (builder) => ({
    getEntityLevels: builder.query<EntityLevelResponse, void>({
      query: () => `/entity-level`,
      transformResponse: async (response: EntityLevelResponse) => {
        await new Promise<void>((resolve) => {
          setTimeout(resolve, 10);
        });
        return response;
      },
      providesTags: (_result) => {
        return _result
          ? [
              ..._result.data.map(({ id }) => ({
                type: "EntityLevel" as const,
                id,
              })),
              { type: "EntityLevel", id: "LIST" },
            ]
          : [{ type: "EntityLevel", id: "LIST" }];
      },
    }),

    addEntityLevel: builder.mutation<EntityLevel, Partial<EntityLevel>[]>({
      query: (data) => ({
        url: "/entity-level",
        method: "POST",
        body: data,
      }),
    }),
  }),
});

export const { useGetEntityLevelsQuery, useAddEntityLevelMutation } =
  entityLevelApiSlice;
