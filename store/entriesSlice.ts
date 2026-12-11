import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { InfoEntry, NewInfoEntry } from "../types";

interface EntriesState {
  items: InfoEntry[];
  loading: boolean;
  error: string | null;
}

const initialState: EntriesState = { items: [], loading: false, error: null };

const entriesSlice = createSlice({
  name: "entries",
  initialState,
  reducers: {
    fetchEntriesRequest: (s) => {
      s.loading = true;
      s.error = null;
    },
    fetchEntriesSuccess: (s, a: PayloadAction<InfoEntry[]>) => {
      s.loading = false;
      s.items = a.payload;
    },
    fetchEntriesFailure: (s, a: PayloadAction<string>) => {
      s.loading = false;
      s.error = a.payload;
    },

    addEntryRequest: (s, _a: PayloadAction<NewInfoEntry>) => {
      s.loading = true;
      s.error = null;
    },
    addEntrySuccess: (s, a: PayloadAction<InfoEntry>) => {
      s.loading = false;
      s.items.unshift(a.payload);
    },
    addEntryFailure: (s, a: PayloadAction<string>) => {
      s.loading = false;
      s.error = a.payload;
    },

    deleteEntryRequest: (s, _a: PayloadAction<string>) => {
      s.error = null;
    },
    deleteEntrySuccess: (s, a: PayloadAction<string>) => {
      s.items = s.items.filter((e) => e.id !== a.payload);
    },
    deleteEntryFailure: (s, a: PayloadAction<string>) => {
      s.error = a.payload;
    },
  },
});

export const {
  fetchEntriesRequest,
  fetchEntriesSuccess,
  fetchEntriesFailure,
  addEntryRequest,
  addEntrySuccess,
  addEntryFailure,
  deleteEntryRequest,
  deleteEntrySuccess,
  deleteEntryFailure,
} = entriesSlice.actions;

export default entriesSlice.reducer;
