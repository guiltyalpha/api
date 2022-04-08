import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { WalletService } from '@shared/services';
import { WalletData, WalletState } from '@shared/models';

const initialState: WalletState = {
  isConnected: false,
  address: '',
  shortAddress: '',
  status: 'idle',
  network: {
    chainId: null,
    name: '',
    ensAddress: '',
  },
};

export const fetchWalletData = createAsyncThunk<WalletData>(
  'wallet/fetchWalletData',
  async (): Promise<WalletData> => {
    return await WalletService.getData();
  },
);

const reset = (state: WalletState) => {
  state.address = '';
  state.shortAddress = '';
  state.status = 'idle';
  state.isConnected = false;
  state.network = {
    chainId: null,
    name: '',
    ensAddress: '',
  };
};

export const walletSlice = createSlice({
  name: 'wallet',
  initialState,
  reducers: {
    resetAddress: reset,
  },
  extraReducers(builder) {
    builder
      .addCase(fetchWalletData.pending, (state) => {
        state.status = 'pending';
      })
      .addCase(fetchWalletData.fulfilled, (state, action) => {
        state.address = action.payload.address;
        state.shortAddress = WalletService.getShortAddress(action.payload.address);
        state.status = 'fulfilled';
        state.isConnected = !!action.payload.address;
        state.network = action.payload.network;
      })
      .addCase(fetchWalletData.rejected, reset);
  },
});

export const { resetAddress } = walletSlice.actions;

export default walletSlice.reducer;
