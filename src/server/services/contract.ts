import { AbiItem } from 'web3-utils';
import Web3 from 'web3';

import { abi } from './abi';
import { Project } from '../../db/entity/Project';
import { getConfig } from '../config';

export const callContract = async <TContractMethod extends ContractMethod>(data: ContractEvent<TContractMethod>) => {
  const config = getConfig();

  const web3 = new Web3(config.ETH_NODE);

  const contract = new web3.eth.Contract(abi as AbiItem[], data.contract);

  const result = await contract.methods[data.method](...Object.values(data.params)).call();

  return result;
};

export enum ContractMethod {
  getMessageHash = 'getMessageHash',
  verify = 'verify',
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

export type ContractMethodInput<TContractMethod extends ContractMethod = ContractMethod> =
  TContractMethod extends ContractMethod.getMessageHash
    ? GetMessageHashData
    : TContractMethod extends ContractMethod.verify
    ? VerifyHashData
    : null;

export interface ContractEvent<TContractMethod extends ContractMethod = ContractMethod> {
  method: TContractMethod;
  params: ContractMethodInput<TContractMethod>;
  contract: Project['projectAddress'];
}
