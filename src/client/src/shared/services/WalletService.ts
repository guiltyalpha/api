import * as ethers from 'ethers';
import { BigNumber } from '@ethersproject/bignumber';
import { NetworkData, WalletData } from '@shared/models';

export default class WalletService {
  // eslint-disable-next-line @typescript-eslint/ban-ts-comment
  // @ts-ignore
  public static readonly ethereum = window.ethereum;

  public static async getData(): Promise<WalletData> {
    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-ignore
    const ethereum: any = WalletService.ethereum;

    if (!ethereum) return Promise.reject(new Error('Provider does not exist'));

    const [account] = await ethereum.request({ method: 'eth_requestAccounts' });
    const provider = new ethers.providers.Web3Provider(ethereum);

    const accountBalance: BigNumber = await provider.getBalance(account);
    const formatBalance = ethers.utils.formatUnits(accountBalance);

    const { chainId, ensAddress, name } = await provider.getNetwork();
    const network: NetworkData = { chainId, ensAddress, name };

    //TODO: Remove it before production push
    // eslint-disable-next-line no-console
    console.log(`Balance: ${formatBalance}`);

    return {
      address: account,
      balance: formatBalance,
      network,
    };
  }

  public static getShortAddress(address: string): string {
    return `${address.substring(0, 6)}...${address.substring(address.length - 4)}`;
  }

  public static switchNetwork(chainId: number) {
    return WalletService.ethereum
      .request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: `0x${chainId}` }],
      });
  }
}
