import { createApi } from "@reduxjs/toolkit/query/react";
import { PaginationInfo } from "@/data/interfaces/shared.interface";
import { baseQueryWith401Handler } from "@/store/baseQueryWith401";

export interface TaskListConfig {
  id: string;
  name: string;
  description?: string;

  form_type_id?: string;
  form_id?: string;
  group_id?: string;

  form_type?: { id?: string; name: string };
  form?: { id?: string; name: string };
  group?: { id?: string; name: string };

  is_active?: boolean;
  created_at?: string;
  updated_at?: string;

  created?: {
    first_name?: string;
    middle_name?: string;
    last_name?: string;
  };
  updated?: {
    first_name?: string;
    middle_name?: string;
    last_name?: string;
  } | null;
}

export interface GetTaskListConfigResponse {
  data: TaskListConfig[];
  pagination: PaginationInfo;
}

export interface GetAllTaskListConfigResponse {
  data: TaskListConfig[];
}

export interface GetTaskListConfigArgs {
  page: number;
  limit: number;
  search?: string;
}

export type AddTaskListConfigArg = Omit<TaskListConfig, "id" | "is_active">;

export type UpdateTaskListConfigArg = Partial<Omit<TaskListConfig, "id">> &
  Pick<TaskListConfig, "id">;

export interface ToggleTaskListConfigStatusArg {
  ids: string[];
}

export const taskListConfigApiSlice = createApi({
  reducerPath: "taskListConfigApi",
  keepUnusedDataFor: 0,
  baseQuery: baseQueryWith401Handler,
  tagTypes: ["TaskListConfig"],
  endpoints: (builder) => ({
    getTaskListConfigs: builder.query<
      GetTaskListConfigResponse,
      GetTaskListConfigArgs
    >({
      query: ({ page, limit, search }) => {
        const params = new URLSearchParams({
          page: String(page),
          limit: String(limit),
        });
        if (search) params.append("q", search);
        return `/task-list/configuration?${params.toString()}`;
      },
      providesTags: (result) =>
        result
          ? [
              ...result.data.map(({ id }) => ({
                type: "TaskListConfig" as const,
                id,
              })),
              { type: "TaskListConfig", id: "LIST" },
            ]
          : [{ type: "TaskListConfig", id: "LIST" }],
    }),

    getTaskListConfigById: builder.query<any, string>({
      query: (id) => `/task-list/configuration/${id}`,
      providesTags: (_result, _err, id) => [{ type: "TaskListConfig", id }],
    }),

    getAllTaskListConfigs: builder.query<GetAllTaskListConfigResponse, void>({
      query: () => `/task-list/configuration/dropdown/list`,
      providesTags: (result) =>
        result
          ? [
              ...result.data.map(({ id }) => ({
                type: "TaskListConfig" as const,
                id,
              })),
              { type: "TaskListConfig", id: "LIST_ALL" },
            ]
          : [{ type: "TaskListConfig", id: "LIST_ALL" }],
    }),

    addTaskListConfig: builder.mutation<TaskListConfig, AddTaskListConfigArg>({
      query: (body) => ({
        url: `/task-list/configuration`,
        method: "POST",
        body,
      }),
      invalidatesTags: [{ type: "TaskListConfig", id: "LIST" }],
    }),

    updateTaskListConfig: builder.mutation<
      TaskListConfig,
      UpdateTaskListConfigArg
    >({
      query: ({ id, ...payload }) => ({
        url: `/task-list/configuration/${id}`,
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: (_res, _err, { id }) => [
        { type: "TaskListConfig", id: "LIST" },
        { type: "TaskListConfig", id },
      ],
    }),

    // 🔹 DELETE
    deleteTaskListConfig: builder.mutation<{ success: boolean }, string>({
      query: (id) => ({
        url: `/task-list/configuration/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: (_res, _err, id) => [
        { type: "TaskListConfig", id: "LIST" },
        { type: "TaskListConfig", id },
      ],
    }),

    toggleTaskListConfigStatus: builder.mutation<
      { message: string },
      ToggleTaskListConfigStatusArg
    >({
      query: (body) => ({
        url: `/task-list/configuration/toggle-status`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: [{ type: "TaskListConfig", id: "LIST" }],
    }),
  }),
});

export const {
  useGetTaskListConfigsQuery,
  useLazyGetTaskListConfigsQuery,
  useGetTaskListConfigByIdQuery,
  useGetAllTaskListConfigsQuery,
  useAddTaskListConfigMutation,
  useUpdateTaskListConfigMutation,
  useDeleteTaskListConfigMutation,
  useToggleTaskListConfigStatusMutation,
  useLazyGetTaskListConfigByIdQuery,
} = taskListConfigApiSlice;
