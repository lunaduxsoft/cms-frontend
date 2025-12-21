import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import BASE_URL from "@/utils/config";
import { getSubhost } from "@/utils/api-functions";
import { ActiveFilters } from "../../../features/case-management/advance-filter/types";
import { PaginationInfo } from "@/data/interfaces/shared.interface";

interface EntityLevel {
  id: string;
  name: string;
  level_hierarchy: number;
  is_active: boolean;
  values?: any[];
}
interface FilterMetadata {
  entity_levels?: EntityLevel[];
  name: string;
  type: string;
  foreign_key?: boolean;
  reference?: string;
  selectKey?: string[];
  labelKey?: string;
  values?: any[];
  api_key?: string;
}

interface GetFilterMetadataResponse {
  statusCode: number;
  message: string;
  data: FilterMetadata[];
  timestamp: string;
}

interface FilterGroup {
  id: string;
  filters: ActiveFilters;
}
interface FilterPayload {
  filterGroups: Array<{
    filters: Array<{
      column: string;
      operator: string;
      value: any[];
      filter_type: string;
    }>;
  }>;
}

interface FilterSearchResponse {
  statusCode: number;
  message: string;
  data: any[];
  timestamp: string;
  pagination: PaginationInfo;
}
interface FiltersState {
  appliedFilterGroups: FilterGroup[];
  searchResults: any[] | null; // Store filtered results
  isFilterSearchActive: boolean; // Track if filters are applied
  filterSearchMeta: {
    pagination?: any;
    totalRecords?: number;
    totalPages?: number;
  };
}

const initialState: FiltersState = {
  appliedFilterGroups: [],
  searchResults: null,
  isFilterSearchActive: false,
  filterSearchMeta: {},
};

export const filtersApiSlice = createApi({
  reducerPath: "filtersApi",
  keepUnusedDataFor: 0,
  baseQuery: fetchBaseQuery({
    baseUrl: BASE_URL,
    credentials: "include",
    prepareHeaders: (headers) => {
      headers.set("subhost", getSubhost());
      return headers;
    },
  }),
  tagTypes: ["Filters", "FilterSearch"],
  endpoints: (builder) => ({
    getFilterMetadata: builder.query<GetFilterMetadataResponse, void>({
      query: () => "/case/filters/metadata",
      providesTags: ["Filters"],
    }),

    // New endpoint for filter search
    searchWithFilters: builder.mutation<FilterSearchResponse, FilterPayload>({
      query: (filterPayload) => ({
        url: "/case/filters/search",
        method: "POST",
        body: filterPayload,
      }),
      invalidatesTags: ["FilterSearch"],
    }),
  }),
});

const filtersSlice = createSlice({
  name: "filters",
  initialState,
  reducers: {
    setAppliedFilterGroups: (state, action: PayloadAction<FilterGroup[]>) => {
      state.appliedFilterGroups = action.payload;
    },
    addFilterGroup: (state, action: PayloadAction<ActiveFilters>) => {
      const newGroup: FilterGroup = {
        id: `group_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        filters: action.payload,
      };
      state.appliedFilterGroups.push(newGroup);
    },
    updateFilterGroup: (
      state,
      action: PayloadAction<{ groupId: string; filters: ActiveFilters }>
    ) => {
      const { groupId, filters } = action.payload;
      const groupIndex = state.appliedFilterGroups.findIndex(
        (group) => group.id === groupId
      );
      if (groupIndex !== -1) {
        state.appliedFilterGroups[groupIndex].filters = filters;
      }
    },
    removeFilterGroup: (state, action: PayloadAction<string>) => {
      state.appliedFilterGroups = state.appliedFilterGroups.filter(
        (group) => group.id !== action.payload
      );
    },
    cloneFilterGroup: (state, action: PayloadAction<string>) => {
      const groupToClone = state.appliedFilterGroups.find(
        (group) => group.id === action.payload
      );
      if (groupToClone) {
        const clonedGroup: FilterGroup = {
          id: `group_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          filters: { ...groupToClone.filters },
        };
        state.appliedFilterGroups.push(clonedGroup);
      }
    },
    removeFilterFromGroup: (
      state,
      action: PayloadAction<{ groupId: string; filterKey: string }>
    ) => {
      const { groupId, filterKey } = action.payload;
      const group = state.appliedFilterGroups.find((g) => g.id === groupId);
      if (group) {
        delete group.filters[filterKey];
        if (Object.keys(group.filters).length === 0) {
          state.appliedFilterGroups = state.appliedFilterGroups.filter(
            (g) => g.id !== groupId
          );
        }
      }
    },
    setFilterSearchResults: (
      state,
      action: PayloadAction<{
        data: any[];
        pagination?: any;
        totalRecords?: number;
        totalPages?: number;
      }>
    ) => {
      state.searchResults = action.payload.data;
      state.isFilterSearchActive = true;
      state.filterSearchMeta = {
        pagination: action.payload.pagination,
        totalRecords: action.payload.totalRecords,
        totalPages: action.payload.totalPages,
      };
    },
    clearFilterSearchResults: (state) => {
      state.searchResults = null;
      state.isFilterSearchActive = false;
      state.filterSearchMeta = {};
    },
    clearAppliedFilters: (state) => {
      state.appliedFilterGroups = [];
      state.searchResults = null;
      state.isFilterSearchActive = false;
      state.filterSearchMeta = {};
    },
  },
});

export const {
  setAppliedFilterGroups,
  addFilterGroup,
  updateFilterGroup,
  removeFilterGroup,
  cloneFilterGroup,
  removeFilterFromGroup,
  clearAppliedFilters,
  setFilterSearchResults,
  clearFilterSearchResults,
} = filtersSlice.actions;

export const { useGetFilterMetadataQuery, useSearchWithFiltersMutation } =
  filtersApiSlice;

export default filtersSlice.reducer;
