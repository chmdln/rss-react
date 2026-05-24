import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

type Person = {
  name: string;
};

type MovieDetails = {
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
  clearedAt: number;
};

const initialState: SelectedItemsState = {
  items: [],
  pendingCount: 0,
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
        state.pendingCount = 0;
      }
    },
    clearAll(state) {
      state.items = [];
      state.pendingCount = 0;
      state.clearedAt = Date.now();
    },
    incrementPending(state) {
      state.pendingCount += 1;
    },
    decrementPending(state) {
      state.pendingCount = Math.max(0, state.pendingCount - 1);
    },
  },
});

export const { toggleItem, clearAll, incrementPending, decrementPending } =
  selectedItemsSlice.actions;
export default selectedItemsSlice.reducer;
