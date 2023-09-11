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

export const getTransactionCount = async (walletAddress, chainId) => {
  const network = constants.blockchain[chainId];
  if (!network) throw new NotFoundError(NotFoundErrorKeys.NotFound, `Network with id ${chainId} not implemented`);
  const { scanLink, apiKey } = network;
  const url = `${scanLink}api?module=account&action=txlist&address=${walletAddress}&startblock=0&endblock=99999999&sort=asc&apikey=${apiKey}`;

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

export const getTransactions = async (walletAddress, chainId) => {
  const network = constants.blockchain[chainId];
  if (!network) throw new NotFoundError(NotFoundErrorKeys.NotFound, `Network with id ${chainId} not implemented`);
  const { scanLink, apiKey } = network;
  const url = `${scanLink}api?module=account&action=txlist&address=${walletAddress}&startblock=0&endblock=99999999&sort=asc&apikey=${apiKey}`;

  try {
    const response = await axios.get(url);
    if (response.data.status === '1') {
      return response.data.result;
    } else {
      throw new Error(response.data.message);
    }
  } catch (error) {
    console.log('errorQ', error);
    throw new InternalServerError(InternalServerErrorKeys.Default, 'Error fetching transaction count');
  }
};

export const getNativeTokenBalance = async (walletAddress, chainId) => {
  const network = constants.blockchain[chainId];
  if (!network) throw new NotFoundError(NotFoundErrorKeys.NotFound, `Network with id ${chainId} not implemented`);
  const { scanLink, apiKey } = network;
  const url = `${scanLink}api?module=account&action=balance&address=${walletAddress}&tag=latest&apikey=${apiKey}`;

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
  const abi = await getContractABI(contractAddress, chainId);
  try {
    const provider = new ethers.JsonRpcProvider(network.rpcUrl);
    const contract = new ethers.Contract(contractAddress, abi, provider);
    const decimals = await contract.decimals();
    return Number(decimals);
  } catch (error) {
    throw new InternalServerError(InternalServerErrorKeys.Default, 'Error fetching token decimals');
  }
};

export const getTokenBalanceOfWallet = async (tokenContractAddress, walletAddress, chainId) => {
  try {
    const network = constants.blockchain[chainId];
    if (!network) throw new NotFoundError(NotFoundErrorKeys.NotFound, `Network with id ${chainId} not implemented`);
    const { rpcUrl } = network;

    const provider = new ethers.JsonRpcProvider(rpcUrl);
    const contract = new ethers.Contract(tokenContractAddress, erc20Abi, provider);
    const result = Number(await contract.balanceOf(walletAddress));
    const decimals = Number(await contract.decimals());
    return result / 10 ** decimals;
  } catch (error) {
    throw new InternalServerError(InternalServerErrorKeys.Default, 'Error fetching getNFTCount');
  }
};

export const getNFTCount = async (nftContractAddress, ownerAddress, chainId) => {
  try {
    const network = constants.blockchain[chainId];
    if (!network) throw new NotFoundError(NotFoundErrorKeys.NotFound, `Network with id ${chainId} not implemented`);
    const { rpcUrl } = network;

    const provider = new ethers.JsonRpcProvider(rpcUrl);
    const contract = new ethers.Contract(nftContractAddress, erc721Abi, provider);
    const nftCount = await contract.balanceOf(ownerAddress);
    return Number(nftCount);
  } catch (error) {
    throw new InternalServerError(InternalServerErrorKeys.Default, 'Error fetching getNFTCount');
  }
};

export const getUsdBalance = async (walletAddress, chainId) => {
  const nativeTokenBalance = await getNativeTokenBalance(walletAddress, chainId);
  const pricePerToken = await getNativeTokenPriceInUSD(chainId);
  return pricePerToken * nativeTokenBalance;
};

export const getNativeTokenPriceInUSD = async (chainId) => {
  const coinIds = {
    '0x1': 'ethereum',
    '0x89': 'polygon-pos',
    '0x38': 'binancecoin',
    '0xa86a': 'avalanche-2',
    '0xa4b1': 'arbitrum',
    '0xa': 'optimism',
    '0x141': 'kucoin-shares',
    '0x42': 'okexchain',
    '0x5': 'ethereum',
    '0x7f08': 'bitrise-token',
  };

  const coinId = coinIds[chainId];
  if (!coinId) throw new Error(`CoinId not found for chainId ${chainId}`);

  try {
    const response = await axios.get(`https://api.coingecko.com/api/v3/simple/price?ids=${coinId}&vs_currencies=usd`);
    return response.data[coinId].usd;
  } catch (error) {
    throw new Error('Error fetching token price in USD');
  }
};

const erc721Abi = `[

  {
      "constant": true,
      "inputs": [
          {
              "name": "who",
              "type": "address"
          }
      ],
      "name": "balanceOf",
      "outputs": [
          {
              "name": "",
              "type": "uint256"
          }
      ],
      "payable": false,
      "stateMutability": "view",
      "type": "function"
  }
]`;

const erc20Abi = `[
   {
      "inputs":[

      ],
      "name":"decimals",
      "outputs":[
         {
            "internalType":"uint8",
            "name":"",
            "type":"uint8"
         }
      ],
      "stateMutability":"view",
      "type":"function"
   },
   {
      "constant":true,
      "inputs":[
         {
            "name":"who",
            "type":"address"
         }
      ],
      "name":"balanceOf",
      "outputs":[
         {
            "name":"",
            "type":"uint256"
         }
      ],
      "payable":false,
      "stateMutability":"view",
      "type":"function"
   }
]`;
