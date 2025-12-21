import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import BASE_URL from "@/utils/config";
import { getSubhost } from "@/utils/api-functions";

interface NotificationRecipient {
  id: string;
  read_at: string | null;
  created_at: string;
}

export interface Notification {
  id: string;
  subject: string;
  body: string;
  system_notification_recepient: NotificationRecipient[];
}

interface PaginationData {
  limit: number;
  currentPage: number;
  totalRecords: number;
  totalPages: number;
}

interface GetNotificationsResponse {
  data: Notification[];
  pagination: PaginationData;
}

interface GetNotificationsArgs {
  page: number;
  limit: number;
}

export const notificationsApiSlice = createApi({
  reducerPath: "notificationsApi",
  keepUnusedDataFor: 0,
  baseQuery: fetchBaseQuery({
    baseUrl: BASE_URL,
    credentials: "include",
    prepareHeaders: (headers) => {
      headers.set("subhost", getSubhost());
      return headers;
    },
  }),
  tagTypes: ["Notification", "UnreadCount"],
  endpoints: (builder) => ({
    getNotifications: builder.query<
      GetNotificationsResponse,
      GetNotificationsArgs
    >({
      query: ({ page, limit }) =>
        `/me/system-notifications?page=${page}&limit=${limit}`,
      providesTags: (result) => {
        return result
          ? [
              ...result.data.map(({ id }) => ({
                type: "Notification" as const,
                id,
              })),
              { type: "Notification", id: "LIST" },
            ]
          : [{ type: "Notification", id: "LIST" }];
      },
    }),

    getNotificationsCount: builder.query<{ data: any }, void>({
      query: () => "/me/system-notifications/count",
      providesTags: [{ type: "UnreadCount", id: "COUNT" }],
    }),

    markNotificationsAsRead: builder.mutation<void, { recepientIds: string[] }>(
      {
        query: (payload) => ({
          url: "/me/system-notifications/toggle-read",
          method: "PATCH",
          body: payload,
        }),
      }
    ),
  }),
});

export const {
  useGetNotificationsQuery,
  useGetNotificationsCountQuery,
  useMarkNotificationsAsReadMutation,
} = notificationsApiSlice;
