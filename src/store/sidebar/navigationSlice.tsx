import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface NavigationState {
  mode: "normal" | "detail";
  detailTitle: string | null;
  parentRoute: string;
  parentTitle: string;
  activeView: number;
  masterListType: number;
  formName: string;
}

const initialState: NavigationState = {
  mode: "normal",
  detailTitle: null,
  parentRoute: "",
  parentTitle: "",
  activeView: 0,
  masterListType: 1,
  formName: "New Form",
};

export const navigationSlice = createSlice({
  name: "navigation",
  initialState,
  reducers: {
    setDetailView: (
      state,
      action: PayloadAction<{
        title: string;
        parentRoute: string;
        parentTitle: string;
      }>
    ) => {
      state.mode = "detail";
      state.detailTitle = action.payload.title;
      state.parentRoute = action.payload.parentRoute;
      state.parentTitle = action.payload.parentTitle;
    },
    resetToNormal: (state) => {
      state.mode = "normal";
      state.detailTitle = null;
      state.formName = "New Form";
    },
    setActiveView: (state, action: PayloadAction<number>) => {
      state.activeView = action.payload;
    },
    setMasterListType: (state, action: PayloadAction<number>) => {
      state.masterListType = action.payload;
    },
    setFormName: (state, action: PayloadAction<string>) => {
      state.formName = action.payload;
    },
  },
});

export const {
  setDetailView,
  resetToNormal,
  setActiveView,
  setMasterListType,
  setFormName,
} = navigationSlice.actions;
export default navigationSlice.reducer;
