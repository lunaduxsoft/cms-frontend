import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import {
  getRequest,
  postRequest,
  putRequest,
  deleteRequest,
} from "@/utils/api-functions";
import { PaginationInfo } from "@/data/interfaces/shared.interface";
import { RootState } from "@/store/store";

export interface IncidentType {
  id: string;
  name: string;
  description: string;
  isActive?: boolean;
}

interface IncidentTypesState {
  incidentTypes: IncidentType[];
  paginationInfo: PaginationInfo | null;
  searchQuery: string | null;
  loading: boolean;
  error: string | null;
}

const initialState: IncidentTypesState = {
  incidentTypes: [],
  paginationInfo: null,
  searchQuery: null,
  loading: false,
  error: null,
};
const getCurrentFetchParams = (state: RootState) => {
  const currentPage = state.incidentTypes.paginationInfo?.currentPage ?? 1;
  const currentLimit = state.incidentTypes.paginationInfo?.limit ?? 10;
  const currentSearchQuery = state.incidentTypes.searchQuery;
  return { page: currentPage, limit: currentLimit, search: currentSearchQuery };
};

export const fetchIncidentTypes = createAsyncThunk(
  "incidentTypes/fetchIncidentTypes",
  async (
    {
      page,
      limit,
      search,
    }: { page?: number; limit?: number; search?: string } = {},
    { getState, rejectWithValue }
  ) => {
    const state = getState() as RootState;
    const currentPage =
      page ?? state.incidentTypes.paginationInfo?.currentPage ?? 1;
    const currentLimit =
      limit ?? state.incidentTypes.paginationInfo?.limit ?? 10;
    const currentSearchQuery =
      search !== undefined ? search : state.incidentTypes.searchQuery;
    let url = `/incident-type?page=${currentPage}&limit=${currentLimit}`;
    if (currentSearchQuery) {
      url += `&q=${encodeURIComponent(currentSearchQuery)}`;
    }
    try {
      const response = await getRequest(url);
      if (!response.success) throw new Error(response.error);
      return { ...response.data, searchQueryUsed: currentSearchQuery };
    } catch (error) {
      return rejectWithValue(
        error instanceof Error ? error.message : "An unknown error occurred"
      );
    }
  }
);
export const addIncidentType = createAsyncThunk(
  "incidentTypes/addIncidentType",
  async (
    data: {
      name: string;
      description: string;
    },
    { dispatch, getState, rejectWithValue }
  ) => {
    try {
      const response = await postRequest("/incident-type", data);
      if (!response.success) throw new Error(response.error);
      const fetchParams = getCurrentFetchParams(getState() as RootState);
      await dispatch(
        fetchIncidentTypes({
          ...fetchParams,
          search: fetchParams.search === null ? undefined : fetchParams.search,
        })
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error instanceof Error ? error.message : "An unknown error occurred"
      );
    }
  }
);

export const updateIncidentType = createAsyncThunk(
  "incidentTypes/editIncidentType",
  async (
    data: {
      id: string;
      name?: string;
      description?: string;
      isActive?: boolean;
    },
    { dispatch, getState, rejectWithValue }
  ) => {
    try {
      const { id, ...payload } = data;
      const response = await putRequest(`/incident-type/${data.id}`, payload);
      if (!response.success) throw new Error(response.error);
      const fetchParams = getCurrentFetchParams(getState() as RootState);
      await dispatch(
        fetchIncidentTypes({
          ...fetchParams,
          search: fetchParams.search === null ? undefined : fetchParams.search,
        })
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error instanceof Error ? error.message : "An unknown error occurred"
      );
    }
  }
);

export const deleteIncidentType = createAsyncThunk(
  "incidentTypes/deleteIncidentType",
  async (id: string, { dispatch, getState, rejectWithValue }) => {
    try {
      const response = await deleteRequest(`/incident-type/${id}`);
      if (!response.success) throw new Error(response.error);
      const fetchParams = getCurrentFetchParams(getState() as RootState);
      await dispatch(
        fetchIncidentTypes({
          ...fetchParams,
          search: fetchParams.search === null ? undefined : fetchParams.search,
        })
      );
      return id;
    } catch (error) {
      return rejectWithValue(
        error instanceof Error ? error.message : "An unknown error occurred"
      );
    }
  }
);

const IncidentTypesSlice = createSlice({
  name: "IncidentTypes",
  initialState,
  reducers: {
    setIncidentTypesSearchQuery: (state, action: PayloadAction<string>) => {
      const newQuery = action.payload;
      if (state.searchQuery !== newQuery) {
        state.searchQuery = newQuery;
        if (state.paginationInfo) {
          state.paginationInfo.currentPage = 1;
        }
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchIncidentTypes.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchIncidentTypes.fulfilled, (state, action) => {
        state.loading = false;
        state.incidentTypes = action.payload.data;
        state.paginationInfo = action.payload.pagination;
      })
      .addCase(fetchIncidentTypes.rejected, (state, action) => {
        state.loading = false;
        state.error =
          (action.payload as string) || "Failed to Fetch Incident Types";
      })

      .addCase(addIncidentType.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(addIncidentType.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(addIncidentType.rejected, (state, action) => {
        state.loading = false;
        state.error =
          (action.payload as string) || "Failed to Add Incident Type";
      })

      .addCase(updateIncidentType.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateIncidentType.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(updateIncidentType.rejected, (state, action) => {
        state.loading = false;
        state.error =
          (action.payload as string) || "Failed to edit Incident Type";
      })

      .addCase(deleteIncidentType.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteIncidentType.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(deleteIncidentType.rejected, (state, action) => {
        state.loading = false;
        state.error =
          (action.payload as string) || "Failed to delete Incident Type";
      });
  },
});

export const { setIncidentTypesSearchQuery } = IncidentTypesSlice.actions;
export default IncidentTypesSlice.reducer;
