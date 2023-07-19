import Moralis from 'moralis';
import { getConfig } from '../config';
import { GetWalletTokenBalancesRequest } from '@moralisweb3/common-evm-utils';
import { logger } from './logger';
import { LogErrors } from '../helpers/logError.decorator';
import { Networks } from '../types/interfaces/common/blockchain.types';
import axios from 'axios';
import { IEtherscanTx } from '../types/interfaces/blockchain.types';
import { Interface } from 'ethers';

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

const log = logger(__filename);

export class BlockchainService {
  constructor(moralisApiKey: string) {
    (async () => await this.initMoralis(moralisApiKey))();
  }

  @LogErrors(log)
  private async initMoralis(apiKey) {
    return await Moralis.start({
      apiKey,
    });
  }

  @LogErrors(log)
  async getTokenBalanceOfWallet({ wallet, tokenAddress, chainId, isNft }: IGetTokenBalanceOfWallet): Promise<number> {
    const options: GetWalletTokenBalancesRequest = {
      chain: chainId,
      address: wallet,
      tokenAddresses: [tokenAddress],
    };

    if (isNft) {
      const nftBalance = await Moralis.EvmApi.nft.getWalletNFTs(options).then((res) => res.result);
      if (!nftBalance.length) return 0;
      return nftBalance.length;
    }

    const tokenBalance = await Moralis.EvmApi.token.getWalletTokenBalances(options).then((res) => res.result);
    if (!tokenBalance.length) return 0;
    return this.fixNumber(tokenBalance[0].amount.toString(), tokenBalance[0].token?.decimals || DEFAULT_DECIMALS);
  }

  @LogErrors(log)
  getTransactionCount({ wallet, chainId }: IBaseBlockchainParams): Promise<number> {
    return Moralis.EvmApi.transaction
      .getWalletTransactions({
        chain: chainId,
        address: wallet,
      })
      .then((res) => res.result.length);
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

  @LogErrors(log)
  async getTransactionOfWalletByContractAddressAndFilter({
    wallet,
    contractAddress,
    chainId,
  }: IGetTransactionsOfWalletByContractAddressAndFilter) {
    const rawTransaction = await Moralis.EvmApi.transaction
      .getWalletTransactions({
        chain: chainId,
        address: wallet,
      })
      .then(({ result }) => result.find((transaction) => transaction.to?.lowercase === contractAddress.toLowerCase()));
    if (rawTransaction) {
      return await Moralis.EvmApi.transaction.getTransaction({
        transactionHash: rawTransaction.hash,
        chain: chainId,
      });
    }
  }
  async getTransactionsOfContractByMethodABI(
    contractAddress: string,
    functionName: string,
    chainId: string,
  ): Promise<IEtherscanTx[]> {
    const { scan, apiKey } = BlockchainService.chainsWithScanMapper(chainId);

    const response: any = await axios
      .get(
        `https://api.${scan}.io/api?module=account&action=txlist&address=${contractAddress}&sort=asc&apikey=${apiKey}`,
      )
      .then((res) => res.data);

    return response.result.filter((tx: IEtherscanTx) => tx.functionName.includes(functionName));
  }

  @LogErrors(log)
  private async getERC20TokensInWallet({ wallet, chainId }: IBaseBlockchainParams) {
    const options = {
      chain: chainId,
      address: wallet,
    };

    return await Moralis.EvmApi.token.getWalletTokenBalances(options).then((res) => res.raw);
  }

  @LogErrors(log)
  private fixNumber(number: string | number, decimals = 18 as number): number {
    return +number / Math.pow(10, decimals);
  }

  //utils
  static chainsWithScanMapper(chainId: string) {
    const { ETHERSCAN_API_KEY, ARBISCAN_API_KEY } = getConfig();
    switch (chainId) {
      case '0xa4b1':
        return {
          scan: 'arbiscan',
          apiKey: ARBISCAN_API_KEY,
        };
      default:
        return {
          scan: 'etherscan',
          apiKey: ETHERSCAN_API_KEY,
        };
    }
  }
}

export const blockchainService = new BlockchainService(getConfig().MORALIS_WEB3_API_KEY);

const DEFAULT_DECIMALS = 18;
