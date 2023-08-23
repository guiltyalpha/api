import axios from 'axios';
import Web3 from 'web3';
const web3 = new Web3();

import { getConfig } from '../../config';
import { constants } from '../../config/constants';
import { NotFoundError, NotFoundErrorKeys } from '../../errors/NotFoundError';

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
    console.error('Error fetching contract ABI:', error);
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
    console.error('Error fetching transaction count:', error);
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
      // Convert the balance from Wei to Ether
      const balanceInEther = web3.utils.fromWei(response.data.result, 'ether');
      return Number(balanceInEther);
    } else {
      throw new Error(response.data.message);
    }
  } catch (error) {
    console.error('Error fetching Ether balance:', error);
  }
};

export const getTokenBalanceOfWallet = async (tokenContractAddress, walletAddress, chainId) => {
  const network = constants.blockchain[chainId];
  if (!network) throw new NotFoundError(NotFoundErrorKeys.NotFound, `Network with id ${chainId} not implemented`);
  const { scanLink, apiKey } = network;
  // Fetch Contract ABI
  const abi = await getContractABI(tokenContractAddress, chainId);

  // Find the "balanceOf" function from the ABI
  const balanceOfFunction = abi.find((method) => method.name === 'balanceOf');

  if (!balanceOfFunction) {
    console.error('balanceOf function not found in ABI');
    return;
  }

  // Create the data payload for the balanceOf function call
  const data = web3.eth.abi.encodeFunctionCall(balanceOfFunction, [walletAddress]);

  // Query the smart contract
  const url = `${scanLink}/api?module=proxy&action=eth_call&to=${tokenContractAddress}&data=${data}&tag=latest&apikey=${apiKey}`;

  try {
    const response = await axios.get(url);
    if (response.data.result) {
      // Decode the result to get the token balance
      const tokenBalance = BigInt(web3.eth.abi.decodeParameter('uint256', response.data.result).toString());
      const divisor = 10n ** 18n; // 10 to the power of 18 as a BigInt
      return Number(tokenBalance / divisor);
    } else {
      console.error('Error fetching token balance:', response.data.message);
    }
  } catch (error) {
    console.error('Error during eth_call:', error);
  }
};

export const getNFTCount = async (nftContractAddress, ownerAddress, chainId) => {
  const network = constants.blockchain[chainId];
  if (!network) throw new NotFoundError(NotFoundErrorKeys.NotFound, `Network with id ${chainId} not implemented`);
  const { scanLink, apiKey } = network;
  // Fetch Contract ABI
  const abi = await getContractABI(nftContractAddress, chainId); // Make sure getContractABI can accept an address parameter

  // Find the "balanceOf" function from the ABI
  const balanceOfFunction = abi.find((method) => method.name === 'balanceOf');

  if (!balanceOfFunction) {
    console.error('balanceOf function not found in ABI');
    return;
  }

  // Create the data payload for the balanceOf function call
  const data = web3.eth.abi.encodeFunctionCall(balanceOfFunction, [ownerAddress]);

  // Query the smart contract
  const url = `${scanLink}/api?module=proxy&action=eth_call&to=${nftContractAddress}&data=${data}&tag=latest&apikey=${apiKey}`;

  try {
    const response = await axios.get(url);
    if (response.data.result) {
      // Decode the result to get the count of NFTs
      const nftCount = BigInt(web3.eth.abi.decodeParameter('uint256', response.data.result).toString());
      const divisor = 10n ** 18n;
      return Number(nftCount / divisor);
    } else {
      console.error('Error fetching NFT count:', response.data.message);
    }
  } catch (error) {
    console.error('Error during eth_call:', error);
  }
};
