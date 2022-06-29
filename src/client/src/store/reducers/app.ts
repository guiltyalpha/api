import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { AppState, TThemne } from '@models';

const initialState: AppState = {
  theme: 'dark',
};

const updateThemeValue = (state: AppState, action: PayloadAction<TThemne>) => {
  state.theme = action.payload;
};

export const appSlice = createSlice({
  name: 'app',
  initialState,
  reducers: {
    updateTheme: updateThemeValue
  },
});

export const {
  updateTheme,
} = appSlice.actions;

export default appSlice.reducer;
