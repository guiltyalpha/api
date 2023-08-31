import { Controller, Path, Body, Get, Post, Put, Delete, Route, Tags, Security } from 'tsoa';
import { loyaltyTaskModel } from '../../../db/models/loyaltyTaskModel';
import { constants } from '../../../server/config/constants';
import { Networks } from '../../../db/types/interfaces/blockchain.types';
import Web3 from 'web3';
const web3 = new Web3();
import axios from 'axios';

// @Tags('advertisement')
@Route('admin/blockchain')
@Tags('blockchain')
@Security('jwt')
export class BlockchainController extends Controller {
  /**
   * Delete event by eventId
   */
  @Get()
  public async updateTaskBody() {
    const loyaltyTasks = await loyaltyTaskModel.getAll();
    const errors: any = [];
    for (const task of loyaltyTasks) {
      try {
        if (task.type == 'token') {
          if (!task.body['decimals']) {
            const decimals = await getDecimals(task.body['address'], task.body['chainId']);
            task.body['decimals'] = decimals;
            await loyaltyTaskModel.update(task);
          }
        }
      } catch (err) {
        errors.push(task.id);
      }
    }
    return { errors };
  }
}

const getDecimals = async (contractAddress, chainId) => {
  const network = constants.blockchain[chainId];

  const { scanLink, apiKey } = network;
  const abi = await getContractABI(contractAddress, chainId);

  const decimalsFunction = abi.find((method) => method.name === 'decimals');

  const data = web3.eth.abi.encodeFunctionCall(decimalsFunction, []);
  const url = `${scanLink}api?module=proxy&action=eth_call&to=${contractAddress}&data=${data}&tag=latest&apikey=${apiKey}`;

  try {
    const response = await axios.get(url);
    if (response.data.result) {
      return Number(web3.eth.abi.decodeParameter('uint8', response.data.result));
    } else {
      throw new Error(response.data.message);
    }
  } catch (error) {
    throw new Error(error);
  }
};
const getContractABI = async (contractAddress: string, chainId) => {
  const network = constants.blockchain[chainId];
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
    throw new Error(error);
  }
};

const blockchain = {
  [Networks.Ethereum]: {
    scanLink: 'https://api.etherscan.io/',
    apiKey: process.env.X1_SCAN_API_KEY,
    rpcUrl: process.env.X1_RPC_URL,
  },
  [Networks.Polygon]: {
    scanLink: 'https://api.polygonscan.com/',
    apiKey: process.env.X89_SCAN_API_KEY,
    rpcUrl: process.env.X89_RPC_URL,
  },
  [Networks.BNB]: {
    scanLink: 'https://api.bscscan.com/',
    apiKey: process.env.X38_SCAN_API_KEY,
    rpcUrl: process.env.X38_RPC_URL,
  },
  [Networks.Avalanche]: {
    scanLink: 'https://api.explorer.avax.network/',
    apiKey: process.env.XA86A_SCAN_API_KEY,
    rpcUrl: process.env.XA86A_RPC_URL,
  },
  [Networks.Arbitrum]: {
    scanLink: 'https://api.arbiscan.io/',
    apiKey: process.env.XA4B1_SCAN_API_KEY,
    rpcUrl: process.env.XA4B1_RPC_URL,
  },
  [Networks.Optimism]: {
    scanLink: 'https://api-optimistic.etherscan.io/',
    apiKey: process.env.XA_SCAN_API_KEY,
    rpcUrl: process.env.XA_RPC_URL,
  },
  [Networks.KCC]: {
    scanLink: 'https://scan.kcc.io/',
    apiKey: process.env.X141_SCAN_API_KEY,
    rpcUrl: process.env.X141_RPC_URL,
  },
  [Networks.Goerli]: {
    scanLink: 'https://api-goerli.etherscan.io/',
    apiKey: process.env.X1_SCAN_API_KEY,
    rpcUrl: process.env.X1_RPC_URL,
  },
};
