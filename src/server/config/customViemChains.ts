import { defineChain } from 'viem';

export const whitebit = defineChain({
  id: 1875,
  name: 'WhiteBIT Network',
  nativeCurrency: {
    decimals: 18,
    name: 'WBT',
    symbol: 'WBT',
  },
  rpcUrls: {
    default: {
      http: ['https://rpc.whitebit.network'],
    },
  },
});
