// import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';

// import { WalletService } from '@services';
// import { WalletTokenData, WalletTokenParams } from '@models';

// const initialState: WalletTokenData = {
//   status: 'idle',
//   balance: 0,
//   isTokenApproved: false,
//   decimals: null,
// };

// export const checkTokenAllowance = createAsyncThunk(
//   'allowance/checkTokenAllowance',
//   async ({ projectCurrencyAbi, projectCurrencyAddress, projectAddress, projectChainId, amount }: WalletTokenParams): Promise<WalletTokenData> => {
//     return await WalletService.checkAllowance(projectCurrencyAbi, projectCurrencyAddress, projectAddress, projectChainId, amount);
//   },
// );

// export const approveToken = createAsyncThunk(
//   'allowance/approveToken',
//   async ({ projectCurrencyAbi, projectCurrencyAddress, projectAddress, projectChainId, amount }: WalletTokenParams): Promise<string> => {
//     return await WalletService.approveToken(projectCurrencyAbi, projectCurrencyAddress, projectAddress, projectChainId, amount);
//   },
// );

// const reset = (state: any) => {
//   state.status = 'idle';
//   state.balance = 0;
//   state.isTokenApproved = false;
// };

// export const allowanceSlice = createSlice({
//   name: 'allowance',
//   initialState,
//   reducers: {
//     resetTokenInfo: reset,
//   },
//   extraReducers(builder) {
//     builder
//       .addCase(checkTokenAllowance.pending, (state) => {
//         state.status = 'pending';
//       })
//       .addCase(checkTokenAllowance.fulfilled, (state, action) => {
//         state.status = 'fulfilled';
//         state.balance = action.payload.balance;
//         state.isTokenApproved = action.payload.isTokenApproved;
//         state.decimals = action.payload.decimals;
//       })
//       .addCase(checkTokenAllowance.rejected, reset)
//       .addCase(approveToken.pending, (state) => {
//         state.status = 'pending';
//       })
//       .addCase(approveToken.fulfilled, (state, action) => {
//         state.status = 'fulfilled';
//         state.isTokenApproved = !!action.payload;
//         state.decimals = null;
//       })
//       .addCase(approveToken.rejected, (state) => {
//         state.status = 'idle';
//         state.isTokenApproved = false;
//         state.decimals = null;
//       });
//   },
// });

// export const { resetTokenInfo } = allowanceSlice.actions;

// export default allowanceSlice.reducer;
