import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import BASE_URL from "@/utils/config";
import { getSubhost } from "@/utils/api-functions";

interface OrganizationResponseData {
  id: string;
  name: string;
  domain_name: string;
  logo_url?: string;
}

interface OrganizationApiResponse {
  data: OrganizationResponseData;
  statusCode: number;
  message: string;
  timestamp: string;
}

export const organizationApiSlice = createApi({
  reducerPath: "organizationApi",
  baseQuery: fetchBaseQuery({
    baseUrl: BASE_URL,
    credentials: "include",
    prepareHeaders: (headers) => {
      headers.set("subhost", getSubhost());
      return headers;
    },
  }),
  tagTypes: ["Organization"],
  endpoints: (builder) => ({
    getOrganization: builder.query<OrganizationApiResponse, void>({
      query: () => `/organization-profile`,
      providesTags: (result, _error, _arg) => {
        return result && result.data
          ? [
              { type: "Organization", id: result.data.id },
              { type: "Organization", id: "LIST" },
            ]
          : [{ type: "Organization", id: "LIST" }];
      },
    }),

    updateOrganization: builder.mutation<
      OrganizationApiResponse,
      Pick<OrganizationResponseData, "name">
    >({
      query: (body) => ({
        url: `/organization-profile`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: [{ type: "Organization", id: "LIST" }],
    }),
  }),
});

export const { useGetOrganizationQuery, useUpdateOrganizationMutation } =
  organizationApiSlice;
