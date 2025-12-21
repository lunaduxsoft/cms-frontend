import { getSubhost } from "@/utils/api-functions";
import BASE_URL from "@/utils/config";
import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";

export interface ReportingManager {
  id: string;
  first_name: string;
  middle_name: string | null;
  last_name: string;
}

export interface UserGroup {
  id: string;
  name: string;
}

export interface UserRole {
  id: string;
  name: string;
}

export interface User {
  id: string;
  employee_id: string;
  first_name: string;
  middle_name: string | null;
  last_name: string;
  email_id: string;
  mobile_number: string;
  designation: string;
  reference_id: string | null;
  reporting_manager: ReportingManager | null;
  is_active: boolean;
  groups: UserGroup[];
  roles: UserRole[];
  created_at: string;
  updated_at: string;
}
interface AuthState {
  user: User | null;
  permissions: string[] | null;
  loading: boolean;
  error: string | null;
}

const initialState: AuthState = {
  user: null,
  permissions: null,
  loading: false,
  error: null,
};

export const fetchUser = createAsyncThunk<User>(
  "auth/fetchUser",
  async (_, { rejectWithValue }) => {
    try {
      console.log("getSubhost():", getSubhost());
      // const headers = {
      //   "Content-Type": "application/json",

      //   subhost: getSubhost(),
      // };

      // const response = await fetch(`${BASE_URL}/my-profile`, {
      //   method: "GET",
      //   headers,
      //   credentials: "include",
      // });
      const response = await fetch(`${BASE_URL}/my-profile`, {
        method: "GET",
        headers: { subhost: "hexa" },
        credentials: "include", // must include cookies
      });

      if (!response.ok) throw new Error("User not found or session expired");

      const json = await response.json();

      if (!json.data) throw new Error("Invalid user data received");

      return json.data;
    } catch (error: any) {
      return rejectWithValue(error.message || "Failed to fetch user");
    }
  }
);

export const fetchPermissions = createAsyncThunk<string[]>(
  "auth/fetchPermissions",
  async (_, { rejectWithValue }) => {
    try {
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
        subhost: getSubhost(),
      };
      const response = await fetch(`${BASE_URL}/me/permissions`, {
        method: "GET",
        headers,
        credentials: "include",
      });
      if (!response.ok) {
        throw new Error("Failed to fetch permissions");
      }
      const jsonResponse = await response.json();
      if (!jsonResponse.data || !jsonResponse.data.permissions) {
        throw new Error("Invalid permissions data received");
      }
      return jsonResponse.data.permissions;
    } catch (error: any) {
      return rejectWithValue(error.message || "Failed to fetch permissions");
    }
  }
);

export const serverLogout = createAsyncThunk(
  "auth/serverLogout",
  async (_, { rejectWithValue }) => {
    try {
      const response = await fetch(`${BASE_URL}/authentication/log-out`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          subhost: getSubhost(),
        },
      });

      if (!response.ok) throw new Error("Failed to logout");

      return true;
    } catch (error: any) {
      return rejectWithValue(error.message || "Logout failed");
    }
  }
);

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    logout: (state) => {
      state.user = null;
      state.permissions = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchUser.fulfilled, (state, action: PayloadAction<User>) => {
        state.loading = false;
        state.user = action.payload;
      })
      .addCase(fetchUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || "Failed to fetch user";
        state.user = null;
      })
      .addCase(fetchPermissions.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        fetchPermissions.fulfilled,
        (state, action: PayloadAction<string[]>) => {
          state.loading = false;
          state.permissions = action.payload;
        }
      )
      .addCase(fetchPermissions.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || "Failed to fetch permissions";
        state.permissions = null;
      })
      .addCase(serverLogout.fulfilled, (state) => {
        state.user = null;
        state.permissions = null;
      });
  },
});
export const { logout } = authSlice.actions;
export default authSlice.reducer;
