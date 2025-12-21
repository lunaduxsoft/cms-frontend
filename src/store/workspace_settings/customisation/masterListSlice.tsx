import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import {
  getRequest,
  postRequest,
  putRequest,
  deleteRequest,
  patchRequest,
} from "@/utils/api-functions";
import { MasterKey, PaginationInfo } from "@/data/interfaces/shared.interface";
import { RootState } from "@/store/store";

interface MasterState {
  data: Record<MasterKey, any[]>;
  paginationInfo: Record<MasterKey, PaginationInfo | null>;
  searchQueries: Record<MasterKey, string | null>;
  loading: boolean;
  error: string | null;
}

const initialSearchQueries: Record<MasterKey, string | null> = {
  Tags: null,
  Status: null,
  Priority: null,
  Impact: null,
  Region: null,
  Zone: null,
  Territory: null,
  State: null,
  City: null,
  Branch: null,
  Timezones: null,
  CaseStatus: null,
  InvestigationStatus: null,
  InvestigationType: null,
  InvestigationStage: null,
  IncidentCategorization: null,
  FraudNature: null,
  Fields: null,
  FormType: null,
  SubStatus: null,
  HolidayList: null,
};

const initialState: MasterState = {
  data: {
    Tags: [],
    Status: [],
    Priority: [],
    Impact: [],
    Region: [],
    Zone: [],
    Territory: [],
    State: [],
    City: [],
    Branch: [],
    Timezones: [],
    CaseStatus: [],
    InvestigationStatus: [],
    InvestigationType: [],
    InvestigationStage: [],
    IncidentCategorization: [],
    Fields: [],
    FormType: [],
    SubStatus: [],
    HoldidayList: [],
  },
  paginationInfo: {
    Tags: null,
    Status: null,
    Priority: null,
    Impact: null,
    Region: null,
    Zone: null,
    Territory: null,
    State: null,
    City: null,
    Branch: null,
    Timezones: null,
    CaseStatus: null,
    InvestigationStatus: null,
    InvestigationType: null,
    InvestigationStage: null,
    NoticeType: null,
    NoticeChannel: null,
    IncidentCategorization: null,
    Fields: null,
    FormType: null,
    SubStatus: null,
    HolidayList: null,
  },
  searchQueries: initialSearchQueries,
  loading: false,
  error: null,
};

const apiMap: Record<MasterKey, string> = {
  Tags: "/tag",
  Status: `/status`,
  Priority: `/priority`,
  Impact: `/impact`,
  Region: `/region`,
  Zone: `/zone`,
  Territory: `/territory`,
  State: `/state`,
  City: `/city`,
  Branch: `/branch`,
  Timezones: `/timezones`,
  CaseStatus: `/case-status`,
  InvestigationStatus: `/investigation-status`,
  InvestigationType: `/investigation-type`,
  InvestigationStage: `/investigation-stage`,
  NoticeType: `/notice-type`,
  NoticeChannel: `/notice-channel`,
  IncidentCategorization: `/incident-categorization`,
  Fields: `/field`,
  FormType: `/form-type`,
  SubStatus: `/sub-status`,
  HolidayList: `/holiday-list`,
};

interface FetchParams {
  key: MasterKey;
  page?: number;
  limit?: number;
  q?: string | null;
}

export const fetchMasterData = createAsyncThunk(
  "master/fetchMasterData",
  async (
    { key, page = 1, limit = 10, q }: FetchParams,
    { rejectWithValue, getState }
  ) => {
    try {
      const params = new URLSearchParams();
      params.append("page", String(page));
      params.append("limit", String(limit));
      const currentSearch =
        q ?? (getState() as RootState).masterList.searchQueries[key];
      if (currentSearch) {
        params.append("q", currentSearch);
      }

      const url = `${apiMap[key]}?${params.toString()}`;
      const response = await getRequest(url);

      if (!response.success) {
        throw new Error(response.error || "Request failed");
      }

      const responseData = response.data?.data || response.data || [];
      const paginationData =
        response.data?.paginationInfo || response.data?.pagination || null;

      return {
        key,
        data: responseData,
        pagination: paginationData,
        queryUsed: currentSearch,
      };
    } catch (error) {
      return rejectWithValue(
        error instanceof Error ? error.message : "Failed to fetch data"
      );
    }
  }
);

export const fetchMasterDataUnpaginated = createAsyncThunk(
  "master/fetchMasterDataUnpaginated",
  async ({ key }: { key: MasterKey }, { rejectWithValue }) => {
    try {
      const url = `${apiMap[key]}/dropdown/list`;
      const response = await getRequest(url);
      if (!response.success)
        throw new Error(response.error || "Request failed");
      const responseData = response.data?.data || response.data || [];
      return { key, data: responseData };
    } catch (error) {
      return rejectWithValue(
        error instanceof Error ? error.message : "Failed to fetch all data"
      );
    }
  }
);

export const fetchMasterDataById = createAsyncThunk(
  "master/fetchMasterDataById",
  async ({ key, id }: { key: MasterKey; id: string }, { rejectWithValue }) => {
    try {
      const url = `${apiMap[key]}/${id}`;
      const response = await getRequest(url);
      if (!response.success) {
        throw new Error(response.error || "Request failed");
      }
      return response.data?.data || response.data;
    } catch (error) {
      return rejectWithValue(
        error instanceof Error
          ? error.message
          : `Failed to fetch item with id ${id}`
      );
    }
  }
);

const getCurrentContextForKey = (state: RootState, key: MasterKey) => {
  const pagination = state.masterList.paginationInfo[key];
  const searchQuery = state.masterList.searchQueries[key];
  return {
    page: pagination?.currentPage ?? 1,
    limit: pagination?.limit ?? 10,
    q: searchQuery,
  };
};

export const addMasterData = createAsyncThunk(
  "master/addMasterData",
  async (
    { key, payload }: { key: MasterKey; payload: Record<string, any> },
    { dispatch, getState, rejectWithValue }
  ) => {
    try {
      const response = await postRequest(apiMap[key], payload);
      if (!response.success)
        throw new Error(response.error || "Request failed");
      const { page, limit, q } = getCurrentContextForKey(
        getState() as RootState,
        key
      );
      await dispatch(fetchMasterData({ key, page, limit, q }));
      return response.data || { message: "Item added successfully" };
    } catch (error) {
      return rejectWithValue(
        error instanceof Error ? error.message : "Failed to add item"
      );
    }
  }
);

export const updateMasterData = createAsyncThunk(
  "master/updateMasterData",
  async (
    {
      key,
      id,
      payload,
    }: { key: MasterKey; id: string; payload: Record<string, any> },
    { dispatch, getState, rejectWithValue }
  ) => {
    try {
      const response = await putRequest(`${apiMap[key]}/${id}`, payload);
      if (!response.success)
        throw new Error(response.error || "Request failed");
      const { page, limit, q } = getCurrentContextForKey(
        getState() as RootState,
        key
      );
      await dispatch(fetchMasterData({ key, page, limit, q }));
      return response.data || { message: "Item updated successfully" };
    } catch (error) {
      return rejectWithValue(
        error instanceof Error ? error.message : "Failed to update item"
      );
    }
  }
);

export const toggleMasterDataStatus = createAsyncThunk(
  "master/toggleMasterDataStatus",
  async (
    { key, id }: { key: MasterKey; id: string },
    { dispatch, getState, rejectWithValue }
  ) => {
    try {
      const endpoint = `${apiMap[key]}/toggle-status`;
      const payload = { ids: [id] };
      const response = await patchRequest(endpoint, payload);
      if (!response.success)
        throw new Error(response.error || "Request failed");
      const { page, limit, q } = getCurrentContextForKey(
        getState() as RootState,
        key
      );
      await dispatch(fetchMasterData({ key, page, limit, q }));
      return response.data || { message: "Status toggled successfully" };
    } catch (error) {
      return rejectWithValue(
        error instanceof Error ? error.message : "Failed to toggle status"
      );
    }
  }
);

export const deleteMasterData = createAsyncThunk(
  "master/deleteMasterData",
  async (
    { key, id }: { key: MasterKey; id: string },
    { dispatch, getState, rejectWithValue }
  ) => {
    try {
      const response = await deleteRequest(`${apiMap[key]}/${id}`);
      if (!response.success)
        throw new Error(response.error || "Request failed");
      const { page, limit, q } = getCurrentContextForKey(
        getState() as RootState,
        key
      );
      await dispatch(fetchMasterData({ key, page, limit, q }));
      return {
        ...(response.data || { message: "Item deleted successfully" }),
        id,
      };
    } catch (error) {
      return rejectWithValue(
        error instanceof Error ? error.message : "Failed to delete item"
      );
    }
  }
);

const masterListSlice = createSlice({
  name: "masterList",
  initialState,
  reducers: {
    setSearchQuery: (
      state,
      action: PayloadAction<{ key: MasterKey; query: string | null }>
    ) => {
      const { key, query } = action.payload;
      state.searchQueries[key] = query;
    },
    clearPagination: (state, action: PayloadAction<MasterKey>) => {
      state.paginationInfo[action.payload] = null;
    },
    clearSearchQuery: (state, action: PayloadAction<MasterKey>) => {
      state.searchQueries[action.payload] = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchMasterData.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchMasterData.fulfilled, (state, action) => {
        state.loading = false;
        const { key, data, pagination } = action.payload;
        state.data[key] = data;
        state.paginationInfo[key] = pagination;
      })
      .addCase(fetchMasterData.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      .addCase(fetchMasterDataUnpaginated.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchMasterDataUnpaginated.fulfilled, (state, action) => {
        state.loading = false;
        const { key, data } = action.payload;
        state.data[key] = data;
        state.paginationInfo[key] = null;
        state.searchQueries[key] = null;
      })
      .addCase(fetchMasterDataUnpaginated.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      .addCase(addMasterData.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(addMasterData.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(addMasterData.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(updateMasterData.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateMasterData.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(updateMasterData.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(toggleMasterDataStatus.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(toggleMasterDataStatus.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(toggleMasterDataStatus.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(deleteMasterData.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteMasterData.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(deleteMasterData.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { setSearchQuery, clearPagination, clearSearchQuery } =
  masterListSlice.actions;
export default masterListSlice.reducer;
