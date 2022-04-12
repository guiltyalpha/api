import { AbiItem } from 'web3-utils';
import Web3 from 'web3';

import { abi } from './abi';
import { projectCurrencyABI } from './projectCurrencyABI';
import { Project } from '../db/entity/Project';

export const callProjectContract = async <TContractMethod extends ContractMethod>(
  data: ContractEvent<TContractMethod>,
  type: 'call' | 'abi',
  node: string,
) => {
  const web3 = new Web3(node);

  const contract = new web3.eth.Contract(abi as AbiItem[], data.contract);

  if (type === 'abi') {
    const result = await contract.methods[data.method](...Object.values(data.params)).encodeABI();

    return result;
  }

  const result = await contract.methods[data.method](...Object.values(data.params)).call();

  return result;
};

export enum ContractMethod {
  getMessageHash = 'getMessageHash',
  newTokenSale = 'newTokenSale',
  participate = 'participate',
}

interface GetMessageHashData {
  $1investorWallet: string;
  $2amount: number;
  $3maxAmount: number;
  $4saleId: string;
}

// interface VerifyHashData {
//   $1mainAddress: string;
//   $2investorWallet: string;
//   $3amount: number;
//   $4price: number;
//   $5saleName: string;
//   $6signature: string;
// }

interface ParticipateHashData {
  $1amount: number;
  $2maxAmount: number;
  $3saleId: string;
  $4signature: string;
}

interface SetupProjectData {
  $1saleId: string;
  $2tokenAddress: string;
  $3stablecoin: string;
  $4tokenHolder: string;
  $5totalSupply: number;
  $6tokenPrice: number;
  $7startDate: number; //timestamp
  $8endDate: number; //timestamp
  $9claimPeriods: number[]; // [precent, timestamp, precent, pimestamp]
  $10IsNFT: boolean;
}

export type ContractMethodInput<TContractMethod extends ContractMethod = ContractMethod> =
  TContractMethod extends ContractMethod.getMessageHash
    ? GetMessageHashData
    : TContractMethod extends ContractMethod.newTokenSale
    ? SetupProjectData
    : TContractMethod extends ContractMethod.participate
    ? ParticipateHashData
    : null;

export interface ContractEvent<TContractMethod extends ContractMethod = ContractMethod> {
  method: TContractMethod;
  params: ContractMethodInput<TContractMethod>;
  contract: Project['projectAddress'];
}

export const callStableContract = async (method: string, contractAddress: string, node: string) => {
  const web3 = new Web3(node);

  const contract = new web3.eth.Contract(projectCurrencyABI as AbiItem[], contractAddress);

  const result = await contract.methods[method]().call();

  return result;
};
