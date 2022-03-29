import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { WalletService } from '@shared/services';
import { LoadingStatus, WalletData } from '@shared/models';

interface WalletState {
  isConnected: boolean;
  address: string;
  balance: string;
  status: LoadingStatus;
}

const initialState: WalletState = {
  isConnected: false,
  address: '',
  balance: '',
  status: 'idle',
};

export const fetchPosts = createAsyncThunk('wallet/fetchWalletData', async (): Promise<WalletData> => {
  return WalletService.getData();
});

const reset = (state: WalletState) => {
  state.address = '';
  state.balance = '';
  state.status = 'idle';
  state.isConnected = false;
};

export const walletSlice = createSlice({
  name: 'wallet',
  initialState,
  reducers: {
    resetAddress: reset,
  },
  extraReducers(builder) {
    builder
      .addCase(fetchPosts.pending, (state) => {
        state.status = 'pending';
      })
      .addCase(fetchPosts.fulfilled, (state, action) => {
        state.address = WalletService.getShortAddress(action.payload.address);
        state.balance = action.payload.balance;
        state.status = 'fulfilled';
        state.isConnected = !!action.payload.address;
      })
      .addCase(fetchPosts.rejected, reset);
  },
});

export const { resetAddress } = walletSlice.actions;

export default walletSlice.reducer;
