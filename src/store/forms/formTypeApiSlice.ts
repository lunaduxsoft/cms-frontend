import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { getSubhost } from "@/utils/api-functions";
import BASE_URL from "@/utils/config";

export interface FormType {
  id: string;
  name: string;
}

export interface FormTypeResponse {
  statusCode: number;
  message: string;
  data: FormType[];
  timestamp: string;
}

export const formTypeApiSlice = createApi({
  reducerPath: "formTypeApi",
  keepUnusedDataFor: 0,
  baseQuery: fetchBaseQuery({
    baseUrl: BASE_URL,
    credentials: "include",
    prepareHeaders: (headers) => {
      headers.set("subhost", getSubhost());
      return headers;
    },
  }),
  tagTypes: ["FormType"],
  endpoints: (builder) => ({
    getFormTypeDropdown: builder.query<FormTypeResponse, void>({
      query: () => ({
        url: "/form-type/dropdown/list",
        method: "GET",
      }),
      providesTags: ["FormType"],
    }),
  }),
});

export const { useGetFormTypeDropdownQuery } = formTypeApiSlice;
