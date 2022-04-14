import * as ethers from 'ethers';
import { BigNumberish } from '@ethersproject/bignumber';
import { NetworkChangeStatus, NetworkData, WalletData, WalletTokenData } from '@shared/models';
import { LoggerService } from '@core/services';
import { BigNumber } from 'ethers';

export default class WalletService {
  public static readonly ethereum = (window as any).ethereum;

  public static async getData(): Promise<WalletData> {
    const ethereum: any = WalletService.ethereum;

    if (!ethereum) return Promise.reject(new Error('Provider does not exist'));

    const [account] = await ethereum.request({ method: 'eth_requestAccounts' });
    const provider = new ethers.providers.Web3Provider(ethereum);

    const { chainId, ensAddress, name } = await provider.getNetwork();
    const network: NetworkData = { chainId, ensAddress, name };

    return Promise.resolve({
      address: account,
      network,
    });
  }

  public static async checkAllowance(projectCurrencyAbi: any, projectCurrencyAddress: string, projectAddress: string, projectChainId: number): Promise<WalletTokenData> {
    const [address] = await WalletService.ethereum.request({ method: 'eth_requestAccounts' });
    let provider = new ethers.providers.Web3Provider(WalletService.ethereum);
    const providerNetwork = await provider.getNetwork();

    const networkChangeStatus = await WalletService.checkNetwork(projectChainId, providerNetwork.chainId);

    if (networkChangeStatus === 'changed') {
      provider = new ethers.providers.Web3Provider(WalletService.ethereum);
    }

    const signer = provider.getSigner();
    // token address
    const contract = new ethers.Contract(projectCurrencyAddress, projectCurrencyAbi, signer);
    const balance = await contract.balanceOf(address);

    // client address, smart contract
    const allowance = await contract.allowance(address, projectAddress);
    const allowanceNumber = WalletService.toNumber(allowance);

    return {
      balance: WalletService.toNumber(balance),
      isTokenApproved: !!allowanceNumber,
    }
  };

  public static async approveToken(projectCurrencyAbi: any, projectCurrencyAddress: string, projectAddress: string, projectChainId: number): Promise<boolean> {
    const provider = new ethers.providers.Web3Provider(WalletService.ethereum);
    const providerNetwork = await provider.getNetwork();

    await WalletService.checkNetwork(projectChainId, providerNetwork.chainId);
    const signer = provider.getSigner();
    const contract = new ethers.Contract(projectCurrencyAddress, projectCurrencyAbi, signer);

    try {
      await contract.approve(projectAddress, '0xffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff');
      return Promise.resolve(true);
    } catch(err) {
      return Promise.resolve(false);
    }
  };

  public static getShortAddress(address: string): string {
    return `${address.substring(0, 6)}...${address.substring(address.length - 4)}`;
  }

  public static async checkNetwork(chainId: number, providerChainId: number): Promise<NetworkChangeStatus> {
    if (chainId && chainId !== providerChainId) {
      try {
        await WalletService.switchNetwork(chainId);
        return Promise.resolve('changed');
      } catch (err) {
        LoggerService.warn('Network changing was declined by user', err);
        return Promise.resolve('rejected');
      }
    } else {
      return Promise.resolve('initial');
    }
  }

  public static async switchNetwork(chainId: number) {
    const id = BigNumber.from(chainId);
    return await WalletService.ethereum
      .request({
        method: 'wallet_switchEthereumChain',
        params: [{chainId: id._hex}],
      });
  }

  public static toNumber(bigNumber: BigNumberish): number {
    return parseFloat(bigNumber.toString());
  }
}
