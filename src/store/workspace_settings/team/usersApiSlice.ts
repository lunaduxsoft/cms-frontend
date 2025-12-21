import { createApi } from "@reduxjs/toolkit/query/react";
import { PaginationInfo } from "@/data/interfaces/shared.interface";
import { UpdateUserApiResponse, User } from "@/data/interfaces/user.interface";
import { baseQueryWith401Handler } from "@/store/baseQueryWith401";

interface GetUsersResponse {
  data: User[];
  pagination: PaginationInfo;
}

interface GetUsersArgs {
  page: number;
  limit: number;
  search?: string;
}

export const usersApiSlice = createApi({
  reducerPath: "usersApi",
  keepUnusedDataFor: 0,
  baseQuery: baseQueryWith401Handler,
  tagTypes: ["User"],
  endpoints: (builder) => ({
    getUsers: builder.query<GetUsersResponse, GetUsersArgs>({
      query: ({ page, limit, search }) => {
        let url = `/users?page=${page}&limit=${limit}`;
        if (search) {
          url += `&q=${encodeURIComponent(search)}`;
        }
        return url;
      },
      providesTags: (_result) => {
        return _result
          ? [
              ..._result.data.map(({ id }) => ({ type: "User" as const, id })),
              { type: "User", id: "LIST" },
            ]
          : [{ type: "User", id: "LIST" }];
      },
    }),
    getAllUsers: builder.query<GetUsersResponse, void>({
      query: () => `/users/dropdown/list`,
      providesTags: (_result) => {
        return _result
          ? [
              ..._result.data.map(({ id }) => ({ type: "User" as const, id })),
              { type: "User", id: "LIST" },
            ]
          : [{ type: "User", id: "LIST" }];
      },
    }),
    getUsersByDepartment: builder.query<GetUsersResponse, { id: string }>({
      query: ({ id }) => `/users/dropdown/group/${id}`,
      providesTags: (_result) => {
        return _result
          ? [
              ..._result.data.map(({ id }) => ({ type: "User" as const, id })),
              { type: "User", id: "LIST" },
            ]
          : [{ type: "User", id: "LIST" }];
      },
    }),
    addUser: builder.mutation<User, Partial<User>>({
      query: (userData) => ({
        url: "/users",
        method: "POST",
        body: userData,
      }),
      invalidatesTags: [{ type: "User", id: "LIST" }],
    }),
    updateUser: builder.mutation<
      UpdateUserApiResponse,
      Partial<User> & Pick<User, "id">
    >({
      query: ({ id, ...payload }) => ({
        url: `/users/${id}`,
        method: "PUT",
        body: payload,
      }),
      async onQueryStarted(
        { id, ...payload },
        { dispatch, queryFulfilled, getState }
      ) {
        const patchResults: any[] = [];
        const allGetUsersCacheEntries = usersApiSlice.util.selectInvalidatedBy(
          getState(),
          [{ type: "User", id }]
        );
        for (const { originalArgs } of allGetUsersCacheEntries) {
          if (!originalArgs) continue;
          const queryArgsForPatch = originalArgs as any;
          const patchResult = dispatch(
            usersApiSlice.util.updateQueryData(
              "getUsers",
              queryArgsForPatch,
              (draft) => {
                if (draft && "data" in draft && Array.isArray(draft.data)) {
                  const userIndex = draft.data.findIndex(
                    (user: User) => user.id === id
                  );
                  if (userIndex !== -1) {
                    draft.data[userIndex] = {
                      ...draft.data[userIndex],
                      ...payload,
                    } as User;
                  }
                }
              }
            )
          );
          patchResults.push(patchResult);
        }
        try {
          await queryFulfilled;
        } catch {
          patchResults.forEach((patchResult) => patchResult.undo());
        }
      },
      invalidatesTags: (_result, _error, { id }) => [
        { type: "User", id },
        { type: "User", id: "LIST" },
      ],
    }),
    sendInvite: builder.mutation<{ message: string }, { email: string }>({
      query: ({ email }) => ({
        url: `/invite/send?email=${email}`,
        method: "POST",
      }),
      invalidatesTags: [{ type: "User", id: "LIST" }],
    }),
    resendEmail: builder.mutation<{ message: string }, { email: string }>({
      query: ({ email }) => ({
        url: `/invite/resend?email=${email}`,
        method: "POST",
      }),
    }),
    toggleUserStatus: builder.mutation<{ message: string }, { body: any }>({
      query: ({ body }) => ({
        url: `/users/toggle-status`,
        method: "PATCH",
        body: body,
      }),
      invalidatesTags: [{ type: "User", id: "LIST" }],
    }),
    fetchAllUsersList: builder.query<{ data: User[] }, void>({
      query: () => "/users/dropdown/list",
      providesTags: (result) => {
        return result && result.data
          ? [
              ...result.data.map(({ id }) => ({ type: "User" as const, id })),
              { type: "User", id: "LIST_ALL" },
            ]
          : [{ type: "User", id: "LIST_ALL" }];
      },
    }),
  }),
});

export const {
  useGetUsersQuery,
  useGetAllUsersQuery,
  useAddUserMutation,
  useUpdateUserMutation,
  useResendEmailMutation,
  useFetchAllUsersListQuery,
  useGetUsersByDepartmentQuery,
  useToggleUserStatusMutation,
  useSendInviteMutation,
  useLazyGetAllUsersQuery,
  useLazyGetUsersByDepartmentQuery,
} = usersApiSlice;
