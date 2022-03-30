export interface NetworkData {
  chainId: number | null;
  ensAddress?: string;
  name: string;
}

export interface WalletData {
  address: string;
  balance: string;
  network: NetworkData;
}
