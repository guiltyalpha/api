import Moralis from 'moralis';
import { getConfig } from '../config';
import { computeMoralisChain } from '../helpers/blockchain.helper';
import { GetWalletTokenBalancesRequest } from '@moralisweb3/common-evm-utils';

interface IBaseBlockchainParams {
  wallet: string;
  chainId: string;
}

interface IGetTokenBalanceOfWallet extends IBaseBlockchainParams {
  tokenAddress: string;
  isNft?: boolean;
}

export class BlockchainService {
  constructor(moralisApiKey: string) {
    (async () => await this.initMoralis(moralisApiKey))();
  }

  private async initMoralis(apiKey) {
    return await Moralis.start({
      apiKey,
    });
  }

  async getERC20TokenBalanceOfWallet({ wallet, tokenAddress, chainId }: IGetTokenBalanceOfWallet): Promise<number> {
    const chain = computeMoralisChain(chainId);

    const options: GetWalletTokenBalancesRequest = {
      chain,
      address: wallet,
      tokenAddresses: [tokenAddress],
    };

    const tokenBalance = await Moralis.EvmApi.token.getWalletTokenBalances(options).then((res) => res.result);
    return this.fixNumber(tokenBalance[0].amount.toString(), tokenBalance[0].token?.decimals || DEFAULT_DECIMALS);
  }

  getTransactionCount({ wallet, chainId }: IBaseBlockchainParams): Promise<number> {
    return Moralis.EvmApi.transaction
      .getWalletTransactions({
        chain: chainId,
        address: wallet,
      })
      .then((res) => res.result.length);
  }

  async getTokenPriceInUSD(walletAddress) {
    const tokenAddresses = await this.getERC20TokensInWallet(walletAddress);
    let totalValueInUSD = 0;
    for (const tokenAddress of tokenAddresses) {
      const tokenPrice = await Moralis.EvmApi.token.getTokenPrice({
        chain: '0x1',
        address: tokenAddress.token_address,
      });
      const tokenValueInUSD = this.fixNumber(tokenAddress.balance, tokenAddress.decimals) * tokenPrice.raw.usdPrice;
      totalValueInUSD += tokenValueInUSD;
    }

    return totalValueInUSD;
  }

  private async getERC20TokensInWallet(walletAddress) {
    const options = {
      chain: 'ethereum',
      address: walletAddress,
    };

    return await Moralis.EvmApi.token.getWalletTokenBalances(options).then((res) => res.raw);
  }

  private fixNumber(number: string | number, decimals = 18 as number): number {
    return +number / Math.pow(10, decimals);
  }
}

export const blockchainService = new BlockchainService(getConfig().MORALIS_WEB3_API_KEY);

const DEFAULT_DECIMALS = 18;
