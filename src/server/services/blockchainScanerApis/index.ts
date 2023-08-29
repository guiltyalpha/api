import axios from 'axios';
import Web3 from 'web3';
const web3 = new Web3();

import { constants } from '../../config/constants';
import { NotFoundError, NotFoundErrorKeys } from '../../errors/NotFoundError';
import { InternalServerError, InternalServerErrorKeys } from '../../errors';

export const getContractABI = async (contractAddress: string, chainId) => {
  const network = constants.blockchain[chainId];
  if (!network) throw new NotFoundError(NotFoundErrorKeys.NotFound, `Network with id ${chainId} not implemented`);
  const { scanLink, apiKey } = network;

  const url = `${scanLink}/api?module=contract&action=getabi&address=${contractAddress}&apikey=${apiKey}`;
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

export const getTransactionCount = async (walletAddress, chainId) => {
  const network = constants.blockchain[chainId];
  if (!network) throw new NotFoundError(NotFoundErrorKeys.NotFound, `Network with id ${chainId} not implemented`);
  const { scanLink, apiKey } = network;
  const url = `${scanLink}/api?module=account&action=txlist&address=${walletAddress}&startblock=0&endblock=99999999&sort=asc&apikey=${apiKey}`;

  try {
    const response = await axios.get(url);
    if (response.data.status === '1') {
      return response.data.result.length;
    } else {
      throw new Error(response.data.message);
    }
  } catch (error) {
    throw new InternalServerError(InternalServerErrorKeys.Default, 'Error fetching transaction count');
  }
};

export const getNativeTokenBalance = async (walletAddress, chainId) => {
  const network = constants.blockchain[chainId];
  if (!network) throw new NotFoundError(NotFoundErrorKeys.NotFound, `Network with id ${chainId} not implemented`);
  const { scanLink, apiKey } = network;
  const url = `${scanLink}/api?module=account&action=balance&address=${walletAddress}&tag=latest&apikey=${apiKey}`;

  try {
    const response = await axios.get(url);
    if (response.data.status === '1') {
      const balanceInEther = web3.utils.fromWei(response.data.result, 'ether');
      return Number(balanceInEther);
    } else {
      throw new Error(response.data.message);
    }
  } catch (error) {
    throw new InternalServerError(InternalServerErrorKeys.Default, 'Error fetching native token balance');
  }
};

export const getDecimals = async (contractAddress, chainId) => {
  const network = constants.blockchain[chainId];
  if (!network) throw new NotFoundError(NotFoundErrorKeys.NotFound, `Network with id ${chainId} not implemented`);

  const { scanLink, apiKey } = network;
  const abi = await getContractABI(contractAddress, chainId);

  const decimalsFunction = abi.find((method) => method.name === 'decimals');
  if (!decimalsFunction) {
    throw new NotFoundError(NotFoundErrorKeys.NotFound, 'Decimals function not found in ABI');
  }

  const data = web3.eth.abi.encodeFunctionCall(decimalsFunction, []);
  const url = `${scanLink}/api?module=proxy&action=eth_call&to=${contractAddress}&data=${data}&tag=latest&apikey=${apiKey}`;

  try {
    const response = await axios.get(url);
    if (response.data.result) {
      return web3.eth.abi.decodeParameter('uint8', response.data.result);
    } else {
      throw new Error(response.data.message);
    }
  } catch (error) {
    throw new InternalServerError(InternalServerErrorKeys.Default, 'Error fetching token decimals');
  }
};

export const getTokenBalanceOfWallet = async (tokenContractAddress, walletAddress, chainId) => {
  const network = constants.blockchain[chainId];
  if (!network) throw new NotFoundError(NotFoundErrorKeys.NotFound, `Network with id ${chainId} not implemented`);
  const { scanLink, apiKey } = network;
  const abi = await getContractABI(tokenContractAddress, chainId);

  const balanceOfFunction = abi.find((method) => method.name === 'balanceOf');

  if (!balanceOfFunction) {
    throw new NotFoundError(NotFoundErrorKeys.NotFound, 'Error fetching getTokenBalanceOfWallet');
  }

  const data = web3.eth.abi.encodeFunctionCall(balanceOfFunction, [walletAddress]);

  const url = `${scanLink}/api?module=proxy&action=eth_call&to=${tokenContractAddress}&data=${data}&tag=latest&apikey=${apiKey}`;

  try {
    const response = await axios.get(url);
    if (response.data.result) {
      const tokenBalance = BigInt(web3.eth.abi.decodeParameter('uint256', response.data.result).toString());
      const decimals = await getDecimals(tokenContractAddress, chainId);
      const divisor = 10n ** BigInt(Number(decimals));
      return Number(tokenBalance / divisor);
    } else {
      throw new Error(response.data.message);
    }
  } catch (error) {
    throw new InternalServerError(InternalServerErrorKeys.Default, 'Error fetching getTokenBalanceOfWallet');
  }
};

export const getNFTCount = async (nftContractAddress, ownerAddress, chainId) => {
  const network = constants.blockchain[chainId];
  if (!network) throw new NotFoundError(NotFoundErrorKeys.NotFound, `Network with id ${chainId} not implemented`);
  const { scanLink, apiKey } = network;
  const abi = await getContractABI(nftContractAddress, chainId);

  const balanceOfFunction = abi.find((method) => method.name === 'balanceOf');

  if (!balanceOfFunction) {
    throw new NotFoundError(NotFoundErrorKeys.NotFound, 'balanceOf function not found in ABI');
  }

  const data = web3.eth.abi.encodeFunctionCall(balanceOfFunction, [ownerAddress]);

  const url = `${scanLink}/api?module=proxy&action=eth_call&to=${nftContractAddress}&data=${data}&tag=latest&apikey=${apiKey}`;

  try {
    const response = await axios.get(url);
    if (response.data.result) {
      const nftCount = BigInt(web3.eth.abi.decodeParameter('uint256', response.data.result).toString());
      const decimals = await getDecimals(nftContractAddress, chainId);
      const divisor = 10n ** BigInt(Number(decimals));
      return Number(nftCount / divisor);
    } else {
      throw new Error(response.data.message);
    }
  } catch (error) {
    throw new InternalServerError(InternalServerErrorKeys.Default, 'Error fetching getNFTCount');
  }
};
