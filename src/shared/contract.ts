import { AbiItem } from 'web3-utils';
import Web3 from 'web3';

import { abi } from './abi';
import { Project } from '../db/entity/Project';
import { getConfig } from './config';

export const callContract = async <TContractMethod extends ContractMethod>(
  data: ContractEvent<TContractMethod>,
  type: 'call' | 'abi',
) => {
  const config = getConfig();

  const web3 = new Web3(config.ETH_NODE);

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
  verify = 'verify',
  newTokenSale = 'newTokenSale',
}

interface GetMessageHashData {
  $1investorWallet: string;
  $2amount: number;
  $3price: number;
  $4saleName: string;
}

interface VerifyHashData {
  $1mainAddress: string;
  $2investorWallet: string;
  $3amount: number;
  $4price: number;
  $5saleName: string;
  $6signature: string;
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
    : TContractMethod extends ContractMethod.verify
    ? VerifyHashData
    : TContractMethod extends ContractMethod.newTokenSale
    ? SetupProjectData
    : null;

export interface ContractEvent<TContractMethod extends ContractMethod = ContractMethod> {
  method: TContractMethod;
  params: ContractMethodInput<TContractMethod>;
  contract: Project['projectAddress'];
}
