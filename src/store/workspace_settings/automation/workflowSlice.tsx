import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import { getRequest, postRequest, putRequest } from "@/utils/api-functions";
import { Workflow } from "@/data/interfaces/workflow.interface";
import { PaginationInfo } from "@/data/interfaces/shared.interface";
import { RootState } from "@/store/store";

interface WorkflowsState {
  workflows: Workflow[];
  paginationInfo: PaginationInfo | null;
  searchQuery: string | null;
  loading: boolean;
  error: string | null;
}
const initialState: WorkflowsState = {
  workflows: [],
  paginationInfo: null,
  searchQuery: null,
  loading: false,
  error: null,
};

const getCurrentFetchParams = (state: RootState) => {
  const currentPage = state.workflows.paginationInfo?.currentPage ?? 1;
  const currentLimit = state.workflows.paginationInfo?.limit ?? 10;
  const currentSearchQuery = state.workflows.searchQuery;
  return { page: currentPage, limit: currentLimit, search: currentSearchQuery };
};

export const fetchWorkflow = createAsyncThunk(
  "workflows/fetchWorkflows",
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
      page ?? state.workflows.paginationInfo?.currentPage ?? 1;
    const currentLimit = limit ?? state.workflows.paginationInfo?.limit ?? 10;
    const currentSearchQuery =
      search !== undefined ? search : state.workflows.searchQuery;
    let url = `/workflows?page=${currentPage}&limit=${currentLimit}`;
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

export const addWorkflow = createAsyncThunk(
  "workflows/addWorkflows",
  async (data: any, { dispatch, getState, rejectWithValue }) => {
    try {
      const response = await postRequest("/workflows", data);
      if (!response.success) throw new Error(response.error);
      const fetchParams = getCurrentFetchParams(getState() as RootState);
      await dispatch(
        fetchWorkflow({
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

export const updateWorkflow = createAsyncThunk(
  "workflows/editWorkflow",
  async (data: any, { dispatch, getState, rejectWithValue }) => {
    try {
      const { id, ...payload } = data;
      const response = await putRequest(`/workflows/${data.id}`, payload);
      if (!response.success) throw new Error(response.error);
      const fetchParams = getCurrentFetchParams(getState() as RootState);
      await dispatch(
        fetchWorkflow({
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

export const fetchWorkflowDetails = createAsyncThunk(
  "workflows/fetchWorkflowDetails",
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await getRequest(`/workflows/${id}`);
      if (!response.success) throw new Error(response.error);
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error instanceof Error ? error.message : "An unknown error occurred"
      );
    }
  }
);

const workflowsSlice = createSlice({
  name: "workflows",
  initialState,
  reducers: {
    setWorkflowsSearchQuery: (state, action: PayloadAction<string>) => {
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
      .addCase(fetchWorkflow.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchWorkflow.fulfilled, (state, action) => {
        state.loading = false;
        state.workflows = action.payload.data;
        state.paginationInfo = action.payload.pagination;
      })
      .addCase(fetchWorkflow.rejected, (state, action) => {
        state.loading = false;
        state.error = (action.payload as string) || "Failed to fetch Workflows";
      })

      .addCase(addWorkflow.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(addWorkflow.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(addWorkflow.rejected, (state, action) => {
        state.loading = false;
        state.error = (action.payload as string) || "Failed to add Workflow";
      })

      .addCase(updateWorkflow.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateWorkflow.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(updateWorkflow.rejected, (state, action) => {
        state.loading = false;
        state.error = (action.payload as string) || "Failed to update workflow";
      })
      .addCase(fetchWorkflowDetails.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchWorkflowDetails.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(fetchWorkflowDetails.rejected, (state, action) => {
        state.loading = false;
        state.error =
          (action.payload as string) || "Failed to fetch workflow details";
      });
  },
});

export const { setWorkflowsSearchQuery } = workflowsSlice.actions;
export default workflowsSlice.reducer;
