import { AbiItem } from 'web3-utils';
import Web3 from 'web3';
import * as correlator from 'correlation-id';

import { CPADABI721 } from './contactsData/CPADABI721';
import { CPADABI20 } from './contactsData/CPADABI20';

import { projectCurrencyABI } from './projectCurrencyABI';
import { Project } from '../db/entity/Project';

import { logger } from '../shared/logger';

const log = logger(__filename);

export const callProjectContract = async <TContractMethod extends ContractMethod>(
  data: ContractEvent<TContractMethod>,
  type: 'call' | 'abi',
  node: string,
  isNFT: boolean,
) => {
  const $log = log.child({ traceId: correlator.getId(), method: 'callProjectContract' });
  $log.trace({ props: { data, type, node } }, 'callProjectContract');

  const web3 = new Web3(node);

  const contract = new web3.eth.Contract((isNFT ? CPADABI721 : CPADABI20) as AbiItem[], data.contract);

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
  setSigner = 'setSigner',
  getTokenSaleParticipants = 'getTokenSaleParticipants',
  getTokenSaleParticipantInfo = 'getTokenSaleParticipantInfo',
  getClaimableAmount = 'getClaimableAmount',
  flipAdminStatus = 'flipAdminStatus',
  getTokenSaleInfo = 'getTokenSaleInfo',
}

interface GetMessageHashData {
  $1investorWallet: string;
  $2amount: number;
  $3maxAmount: number;
  $4saleId: string;
}

interface ParticipateHashData {
  $1amount: number;
  $2maxAmount: number;
  $3saleId: string;
  $4signature: string;
}

interface SetupProjectData {
  $1saleId: string;
  $2tokenAddress: string;
  $3tokenHolder: string;
  $4tokenDecimals: number;
  $5stablecoin: string;
  $6stablecoinDecimals: number;
  $7exchangeRate: number;
  $8totalSupply: bigint;
  $9startDate: number; //timestamp seconds
  $10endDate: number; //timestamp seconds
  $11claimPeriods: number[]; // [precent, timestamp, precent, timestamp]
}

interface SetSignerData {
  $1signerWallet: string;
}

interface GetTokenSaleParticipantsData {
  $1saleId: string;
}

interface GetTokenSaleParticipantInfoData {
  $1saleId: string;
  $2wallet: string;
}

interface GetClaimableAmountData {
  $1saleId: string;
  $2wallet: string;
}

interface FlipAdminStatusData {
  $1wallet: string;
}

interface GetTokenSaleInfoData {
  $1saleId: string;
}

export type ContractMethodInput<TContractMethod extends ContractMethod = ContractMethod> =
  TContractMethod extends ContractMethod.getMessageHash
    ? GetMessageHashData
    : TContractMethod extends ContractMethod.newTokenSale
    ? SetupProjectData
    : TContractMethod extends ContractMethod.participate
    ? ParticipateHashData
    : TContractMethod extends ContractMethod.setSigner
    ? SetSignerData
    : TContractMethod extends ContractMethod.getTokenSaleParticipants
    ? GetTokenSaleParticipantsData
    : TContractMethod extends ContractMethod.getTokenSaleParticipantInfo
    ? GetTokenSaleParticipantInfoData
    : TContractMethod extends ContractMethod.getClaimableAmount
    ? GetClaimableAmountData
    : TContractMethod extends ContractMethod.flipAdminStatus
    ? FlipAdminStatusData
    : TContractMethod extends ContractMethod.getTokenSaleInfo
    ? GetTokenSaleInfoData
    : null;

export interface ContractEvent<TContractMethod extends ContractMethod = ContractMethod> {
  method: TContractMethod;
  params: ContractMethodInput<TContractMethod>;
  contract: Project['projectAddress'];
}

export const callStableContract = async (method: string, contractAddress: string, node: string) => {
  const $log = log.child({ traceId: correlator.getId(), method: 'callStableContract' });
  $log.trace({ props: { method, contractAddress, node } }, 'callStableContract');

  const web3 = new Web3(node);

  const contract = new web3.eth.Contract(projectCurrencyABI as AbiItem[], contractAddress);

  const result = await contract.methods[method]().call();

  return result;
};
