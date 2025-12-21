import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export interface CaseTab {
  id: string;
  caseId: string;
  origin: string;
}

interface CaseTabsState {
  tabs: CaseTab[];
  activeTabId: string | null;
}

const LS_KEY = "caseTabsState";

function loadState(): CaseTabsState {
  try {
    const saved = localStorage.getItem(LS_KEY);
    if (!saved) return { tabs: [], activeTabId: null };
    return JSON.parse(saved);
  } catch {
    return { tabs: [], activeTabId: null };
  }
}

function saveState(state: CaseTabsState) {
  try {
    localStorage.setItem(LS_KEY, JSON.stringify(state));
  } catch {}
}

const initialState: CaseTabsState = loadState();

const caseTabsSlice = createSlice({
  name: "caseTabs",
  initialState,
  reducers: {
    openTab: (state, action: PayloadAction<CaseTab>) => {
      const exists = state.tabs.some((t) => t.id === action.payload.id);
      if (!exists) {
        state.tabs.push(action.payload);
      }
      state.activeTabId = action.payload.id;
      saveState(state);
    },

    closeTab: (state, action: PayloadAction<string>) => {
      const id = action.payload;
      state.tabs = state.tabs.filter((t) => t.id !== id);

      if (state.activeTabId === id) {
        state.activeTabId =
          state.tabs.length > 0 ? state.tabs[state.tabs.length - 1].id : null;
      }

      saveState(state);
    },

    switchTab: (state, action: PayloadAction<string>) => {
      state.activeTabId = action.payload;
      saveState(state);
    },

    clearAllTabs: (state) => {
      state.tabs = [];
      state.activeTabId = null;
      saveState(state);
    },
  },
});

export const { openTab, closeTab, switchTab, clearAllTabs } =
  caseTabsSlice.actions;

export default caseTabsSlice.reducer;
