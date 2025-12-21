import { createApi } from "@reduxjs/toolkit/query/react";
import { PaginationInfo } from "@/data/interfaces/shared.interface";
import { baseQueryWith401Handler } from "@/store/baseQueryWith401";

interface UserEntityMapping {
  id: string;
  userId: string;
  entityId: string;
}
export interface UserEntityMappingItem {
  id: string;
  user_entity_mapping: {
    level_hierarchy_id: number;
    level_hierarchy: {
      name: string;
    };
    entity: {
      id: string;
      name: string;
    };
  }[];
  created_at: string;
}

interface GetMappingsResponse {
  data: UserEntityMappingItem[];
  pagination: PaginationInfo;
}
interface CreateUserEntityMappingPayload {
  user_id: string;
  entity_mapping: {
    level_hierarchy_id: number;
    entity_id: string;
  }[];
}

export const userEntityMappingApi = createApi({
  reducerPath: "userEntityMappingApi",
  keepUnusedDataFor: 0,
  baseQuery: baseQueryWith401Handler,
  tagTypes: ["UserEntityMapping"],
  endpoints: (builder) => ({
    getMappingsByUserId: builder.query<GetMappingsResponse, { userId: string }>(
      {
        query: ({ userId }) => `/user-entity-mapping/${userId}`,
        providesTags: (result, _error, { userId }) => {
          return result
            ? [
                { type: "UserEntityMapping", id: userId },
                { type: "UserEntityMapping", id: "LIST" },
              ]
            : [{ type: "UserEntityMapping", id: "LIST" }];
        },
      }
    ),

    addUserEntityMapping: builder.mutation<
      UserEntityMapping,
      CreateUserEntityMappingPayload
    >({
      query: (mappingData) => ({
        url: "/user-entity-mapping",
        method: "POST",
        body: mappingData,
      }),
      invalidatesTags: [{ type: "UserEntityMapping", id: "LIST" }],
    }),

    deleteUserEntityMapping: builder.mutation<
      { message: string },
      { id: string }
    >({
      query: ({ id }) => ({
        url: `/user-entity-mapping/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: [{ type: "UserEntityMapping", id: "LIST" }],
    }),
  }),
});

export const {
  useGetMappingsByUserIdQuery,
  useAddUserEntityMappingMutation,
  useDeleteUserEntityMappingMutation,
} = userEntityMappingApi;
