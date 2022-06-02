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
  isNft: boolean;
}

export interface AllocationsData {
  active: Array<Allocation>;
  finished: Array<Allocation>;
}
