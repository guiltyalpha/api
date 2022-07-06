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
  isNFT: boolean;
}

export interface IProject {
  projectId: number
  projectName: string
  projectNetwork: string
  projectStartAt: string
  projectEndAt: string
  status: string
  linkTitle: string
}

export interface AllocationsData {
  active: Allocation[]
  finished: Allocation[]
  list: IProject[]
}

export interface IStatusAllocation {
  value: number
  name: 'Active' | 'Completed'
  type: 'active' | 'finished'
}

export interface IClaimedAllocation {
  saleId: number
  wallet: string
}
