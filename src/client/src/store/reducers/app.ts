import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { AppState, TThemne } from '@models';

const initialState: AppState = {
  theme: 'dark',
  isMenuOpen: false,
  isBunnerClosed: false,
};

const updateThemeValue = (state: AppState, action: PayloadAction<TThemne>) => {
  state.theme = action.payload;
};

const updateIsMenuOpenValue = (state: AppState, action: PayloadAction<boolean>) => {
  state.isMenuOpen = action.payload;
};

const updateIsBunnerClosedValue = (state: AppState, action: PayloadAction<boolean>) => {
  state.isBunnerClosed = action.payload;
};

export const appSlice = createSlice({
  name: 'app',
  initialState,
  reducers: {
    updateTheme: updateThemeValue,
    updateIsMenuOpen: updateIsMenuOpenValue,
    updateIsBunnerClosed: updateIsBunnerClosedValue,
  },
});

export const {
  updateTheme,
  updateIsMenuOpen,
  updateIsBunnerClosed,
} = appSlice.actions;

export default appSlice.reducer;
