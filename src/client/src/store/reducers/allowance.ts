import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { WalletService } from '@shared/services';
import { WalletTokenData, WalletTokenParams } from '@shared/models';

const initialState: WalletTokenData = {
  status: 'idle',
  balance: 0,
  isTokenApproved: false,
};

export const checkTokenAllowance = createAsyncThunk(
  'allowance/checkTokenAllowance',
  async ({ projectCurrencyAbi, projectCurrencyAddress, projectAddress, projectChainId }: WalletTokenParams): Promise<WalletTokenData> => {
    return await WalletService.checkAllowance(projectCurrencyAbi, projectCurrencyAddress, projectAddress, projectChainId);
  },
);

export const approveToken = createAsyncThunk(
  'allowance/approveToken',
  async ({ projectCurrencyAbi, projectCurrencyAddress, projectAddress, projectChainId }: WalletTokenParams): Promise<boolean> => {
    return await WalletService.approveToken(projectCurrencyAbi, projectCurrencyAddress, projectAddress, projectChainId);
  },
);

export const allowanceSlice = createSlice({
  name: 'allowance',
  initialState,
  reducers: {},
  extraReducers(builder) {
    builder
      .addCase(checkTokenAllowance.pending, (state) => {
        state.status = 'pending';
      })
      .addCase(checkTokenAllowance.fulfilled, (state, action) => {
        state.status = 'fulfilled';
        state.balance = action.payload.balance;
        state.isTokenApproved = action.payload.isTokenApproved;
      })
      .addCase(checkTokenAllowance.rejected, (state) => {
        state.status = 'idle';
        state.balance = 0;
        state.isTokenApproved = false;
      })
      .addCase(approveToken.pending, (state) => {
        state.status = 'pending';
      })
      .addCase(approveToken.fulfilled, (state, action) => {
        state.status = 'fulfilled';
        console.log('approveToken.fulfilled', action.payload);
        state.isTokenApproved = action.payload;
      })
      .addCase(approveToken.rejected, (state) => {
        state.status = 'idle';
        state.isTokenApproved = false;
      });
  },
});

export default allowanceSlice.reducer;
