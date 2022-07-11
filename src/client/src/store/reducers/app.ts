import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { AppState, TThemne } from '@models';

const initialState: AppState = {
  theme: 'dark',
  isMenuOpen: false,
};

const updateThemeValue = (state: AppState, action: PayloadAction<TThemne>) => {
  state.theme = action.payload;
};

const updateIsMenuOpenValue = (state: AppState, action: PayloadAction<boolean>) => {
  state.isMenuOpen = action.payload;
};

export const appSlice = createSlice({
  name: 'app',
  initialState,
  reducers: {
    updateTheme: updateThemeValue,
    updateIsMenuOpen: updateIsMenuOpenValue,
  },
});

export const {
  updateTheme,
  updateIsMenuOpen,
} = appSlice.actions;

export default appSlice.reducer;
