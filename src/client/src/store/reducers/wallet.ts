import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import { WalletService } from '@services';
import { WalletData, WalletState, Network } from '@models';

const initialState: WalletState = {
  isConnected: false,
  isMetamaskInstalled: true,
  isMetamaskInstalledClicked: false,
  isWhitelisted: false,
  networks: [] as Network[],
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

const updateMetamaskStatus = (state: WalletState, action: PayloadAction<boolean>) => {
  state.isMetamaskInstalled = action.payload;
};

const updateMetamaskInstallClickedStatus = (state: WalletState, action: PayloadAction<boolean>) => {
  state.isMetamaskInstalledClicked = action.payload;
};

const updateNetworksList = (state: WalletState, action: PayloadAction<Network[]>) => {
  state.networks = action.payload;
};

const updateWCandidateState = (state: WalletState, action: PayloadAction<boolean>) => {
  state.isWhitelisted = action.payload;
};

export const walletSlice = createSlice({
  name: 'wallet',
  initialState,
  reducers: {
    resetAddress: reset,
    updateNetworks: updateNetworksList,
    updateMTMStatus: updateMetamaskStatus,
    updateMTMInstallClickedStatus: updateMetamaskInstallClickedStatus,
    updateWhitelistingCandidateState: updateWCandidateState,
  },
  extraReducers(builder) {
    builder
      .addCase(fetchWalletData.pending, (state) => {
        state.isMetamaskInstalled = true;
        state.status = 'pending';
      })
      .addCase(fetchWalletData.fulfilled, (state, action) => {
        state.isMetamaskInstalled = true;
        state.address = action.payload.address;
        state.shortAddress = WalletService.getShortAddress(action.payload.address);
        state.status = 'fulfilled';
        state.isConnected = !!action.payload.address;
        state.network = action.payload.network;
      })
      .addCase(fetchWalletData.rejected, (state) => {
        state.isMetamaskInstalled = false;
        reset(state);
      });
  },
});

export const {
  resetAddress,
  updateNetworks,
  updateMTMStatus,
  updateMTMInstallClickedStatus,
  updateWhitelistingCandidateState,
} = walletSlice.actions;

export default walletSlice.reducer;
