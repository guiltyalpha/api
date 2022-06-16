import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { AppState, TThemne } from '@shared/models';

const initialState: AppState = {
  isPageLoaded: true,
  theme: 'light',
};

const updateIsPageLoaded = (state: AppState, action: PayloadAction<boolean>) => {
  state.isPageLoaded = action.payload;
};

const updateThemeValue = (state: AppState, action: PayloadAction<TThemne>) => {
  state.theme = action.payload;
};

export const appSlice = createSlice({
  name: 'app',
  initialState,
  reducers: {
    updatePageLoaded: updateIsPageLoaded,
    updateTheme: updateThemeValue
  },
});

export const {
  updatePageLoaded,
  updateTheme,
} = appSlice.actions;

export default appSlice.reducer;
