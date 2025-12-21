import { fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import BASE_URL from "@/utils/config";
import { getSubhost, handleUnauthorized } from "@/utils/api-functions";

const rawBaseQuery = fetchBaseQuery({
  baseUrl: BASE_URL,
  credentials: "include",
  prepareHeaders: (headers) => {
    headers.set("subhost", getSubhost());
    return headers;
  },
});

export const baseQueryWith401Handler = async (
  args: any,
  api: any,
  extraOptions: any
) => {
  const result: any = await rawBaseQuery(args, api, extraOptions);

  const data = result?.data;
  const error = result?.error;

  if (data) {
    handleUnauthorized(data);
  }

  if (error?.data) {
    handleUnauthorized(error.data);
  }

  return result;
};
