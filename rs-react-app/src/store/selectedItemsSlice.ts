import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

type Person = {
  name: string;
};

export type MovieDetails = {
  uid: string;
  title: string;
  mainDirector: Person;
  usReleaseDate: string;
  screenplayAuthors: Person[];
  storyAuthors: Person[];
  directors: Person[];
  producers: Person[];
  performers: Person[];
  characters: Person[];
  detailsUrl: string;
};

type SelectedItemsState = {
  items: MovieDetails[];
  pendingCount: number;
  pendingUids: string[];
  clearedAt: number;
};

const initialState: SelectedItemsState = {
  items: [],
  pendingCount: 0,
  pendingUids: [],
  clearedAt: 0,
};

const selectedItemsSlice = createSlice({
  name: 'selectedItems',
  initialState,
  reducers: {
    toggleItem(state, action: PayloadAction<MovieDetails>) {
      const exists = state.items.find((m) => m.uid === action.payload.uid);
      if (exists) {
        state.items = state.items.filter((m) => m.uid !== action.payload.uid);
      } else {
        state.items.push(action.payload);
        state.pendingUids = state.pendingUids.filter((uid) => uid !== action.payload.uid);
        state.pendingCount = 0;
      }
    },
    clearAll(state) {
      state.items = [];
      state.pendingCount = 0;
      state.pendingUids = [];
      state.clearedAt = Date.now();
    },
    addPendingUid(state, action: PayloadAction<string>) {
      state.pendingUids.push(action.payload);
      state.pendingCount += 1;
    },
    removePendingUid(state, action: PayloadAction<string>) {
      state.pendingUids = state.pendingUids.filter((uid) => uid !== action.payload);
      state.pendingCount = Math.max(0, state.pendingCount - 1);
    },
  },
});

export const { toggleItem, clearAll, addPendingUid, removePendingUid } = selectedItemsSlice.actions;
export default selectedItemsSlice.reducer;