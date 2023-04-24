export function computeMoralisChain(chainId) {
  switch (chainId) {
    case 1:
      return 'eth';
    case 3:
      return 'ropsten';
    case 4:
      return 'rinkeby';
    case 5:
      return 'goerli';
    case 42:
      return 'kovan';
    case 56:
      return 'bsc';
    case 137:
      return 'matic';
    case 250:
      return 'fantom';
    case 42161:
      return 'arbitrum';
    case 43114:
      return 'avalanche';
    case 80001:
      return 'mumbai';
    default:
      throw new Error(`Unsupported chain ID: ${chainId}`);
  }
}
