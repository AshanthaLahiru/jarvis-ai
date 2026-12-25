import { createSlice } from "@reduxjs/toolkit";

export interface JarvisState {
  viewMode: "COLLAPSED" | "EXPANDED";
}

const initialState: JarvisState = { viewMode: "COLLAPSED" };

const jarvisSlice = createSlice({
  name: "jarvis",
  initialState,
  reducers: {
    toggleView(state) {
      state.viewMode = state.viewMode === "COLLAPSED" ? "EXPANDED" : "COLLAPSED";
    }
  }
});

export const jarvisActions = jarvisSlice.actions;
export default jarvisSlice.reducer;
