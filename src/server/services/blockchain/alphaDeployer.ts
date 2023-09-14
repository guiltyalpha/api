import axios from 'axios';
import Web3 from 'web3';
const web3 = new Web3();

import { constants } from '../../config/constants';
import { NotFoundError, NotFoundErrorKeys } from '../../errors/NotFoundError';
import { InternalServerError, InternalServerErrorKeys } from '../../errors';
import { ethers } from 'ethers';

export const getContractABI = async (contractAddress: string, chainId) => {
  const network = constants.blockchain[chainId];
  if (!network) throw new NotFoundError(NotFoundErrorKeys.NotFound, `Network with id ${chainId} not implemented`);
  const { scanLink, apiKey } = network;

  const url = `${scanLink}api?module=contract&action=getabi&address=${contractAddress}&apikey=${apiKey}`;
  try {
    const response = await axios.get(url);
    if (response.data.status === '1') {
      return JSON.parse(response.data.result);
    } else {
      throw new Error(response.data.message);
    }
  } catch (error) {
    throw new InternalServerError(InternalServerErrorKeys.Default, 'Error fetching contract ABI');
  }
};

export const getHashFromDeployer = async (contractAddress: string, chainId: string, hashBody) => {
  const network = constants.blockchain[chainId];
  if (!network) throw new NotFoundError(NotFoundErrorKeys.NotFound, `Network with id ${chainId} not implemented`);
  const { scanLink, apiKey } = network;
  const abi = await getContractABI(contractAddress, chainId);
  const getMessageHashFunction = abi.find((method) => method.name === 'getMessageHash');

  if (!getMessageHashFunction) {
    throw new NotFoundError(NotFoundErrorKeys.NotFound, 'Error fetching getTokenBalanceOfWallet');
  }

  const userId: any = hashBody.userId;
  const collectionId: any = hashBody.collectionId;
  const name = hashBody.name;
  const symbol = hashBody.symbol;
  const baseUri = hashBody.baseUri;
  const transferable = hashBody.transferable;

  const data = web3.eth.abi.encodeFunctionCall(getMessageHashFunction, [
    userId,
    collectionId,
    name,
    symbol,
    baseUri,
    transferable,
  ]);

  const url = `${scanLink}api?module=proxy&action=eth_call&to=${contractAddress}&data=${data}&tag=latest&apikey=${apiKey}`;

  try {
    const response = await axios.get(url);
    if (response.data.result) {
      return response.data.result;
    } else {
      throw new Error(response.data.message);
    }
  } catch (error) {
    throw new InternalServerError(InternalServerErrorKeys.Default, 'Error fetching getTokenBalanceOfWallet');
  }
};

export const getCreatorCollections = async (contractAddress: string, chainId: string, investorId: any) => {
  const network = constants.blockchain[chainId];
  if (!network) throw new NotFoundError(NotFoundErrorKeys.NotFound, `Network with id ${chainId} not implemented`);
  const abi = await getContractABI(contractAddress, chainId);
  try {
    const provider = new ethers.JsonRpcProvider(network.rpcUrl);
    const contract = new ethers.Contract(contractAddress, abi, provider);
    const creatorCollections: any = [];
    const result = await contract.getCreatorCollections(investorId);
    for (const elem of result) {
      creatorCollections.push([Number(elem[0]), elem[1]]);
    }
    return creatorCollections;
  } catch (error) {
    throw new InternalServerError(InternalServerErrorKeys.Default, 'Error fetching getTokenBalanceOfWallet');
  }
};
