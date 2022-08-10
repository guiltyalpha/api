import { configureStore } from '@reduxjs/toolkit';
import app from './reducers/app';
import wallet from './reducers/wallet';

export const store = configureStore({
  reducer: {
    app,
    wallet,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
