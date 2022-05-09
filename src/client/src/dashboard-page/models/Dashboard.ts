export interface Allocation {
  availableClaim: number;
  boughtAllocation: number;
  claimedAllocation: number;
  pricePerToken: number;
  nextClaimDate: string;
  previewImage: string;
  projectAddress: string;
  projectCurrency: string;
  projectName: string;
  saleId: string;
  tokenSymbol: string;
}

export interface AllocationsData {
  active: Array<Allocation>;
  finished: Array<Allocation>;
}

export interface Network {
  chainId: number;
  blockExplorer: string;
  currencySymbol: string;
  icon: string;
  networkName: string;
  rpcUrl: string;
}
