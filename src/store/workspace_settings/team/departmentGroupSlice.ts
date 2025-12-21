import { createApi } from "@reduxjs/toolkit/query/react";
import { PaginationInfo } from "@/data/interfaces/shared.interface";
import {
  DepartmentGroup,
  DepartmentGroupDetail,
} from "@/features/teams/departments/types/department-groups.types";
import { baseQueryWith401Handler } from "@/store/baseQueryWith401";

interface GetDepartmentGroupsResponse {
  data: DepartmentGroup[];
  pagination: PaginationInfo;
}

interface GetAllDepartmentGroupsResponse {
  data: DepartmentGroup[];
}

interface GetDepartmentGroupsArgs {
  page: number;
  limit: number;
  search?: string;
}

type AddDepartmentGroupArg = Omit<DepartmentGroup, "id" | "is_active">;

type UpdateDepartmentGroupArg = Partial<Omit<DepartmentGroup, "id">> &
  Pick<DepartmentGroup, "id">;

interface ToggleStatusArg {
  ids: string[];
}

export const departmentGroupsApiSlice = createApi({
  reducerPath: "departmentGroupsApi",
  keepUnusedDataFor: 0,
  baseQuery: baseQueryWith401Handler,
  tagTypes: ["DepartmentGroup"],
  endpoints: (builder) => ({
    getDepartmentGroups: builder.query<
      GetDepartmentGroupsResponse,
      GetDepartmentGroupsArgs
    >({
      query: ({ page, limit, search }) => {
        const params = new URLSearchParams({
          page: String(page),
          limit: String(limit),
        });
        if (search) {
          params.append("q", search);
        }
        return `/groups?${params.toString()}`;
      },
      providesTags: (result) => {
        return result
          ? [
              ...result.data.map(({ id }) => ({
                type: "DepartmentGroup" as const,
                id,
              })),
              { type: "DepartmentGroup", id: "LIST" },
            ]
          : [{ type: "DepartmentGroup", id: "LIST" }];
      },
    }),
    getAllDepartmentGroups: builder.query<GetAllDepartmentGroupsResponse, void>(
      {
        query: () => "/groups/dropdown/list",
        providesTags: (result) => {
          return result
            ? [
                ...result.data.map(({ id }) => ({
                  type: "DepartmentGroup" as const,
                  id,
                })),
                { type: "DepartmentGroup", id: "LIST_ALL" },
              ]
            : [{ type: "DepartmentGroup", id: "LIST_ALL" }];
        },
      }
    ),
    getDepartmentGroupById: builder.query<DepartmentGroupDetail, string>({
      query: (id) => `/groups/${id}`,
      transformResponse: (response: { data: any }) => {
        const raw = response.data;
        return raw;
      },
      providesTags: (_result, _error, id) => [{ type: "DepartmentGroup", id }],
    }),
    addDepartmentGroup: builder.mutation<
      DepartmentGroup,
      AddDepartmentGroupArg
    >({
      query: (newGroup) => ({
        url: "/groups",
        method: "POST",
        body: newGroup,
      }),
      invalidatesTags: [{ type: "DepartmentGroup", id: "LIST" }],
    }),
    updateDepartmentGroup: builder.mutation<
      DepartmentGroup,
      UpdateDepartmentGroupArg
    >({
      query: ({ id, ...payload }) => ({
        url: `/groups/${id}`,
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: "DepartmentGroup", id: "LIST" },
        { type: "DepartmentGroup", id },
      ],
    }),
    toggleDepartmentGroupStatus: builder.mutation<
      { message: string },
      ToggleStatusArg
    >({
      query: ({ ids }) => ({
        url: `/groups/toggle-status`,
        method: "PATCH",
        body: { ids },
      }),
      invalidatesTags: [{ type: "DepartmentGroup", id: "LIST" }],
    }),
    deleteDepartmentGroup: builder.mutation<{ success: boolean }, string>({
      query: (id) => ({
        url: `/groups/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: (_result, _error, id) => [
        { type: "DepartmentGroup", id: "LIST" },
        { type: "DepartmentGroup", id },
      ],
    }),
  }),
});

export const {
  useGetDepartmentGroupsQuery,
  useLazyGetDepartmentGroupsQuery,
  useGetAllDepartmentGroupsQuery,
  useLazyGetDepartmentGroupByIdQuery,
  useLazyGetAllDepartmentGroupsQuery,
  useGetDepartmentGroupByIdQuery,
  useAddDepartmentGroupMutation,
  useUpdateDepartmentGroupMutation,
  useToggleDepartmentGroupStatusMutation,
  useDeleteDepartmentGroupMutation,
} = departmentGroupsApiSlice;
