import { GetProject } from "@common/interfaces";
import { WalletData, WalletTokenData } from "@models";
import * as ethers from 'ethers';

export interface SignatureData {
  gasLimit: number
  gasPrice: number
  transactionData: string
  transactionToken: string
}

export interface IProjectData {
  project: GetProject
  projectCurrencyAbi: any
  contract: ethers.ethers.Contract
  allowance: number
}

export interface IMarkdown {
  md: string
  bucket: string
}

export interface ICheckButtonState {
  walletData: WalletData
  tokenData: WalletTokenData
}
