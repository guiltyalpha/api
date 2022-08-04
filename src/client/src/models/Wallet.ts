import { LoadingStatus } from '@models/Loading';

export interface WalletState {
  isConnected: boolean
  isMetamaskInstalled: boolean
  isMetamaskInstalledClicked: boolean
  isWhitelisted: boolean
  networks: Network[]
  address: string
  shortAddress: string
  status: LoadingStatus
  network: NetworkData
}

export interface NetworkData {
  chainId: number | null
  ensAddress?: string
  name: string
}

export interface WalletData {
  address: string
  network: NetworkData
}

export interface WalletTokenData {
  status?: LoadingStatus;
  balance: number;
  isTokenApproved: boolean;
  decimals: number;
}

export interface WalletTokenParams {
  projectCurrencyAbi: any
  projectCurrencyAddress: string
  projectAddress: string
  projectChainId: number
  amount: number
}

export interface SaleData {
  isTheSameDate: boolean
  startSale: string
  endSale: string
  isSalePeriod: boolean
}

export interface ProjectSale {
  id: number;
  totalSupply: number;
  headImage: string;
  hardCap: number | null;
  minAllocation: number;
  maxAllocation: number;
  pricePerToken: number;
  hideAllocation: boolean;
  hideProgress: boolean;
  precision: number;
  fulfilledAllocation: number;
}

export type NetworkChangeStatus = 'initial' | 'changed' | 'rejected';

export interface Network {
  chainId: number;
  blockExplorer: string;
  currencySymbol: string;
  icon: string;
  networkName: string;
  rpcUrl: string;
}
