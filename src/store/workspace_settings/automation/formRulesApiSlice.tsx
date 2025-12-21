import { createApi } from "@reduxjs/toolkit/query/react";
import { PaginationInfo } from "@/data/interfaces/shared.interface";
import { baseQueryWith401Handler } from "@/store/baseQueryWith401";

interface GetFormRuleResponse {
  data: any[];
  pagination: PaginationInfo;
}

interface GetFormRuleArgs {
  page: number;
  limit: number;
  search?: string;
}

export const formRuleApiSlice = createApi({
  reducerPath: "formRuleApi",
  keepUnusedDataFor: 0,
  baseQuery: baseQueryWith401Handler,
  tagTypes: ["FormRule"],
  endpoints: (builder) => ({
    getFormRules: builder.query<GetFormRuleResponse, GetFormRuleArgs>({
      query: ({ page, limit, search }) => {
        let url = `/form-rules?page=${page}&limit=${limit}`;
        if (search) {
          url += `&q=${encodeURIComponent(search)}`;
        }
        return url;
      },
      providesTags: (result) => {
        return result
          ? [
              ...result.data.map(({ id }) => ({
                type: "FormRule" as const,
                id,
              })),
              { type: "FormRule", id: "LIST" },
            ]
          : [{ type: "FormRule", id: "LIST" }];
      },
    }),

    getFormRule: builder.query<any, string>({
      query: (id) => `form-rules/${id}`,
      providesTags: (_result, _error, id) => [{ type: "FormRule", id }],
    }),

    addFormRule: builder.mutation<any, Partial<any>>({
      query: (body) => ({
        url: "/form-rules",
        method: "POST",
        body,
      }),
      invalidatesTags: [{ type: "FormRule", id: "LIST" }],
    }),

    updateFormRule: builder.mutation<
      any,
      Partial<any> & { id: string | number }
    >({
      query: ({ id, ...body }) => ({
        url: `/form-rules/update/${id}`,
        method: "PUT",
        body,
      }),
      async onQueryStarted(
        { id, ...payload },
        { dispatch, queryFulfilled, getState }
      ) {
        const patchResults: any[] = [];

        const cacheEntries = formRuleApiSlice.util.selectInvalidatedBy(
          getState(),
          [{ type: "FormRule", id }]
        );

        for (const { originalArgs } of cacheEntries) {
          if (!originalArgs) continue;

          const patchResult = dispatch(
            formRuleApiSlice.util.updateQueryData(
              "getFormRules",
              originalArgs,
              (draft) => {
                const index = draft.data.findIndex((item) => item.id === id);
                if (index !== -1) {
                  draft.data[index] = {
                    ...draft.data[index],
                    ...payload,
                  };
                }
              }
            )
          );
          patchResults.push(patchResult);
        }

        try {
          await queryFulfilled;
        } catch {
          patchResults.forEach((patch) => patch.undo());
        }
      },
      invalidatesTags: (_result, _error, { id }) => [
        { type: "FormRule", id },
        { type: "FormRule", id: "LIST" },
      ],
    }),

    reorderFormRules: builder.mutation<
      any,
      { id: string; sequence_order: number }
    >({
      query: ({ id, sequence_order }) => ({
        url: `/form-rules/reorder`,
        method: "PUT",
        body: { id, sequence_order },
      }),
      invalidatesTags: [{ type: "FormRule", id: "LIST" }],
    }),
    toggleFormRuleStatus: builder.mutation<any, { ids: string[] }>({
      query: (body) => ({
        url: `/form-rules/toggle-status`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: (_result, _error, { ids }) => [
        ...ids.map((id) => ({ type: "FormRule" as const, id })),
        { type: "FormRule", id: "LIST" },
      ],
    }),
  }),
});

export const {
  useGetFormRulesQuery,
  useAddFormRuleMutation,
  useUpdateFormRuleMutation,
  useReorderFormRulesMutation,
  useGetFormRuleQuery,
  useToggleFormRuleStatusMutation,
} = formRuleApiSlice;
