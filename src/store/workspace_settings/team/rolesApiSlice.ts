import { createApi } from "@reduxjs/toolkit/query/react";
import { PaginationInfo } from "@/data/interfaces/shared.interface";
import { Role } from "@/features/teams/roles/types/roles.types";
import { baseQueryWith401Handler } from "@/store/baseQueryWith401";

interface GetRolesResponse {
  data: Role[];
  pagination: PaginationInfo;
}

interface GetRolesArgs {
  page: number;
  limit: number;
  search?: string;
}

export const rolesApiSlice = createApi({
  reducerPath: "rolesApi",
  keepUnusedDataFor: 0,
  baseQuery: baseQueryWith401Handler,
  tagTypes: ["Role"],
  endpoints: (builder) => ({
    getRoles: builder.query<GetRolesResponse, GetRolesArgs>({
      query: ({ page, limit, search }) => {
        let url = `/role?page=${page}&limit=${limit}`;
        if (search) {
          url += `&q=${encodeURIComponent(search)}`;
        }
        return url;
      },
      providesTags: (result) => {
        return result
          ? [
              ...result.data.map(({ id }) => ({ type: "Role" as const, id })),
              { type: "Role", id: "LIST" },
            ]
          : [{ type: "Role", id: "LIST" }];
      },
    }),

    getAllRoles: builder.query<{ data: Role[] }, void>({
      query: () => "/role/dropdown/list",
      providesTags: (result) => {
        return result
          ? [
              ...result.data.map(({ id }) => ({ type: "Role" as const, id })),
              { type: "Role", id: "LIST_ALL" },
            ]
          : [{ type: "Role", id: "LIST_ALL" }];
      },
    }),
    getRole: builder.query<any, string>({
      query: (id) => `role/${id}`,
      providesTags: (_result, _error, id) => [{ type: "Role", id }],
    }),
    addRole: builder.mutation<
      { message: string },
      Omit<Role, "id" | "isActive">
    >({
      query: (roleData) => ({
        url: "/role",
        method: "POST",
        body: roleData,
      }),
      invalidatesTags: [{ type: "Role", id: "LIST" }],
    }),

    updateRole: builder.mutation<any, Partial<Role> & Pick<Role, "id">>({
      query: ({ id, ...payload }) => ({
        url: `/role/${id}`,
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: "Role", id },
        { type: "Role", id: "LIST" },
      ],
    }),

    deleteRole: builder.mutation<{ success: boolean; id: string }, string>({
      query: (roleId) => ({
        url: `/role/${roleId}`,
        method: "DELETE",
      }),
      invalidatesTags: [{ type: "Role", id: "LIST" }],
    }),

    toggleRolesStatus: builder.mutation<{ message: string }, { ids: string[] }>(
      {
        query: (body) => ({
          url: "/role/toggle-status",
          method: "PATCH",
          body: body,
        }),
        invalidatesTags: [{ type: "Role", id: "LIST" }],
      }
    ),
  }),
});

export const {
  useGetRolesQuery,
  useGetAllRolesQuery,
  useAddRoleMutation,
  useGetRoleQuery,
  useUpdateRoleMutation,
  useDeleteRoleMutation,
  useToggleRolesStatusMutation,
  useLazyGetAllRolesQuery,
} = rolesApiSlice;
