import { createApi } from "@reduxjs/toolkit/query/react";
import { PaginationInfo } from "@/data/interfaces/shared.interface";
import { ProductType } from "@/features/masters/product-types/types/product-type.types";
import { baseQueryWith401Handler } from "@/store/baseQueryWith401";

interface GetProductTypesResponse {
  data: ProductType[];
  pagination: PaginationInfo;
}

interface GetAllProductTypesResponse {
  data: ProductType[];
}

interface GetProductTypesArgs {
  page: number;
  limit: number;
  search?: string;
}

type AddProductTypeArg = Omit<ProductType, "id" | "is_active">;

type UpdateProductTypeArg = Partial<Omit<ProductType, "id">> &
  Pick<ProductType, "id">;

interface ToggleStatusArg {
  ids: string[];
}

export const productTypesApiSlice = createApi({
  reducerPath: "productTypesApi",
  keepUnusedDataFor: 0,
  baseQuery: baseQueryWith401Handler,
  tagTypes: ["ProductType"],
  endpoints: (builder) => ({
    getProductTypes: builder.query<
      GetProductTypesResponse,
      GetProductTypesArgs
    >({
      query: ({ page, limit, search }) => {
        const params = new URLSearchParams({
          page: String(page),
          limit: String(limit),
        });
        if (search) {
          params.append("q", search);
        }
        return `/product-type?${params.toString()}`;
      },
      providesTags: (result) => {
        return result
          ? [
              ...result.data.map(({ id }) => ({
                type: "ProductType" as const,
                id,
              })),
              { type: "ProductType", id: "LIST" },
            ]
          : [{ type: "ProductType", id: "LIST" }];
      },
    }),
    getAllProductTypes: builder.query<GetAllProductTypesResponse, void>({
      query: () => "/product-type/dropdown/list",
      providesTags: (result) => {
        return result
          ? [
              ...result.data.map(({ id }) => ({
                type: "ProductType" as const,
                id,
              })),
              { type: "ProductType", id: "LIST_ALL" },
            ]
          : [{ type: "ProductType", id: "LIST_ALL" }];
      },
    }),
    addProductType: builder.mutation<ProductType, AddProductTypeArg>({
      query: (newProductType) => ({
        url: "/product-type",
        method: "POST",
        body: newProductType,
      }),
      invalidatesTags: [{ type: "ProductType", id: "LIST" }],
    }),
    updateProductType: builder.mutation<ProductType, UpdateProductTypeArg>({
      query: ({ id, ...payload }) => ({
        url: `/product-type/${id}`,
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: "ProductType", id: "LIST" },
        { type: "ProductType", id },
      ],
    }),
    deleteProductType: builder.mutation<{ success: boolean }, string>({
      query: (id) => ({
        url: `/product-type/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: (_result, _error, id) => [
        { type: "ProductType", id: "LIST" },
        { type: "ProductType", id },
      ],
    }),
    toggleProductTypeStatus: builder.mutation<
      { message: string },
      ToggleStatusArg
    >({
      query: (body) => ({
        url: `/product-type/toggle-status`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: [{ type: "ProductType", id: "LIST" }],
    }),
  }),
});

export const {
  useGetProductTypesQuery,
  useLazyGetProductTypesQuery,
  useGetAllProductTypesQuery,
  useAddProductTypeMutation,
  useUpdateProductTypeMutation,
  useDeleteProductTypeMutation,
  useToggleProductTypeStatusMutation,
} = productTypesApiSlice;
