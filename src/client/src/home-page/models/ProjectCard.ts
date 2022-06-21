export interface INetwork {
  networkName: string
  icon: string
}

export interface ProjectCardParams {
  id: number
  linkTitle: string
  img: string
  status: string
  projectName: string
  saleDate: string
  raise: string
  network?: INetwork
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
}
