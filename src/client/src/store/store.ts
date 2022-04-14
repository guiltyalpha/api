import { configureStore } from '@reduxjs/toolkit';
import wallet from './reducers/wallet';
import allowance from './reducers/allowance';

export const store = configureStore({
  reducer: {
    wallet,
    allowance,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
