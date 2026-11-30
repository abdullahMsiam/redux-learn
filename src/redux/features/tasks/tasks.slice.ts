import { createSlice } from "@reduxjs/toolkit";
import type { TInitialState } from "./tasks.type";

const initialState: TInitialState = [];

const taskSlice = createSlice({
  name: "task",
  initialState,
  reducers: {
    addTask: (state, action) => {
      state.push(action.payload);
    },
  },
});

export const { addTask } = taskSlice.actions;

export default taskSlice.reducer;
