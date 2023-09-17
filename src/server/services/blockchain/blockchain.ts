import Moralis from 'moralis';
import { getConfig } from '../../config';
import { GetWalletTokenBalancesRequest } from '@moralisweb3/common-evm-utils';
import { logger } from '../logger';
import { LogErrors } from '../../helpers/logError.decorator';
import axios from 'axios';
import { IEtherscanTx, Networks, NFTTypes } from '../../../db/types/interfaces/blockchain.types';
import { constants } from '../../config/constants';
import { NotFoundError, NotFoundErrorKeys } from '../../errors/NotFoundError';
import { TokenType } from '../../../db/types/interfaces/loyalty';
import { getTransactions } from '../indexBlockchain';
import { TransactionReceipt } from '@ethersproject/abstract-provider';
import { Contract, ethers, JsonRpcProvider } from 'ethers';
import {
  BadRequestError,
  BadRequestErrorKeys,
  InternalServerError,
  InternalServerErrorKeys,
  RateLimitError,
  RateLimitErrorKeys,
} from '../../errors';
import { erc20Abi } from '../../config/abiConstants';

const $logger = logger(__filename);
import { OktChainService } from './oktScan';
const oktScan = new OktChainService();
interface IBaseBlockchainParams {
  wallet: string;
  chainId: Networks;
}

interface IGetTokenBalanceOfWallet extends IBaseBlockchainParams {
  tokenAddress: string;
  isNft?: boolean;
}

interface IGetTransactionsOfWalletByContractAddressAndFilter extends IBaseBlockchainParams {
  contractAddress: string;
}

interface IAbiItem {
  anonymous: boolean;
  inputs: string[];
  name: string;
  type: string;
}

interface IGetTokenInfo {
  name: string;
  tokenType?: NFTTypes | null;
}

const log = logger(__filename);

export class BlockchainService {
  constructor(moralisApiKey?: string) {
    (async () => await this.initMoralis(moralisApiKey))();
  }

  @LogErrors(log)
  private async initMoralis(apiKey) {
    return await Moralis.start({
      apiKey,
    });
  }

  // @LogErrors(log)
  // async getTokenBalanceOfWallet({ wallet, tokenAddress, chainId, isNft }: IGetTokenBalanceOfWallet): Promise<number> {
  //   const options: GetWalletTokenBalancesRequest = {
  //     chain: chainId,
  //     address: wallet,
  //     tokenAddresses: [tokenAddress],
  //   };

  //   if (isNft) {
  //     const nftBalance = await Moralis.EvmApi.nft.getWalletNFTs(options).then((res) => res.result);
  //     if (!nftBalance.length) return 0;
  //     return nftBalance.length;
  //   }

  //   const tokenBalance = await Moralis.EvmApi.token.getWalletTokenBalances(options).then((res) => res.result);
  //   if (!tokenBalance.length) return 0;
  //   return this.fixNumber(tokenBalance[0].amount.toString(), tokenBalance[0].token?.decimals || DEFAULT_DECIMALS);
  // }

  // @LogErrors(log)
  // getTransactionCount({ wallet, chainId }: IBaseBlockchainParams): Promise<number> {
  //   return Moralis.EvmApi.transaction
  //     .getWalletTransactions({
  //       chain: chainId,
  //       address: wallet,
  //     })
  //     .then((res) => res.result.length);
  // }

  @LogErrors(log)
  private async getERC20TokensInWallet({ wallet, chainId }: IBaseBlockchainParams) {
    const options = {
      chain: chainId,
      address: wallet,
    };

    return await Moralis.EvmApi.token.getWalletTokenBalances(options).then((res) => res.raw);
  }

  @LogErrors(log)
  async getValuesInUsd({ wallet, chainId }: IBaseBlockchainParams) {
    const tokenAddresses = await this.getERC20TokensInWallet({ wallet, chainId });
    let totalValueInUSD = 0;
    for (const tokenAddress of tokenAddresses) {
      let tokenPrice;
      try {
        tokenPrice = await Moralis.EvmApi.token.getTokenPrice({
          chain: chainId,
          address: tokenAddress.token_address,
        });
        const tokenValueInUSD = this.fixNumber(tokenAddress.balance, tokenAddress.decimals) * tokenPrice.raw.usdPrice;
        totalValueInUSD += tokenValueInUSD;
      } catch (e) {
        console.log('Token Price not found');
      }
    }

    return totalValueInUSD;
  }

  @LogErrors(log)
  getCoinsOfWallet({ wallet, chainId }: IBaseBlockchainParams): Promise<number> {
    return Moralis.EvmApi.balance
      .getNativeBalance({
        chain: chainId,
        address: wallet,
      })
      .then((res) => this.fixNumber(res.raw.balance));
  }

  async getTransactionOfWalletByContractAddressAndFilter({
    wallet,
    contractAddress,
    chainId,
  }: IGetTransactionsOfWalletByContractAddressAndFilter) {
    const transactions: TransactionReceipt = await getTransactions(wallet, chainId)
      .then((res) => res.filter((item) => item.to.toLowerCase() === contractAddress.toLowerCase() && item.isError != 1))
      .then((res) =>
        Promise.all(
          res.map(async (item) => {
            return await this.getTransactionsReceipts(item.hash, chainId);
          }),
        ),
      )
      .then((res) => res.find((transaction) => transaction.to?.toLowerCase() === contractAddress.toLowerCase()));

    return transactions;
  }

  async getTransactionsOfContractByMethodABI(
    contractAddress: string,
    functionName: string,
    chainId: Networks,
  ): Promise<IEtherscanTx[]> {
    const { scanLink, apiKey } = constants.blockchain[chainId];

    const response: any = await axios
      .get(`${scanLink}/api?module=account&action=txlist&address=${contractAddress}&sort=asc&apikey=${apiKey}`)
      .then((res) => res.data);

    return response.result.filter((tx: IEtherscanTx) => tx.functionName.includes(functionName));
  }

  getABIOfContract(contractAddress: string, chainId: Networks) {
    const network = constants.blockchain[chainId];
    if (!network) throw new NotFoundError(NotFoundErrorKeys.NotFound, `Network with id ${chainId} not implemented`);

    const { scanLink, apiKey } = network;
    const url = `${scanLink}/api?module=contract&action=getabi&address=${contractAddress}&apikey=${apiKey}`;
    return axios.get(url).then((res) => {
      if (res.data.result) {
        console.log('res.data.result', res.data.result);
        const parsed = JSON.parse(res.data.result);
        return parsed.filter((item) => item.type === 'event');
      }
      return res.data.result;
    });
  }

  async getTokenInfo(
    contractAddress: string,
    chainId: Networks,
    tokenType: TokenType.Token | TokenType.Nft,
  ): Promise<IGetTokenInfo> {
    const customAbi = `[
      {
          "constant": true,
          "inputs": [],
          "name": "symbol",
          "outputs": [
              {
                  "name": "",
                  "type": "string"
              }
          ],
          "payable": false,
          "stateMutability": "view",
          "type": "function"
      }
    ]`;

    if (chainId === Networks.ZetaTestnet || chainId === Networks.OKT) {
      const network = constants.blockchain[chainId];
      const provider = new JsonRpcProvider(network.rpcUrl);
      const contract = new Contract(contractAddress, JSON.stringify(customAbi), provider);
      const symbol = await contract.symbol();
      return {
        name: symbol,
        tokenType: null,
      };
    } else {
      const network = constants.blockchain[chainId];
      if (!network) throw new NotFoundError(NotFoundErrorKeys.NotFound, `Network with id ${chainId} not implemented`);
      const { scanLink, apiKey } = network;
      const url = `${scanLink}/api?module=contract&action=getabi&address=${contractAddress}&apikey=${apiKey}`;
      try {
        const abi = await (axios.get(url).then((res) => {
          if (res.data.status && res.data.status === '0')
            throw new BadRequestError(BadRequestErrorKeys.NotValidParameter, 'Contract address is not valid');
          try {
            if (res.data.result) return JSON.parse(res.data.result);
          } catch (e) {
            throw new BadRequestError(BadRequestErrorKeys.NotValidParameter, 'Contract address is not valid');
          }
          return null;
        }) as Promise<IAbiItem[]>);

        if (!abi)
          throw new NotFoundError(NotFoundErrorKeys.NotFound, `Contract ABI with address ${contractAddress} not found`);

        const computeTokenType = (): NFTTypes => {
          const ERC1155TokenMethodName = 'balanceOfBatch';
          if (abi.some((item) => item.name === ERC1155TokenMethodName)) return 'ERC1155';
          return 'ERC721';
        };

        const computeTokenName = async () => {
          try {
            const provider = new JsonRpcProvider(network.rpcUrl);
            const contract = new Contract(contractAddress, JSON.stringify(abi), provider);
            return await contract.symbol();
          } catch (e) {
            throw new NotFoundError(NotFoundErrorKeys.NotFound, 'Token not found');
          }
        };

        return {
          name: await computeTokenName(),
          tokenType: tokenType === TokenType.Token ? null : computeTokenType(),
        };
      } catch (e) {
        throw new BadRequestError(BadRequestErrorKeys.NotValidParameter, e.message);
      }
    }
  }

  getTransactionCount = async (walletAddress, chainId) => {
    try {
      if (chainId === Networks.OKT) {
        return await oktScan.getTransactionCount(walletAddress);
      } else {
        const network = constants.blockchain[chainId];
        if (!network) throw new NotFoundError(NotFoundErrorKeys.NotFound, `Network with id ${chainId} not implemented`);
        const { rpcUrl } = network;

        const provider = new ethers.JsonRpcProvider(rpcUrl);
        const transactionCount = await provider.getTransactionCount(walletAddress);
        return Number(transactionCount);
      }
    } catch (error) {
      throw new InternalServerError(InternalServerErrorKeys.Default, 'Error fetching getTransactionCount');
    }
  };

  getNativeTokenBalance = async (walletAddress, chainId) => {
    try {
      if (chainId === Networks.OKT) {
        return await oktScan.getNativeTokenBalance(walletAddress);
      } else {
        const network = constants.blockchain[chainId];
        if (!network) throw new NotFoundError(NotFoundErrorKeys.NotFound, `Network with id ${chainId} not implemented`);
        const { rpcUrl } = network;

        const provider = new ethers.JsonRpcProvider(rpcUrl);
        const balanceWei = await provider.getBalance(walletAddress);
        const balanceEth = Number(balanceWei) / 1000000000000000000;
        return balanceEth;
      }
    } catch (error) {
      throw new InternalServerError(InternalServerErrorKeys.Default, 'Error fetching getNativeTokenBalance');
    }
  };

  getERC20TokenBalance = async (tokenContractAddress, walletAddress, chainId) => {
    try {
      if (chainId === Networks.OKT) {
        return await oktScan.getERC20TokenBalance(tokenContractAddress, walletAddress);
      } else {
        const network = constants.blockchain[chainId];
        if (!network) throw new NotFoundError(NotFoundErrorKeys.NotFound, `Network with id ${chainId} not implemented`);
        const { rpcUrl } = network;

        const provider = new ethers.JsonRpcProvider(rpcUrl);
        const contract = new ethers.Contract(tokenContractAddress, erc20Abi, provider);
        const result = Number(await contract.balanceOf(walletAddress));
        const decimals = Number(await contract.decimals());
        return result / 10 ** decimals;
      }
    } catch (error) {
      throw new InternalServerError(InternalServerErrorKeys.Default, 'Error fetching getERC20TokenBalance');
    }
  };

  getERC721TokenBalance = async (tokenContractAddress, walletAddress, chainId) => {
    try {
      if (chainId === Networks.OKT) {
        return await oktScan.getNFTCount(tokenContractAddress, walletAddress);
      } else {
        const network = constants.blockchain[chainId];
        if (!network) throw new NotFoundError(NotFoundErrorKeys.NotFound, `Network with id ${chainId} not implemented`);
        const { rpcUrl } = network;

        const provider = new ethers.JsonRpcProvider(rpcUrl);
        const contract = new ethers.Contract(tokenContractAddress, erc20Abi, provider);
        const result = Number(await contract.balanceOf(walletAddress));
        return result;
      }
    } catch (error) {
      throw new InternalServerError(InternalServerErrorKeys.Default, 'Error fetching getERC721TokenBalance');
    }
  };

  getUsdBalance = async (walletAddress, chainId) => {
    // const nativeTokenBalance = await getNativeTokenBalance(walletAddress, chainId);
    // const pricePerToken = await getNativeTokenPriceInUSD(chainId);
    return 0;
  };

  getDecimals = async (contractAddress, chainId) => {
    const network = constants.blockchain[chainId];
    if (!network) throw new NotFoundError(NotFoundErrorKeys.NotFound, `Network with id ${chainId} not implemented`);
    try {
      const provider = new ethers.JsonRpcProvider(network.rpcUrl);
      const contract = new ethers.Contract(contractAddress, erc20Abi, provider);
      const decimals = await contract.decimals();
      return Number(decimals);
    } catch (error) {
      throw new InternalServerError(InternalServerErrorKeys.Default, 'Error fetching token decimals');
    }
  };

  //private methods
  private getTransactionsReceipts(txHash: string, chainId: string) {
    const network = constants.blockchain[chainId];
    if (!network || !network.rpcUrl)
      throw new NotFoundError(NotFoundErrorKeys.NotFound, `Network with id ${chainId} not implemented`);
    try {
      const provider = new ethers.JsonRpcProvider(network.rpcUrl);
      return provider.getTransactionReceipt(txHash);
    } catch (error) {
      $logger.error(error, `BlockchainService => getTransactionsReceipts(${txHash}, ${chainId})`);
      throw new RateLimitError(RateLimitErrorKeys.RpcNodeLimitIsUsed, 'Rate limit is used, try again later');
    }
  }

  @LogErrors(log)
  private fixNumber(number: string | number, decimals = 18 as number): number {
    return +number / Math.pow(10, decimals);
  }
}

export const blockchainService = new BlockchainService(getConfig().MORALIS_WEB3_API_KEY);

const DEFAULT_DECIMALS = 18;
