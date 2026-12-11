import { all, call, put, takeLatest } from "redux-saga/effects";
import { ensureSession } from "../lib/supabase";
import { entriesApi } from "../services/api/entriesApi";
import { profileApi } from "../services/api/profileApi";
import { asyncStorageService } from "../services/data/asyncStorageService";
import { InfoEntry, StudentProfile } from "../types";
import {
    addEntryFailure,
    addEntryRequest,
    addEntrySuccess,
    deleteEntryFailure,
    deleteEntryRequest,
    deleteEntrySuccess,
    fetchEntriesFailure,
    fetchEntriesRequest,
    fetchEntriesSuccess,
} from "./entriesSlice";
import {
    deleteProfileFailure,
    deleteProfileRequest,
    deleteProfileSuccess,
    fetchProfileFailure,
    fetchProfileRequest,
    fetchProfileSuccess,
    saveProfileFailure,
    saveProfileRequest,
    saveProfileSuccess,
} from "./profileSlice";

/**
 * SAGAS: the side-effect layer.
 * A component dispatches a Request action. A saga catches it, calls the
 * Service (Supabase), then dispatches Success or Failure for the
 * reducer to store. Components never call Supabase directly.
 */

const errMsg = (e: unknown) =>
  e instanceof Error ? e.message : "Something went wrong";

// ---------- Profile ----------

function* fetchProfileSaga() {
  try {
    yield call(ensureSession); // make sure an anonymous session exists
    const profile: StudentProfile | null = yield call(profileApi.fetch);
    if (profile) yield call(asyncStorageService.saveProfile, profile); // refresh local cache
    yield put(fetchProfileSuccess(profile));
  } catch (e) {
    // Offline or Supabase error: fall back to the AsyncStorage cache
    const cached: StudentProfile | null = yield call(
      asyncStorageService.getProfile,
    );
    if (cached) yield put(fetchProfileSuccess(cached));
    else yield put(fetchProfileFailure(errMsg(e)));
  }
}

function* saveProfileSaga(action: ReturnType<typeof saveProfileRequest>) {
  try {
    yield call(ensureSession);
    const saved: StudentProfile = yield call(profileApi.save, action.payload);
    yield call(asyncStorageService.saveProfile, saved);
    yield put(saveProfileSuccess(saved));
  } catch (e) {
    yield put(saveProfileFailure(errMsg(e)));
  }
}

function* deleteProfileSaga() {
  try {
    yield call(ensureSession);
    yield call(profileApi.remove);
    yield call(asyncStorageService.deleteProfile);
    yield put(deleteProfileSuccess());
  } catch (e) {
    yield put(deleteProfileFailure(errMsg(e)));
  }
}

// ---------- Info entries ----------

function* fetchEntriesSaga() {
  try {
    yield call(ensureSession);
    const items: InfoEntry[] = yield call(entriesApi.list);
    yield put(fetchEntriesSuccess(items));
  } catch (e) {
    yield put(fetchEntriesFailure(errMsg(e)));
  }
}

function* addEntrySaga(action: ReturnType<typeof addEntryRequest>) {
  try {
    yield call(ensureSession);
    const created: InfoEntry = yield call(entriesApi.add, action.payload);
    yield put(addEntrySuccess(created));
  } catch (e) {
    yield put(addEntryFailure(errMsg(e)));
  }
}

function* deleteEntrySaga(action: ReturnType<typeof deleteEntryRequest>) {
  try {
    yield call(ensureSession);
    yield call(entriesApi.remove, action.payload);
    yield put(deleteEntrySuccess(action.payload));
  } catch (e) {
    yield put(deleteEntryFailure(errMsg(e)));
  }
}

// ---------- Root ----------

export default function* rootSaga() {
  yield all([
    takeLatest(fetchProfileRequest.type, fetchProfileSaga),
    takeLatest(saveProfileRequest.type, saveProfileSaga),
    takeLatest(deleteProfileRequest.type, deleteProfileSaga),
    takeLatest(fetchEntriesRequest.type, fetchEntriesSaga),
    takeLatest(addEntryRequest.type, addEntrySaga),
    takeLatest(deleteEntryRequest.type, deleteEntrySaga),
  ]);
}
