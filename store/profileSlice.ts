import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { StudentProfile } from "../types";

interface ProfileState {
  data: StudentProfile | null;
  loading: boolean;
  error: string | null;
}

const initialState: ProfileState = { data: null, loading: false, error: null };

const profileSlice = createSlice({
  name: "profile",
  initialState,
  reducers: {
    fetchProfileRequest: (s) => {
      s.loading = true;
      s.error = null;
    },
    fetchProfileSuccess: (s, a: PayloadAction<StudentProfile | null>) => {
      s.loading = false;
      s.data = a.payload;
    },
    fetchProfileFailure: (s, a: PayloadAction<string>) => {
      s.loading = false;
      s.error = a.payload;
    },

    saveProfileRequest: (s, _a: PayloadAction<StudentProfile>) => {
      s.loading = true;
      s.error = null;
    },
    saveProfileSuccess: (s, a: PayloadAction<StudentProfile>) => {
      s.loading = false;
      s.data = a.payload;
    },
    saveProfileFailure: (s, a: PayloadAction<string>) => {
      s.loading = false;
      s.error = a.payload;
    },

    deleteProfileRequest: (s) => {
      s.loading = true;
      s.error = null;
    },
    deleteProfileSuccess: (s) => {
      s.loading = false;
      s.data = null;
    },
    deleteProfileFailure: (s, a: PayloadAction<string>) => {
      s.loading = false;
      s.error = a.payload;
    },
  },
});

export const {
  fetchProfileRequest,
  fetchProfileSuccess,
  fetchProfileFailure,
  saveProfileRequest,
  saveProfileSuccess,
  saveProfileFailure,
  deleteProfileRequest,
  deleteProfileSuccess,
  deleteProfileFailure,
} = profileSlice.actions;

export default profileSlice.reducer;
