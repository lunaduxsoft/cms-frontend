import { createSlice, PayloadAction } from "@reduxjs/toolkit";

const getInitialView = (): number => {
  if (
    typeof window !== "undefined" &&
    window.location.pathname.includes("workspace-settings")
  ) {
    return 1;
  }
  return 0;
};

const initialState = {
  view: getInitialView(),
  isCollapsed: false,
  isOpen: false,
  caseListOrigin: null as string | null,
};

const sidebarSlice = createSlice({
  name: "sidebar",
  initialState,
  reducers: {
    setCollapsed(state, action: PayloadAction<boolean>) {
      state.isCollapsed = action.payload;
    },
    toggleCollapsed(state) {
      state.isCollapsed = !state.isCollapsed;
    },
    setOpen(state, action: PayloadAction<boolean>) {
      state.isOpen = action.payload;
    },
    toggleOpen(state) {
      state.isOpen = !state.isOpen;
    },
    setView: (state, action) => {
      state.view = action.payload;
    },
    setCaseListOrigin(state, action: PayloadAction<string | null>) {
      state.caseListOrigin = action.payload;
    },
  },
});

export const {
  setCollapsed,
  toggleCollapsed,
  setOpen,
  toggleOpen,
  setView,
  setCaseListOrigin,
} = sidebarSlice.actions;

export default sidebarSlice.reducer;
