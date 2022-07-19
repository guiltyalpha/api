import { GetProject } from "@common/interfaces";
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
  isNFT: boolean
}

export interface IMarkdown {
  md: string
  bucket: string
}
