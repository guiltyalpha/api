import { configureStore } from '@reduxjs/toolkit';
import wallet from './reducers/wallet';

export const store = configureStore({
  reducer: { wallet },
});

export type RootState = ReturnType<typeof store.getState>;
