export interface ProjectCardParams {
  id: number;
  img: string;
  inProgress: boolean;
  projectName: string;
  projectDescription: string;
  saleDate: string;
  goal: string;
}

export interface ProjectApiData {
  accessType: string;
  avatar: string;
  backgroundImage: string;
  creatorName: string;
  hardCap: string;
  id: number;
  maxAllocation: string;
  media: any;
  minAllocation: string;
  projectAddress: string;
  projectCurrency: string;
  projectDescription: string;
  projectEndAt: string;
  projectName: string;
  projectStartAt: string;
  projectType: string;
  raised: string;
  status: string;
  subscribeEndAt: string;
  subscribeStartAt: string;
  tierCondition: any;
  tokenAddress: string;
  tokenSymbol: string;
  totalSupply: number;
  vesting: string;
  visible: boolean;
}
