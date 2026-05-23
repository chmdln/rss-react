import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

type Movie = {
  uid: string;
  title: string;
  mainDirector: { name: string };
  usReleaseDate: string;
};

type SelectedItemsState = {
  items: Movie[];
};

const initialState: SelectedItemsState = {
  items: [],
};

const selectedItemsSlice = createSlice({
  name: 'selectedItems',
  initialState,
  reducers: {
    toggleItem(state, action: PayloadAction<Movie>) {
      const exists = state.items.find((m) => m.uid === action.payload.uid);
      if (exists) {
        state.items = state.items.filter((m) => m.uid !== action.payload.uid);
      } else {
        state.items.push(action.payload);
      }
    },
    clearAll(state) {
      state.items = [];
    },
  },
});

export const { toggleItem, clearAll } = selectedItemsSlice.actions;
export default selectedItemsSlice.reducer;