import Moralis from 'moralis';
import { getConfig } from '../config';
import { computeMoralisChain } from '../helpers/blockchain.helper';

interface IGetERC20TokenBalanceOfWallet {
  wallet: string;
  chainId: number;
  tokenAddress: string;
}

export class BlockchainService {
  constructor() {
    (async () => await this.initMoralis())();
  }

  private async initMoralis() {
    return await Moralis.start({
      apiKey: getConfig().MORALIS_WEB3_API_KEY,
    });
  }

  async getERC20TokenBalanceOfWallet({ wallet, tokenAddress, chainId }: IGetERC20TokenBalanceOfWallet) {
    const chain = computeMoralisChain(chainId);
    const tokenBalance = await Moralis.EvmApi.token
      .getWalletTokenBalances({
        chain,
        address: wallet,
        tokenAddresses: [tokenAddress],
      })
      .then((res) => res.result);
    const tokenInfo = await Moralis.EvmApi.token.getTokenMetadata({
      chain,
      addresses: [tokenAddress],
    });

    return {};
  }
}
