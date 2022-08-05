import * as ethers from 'ethers';
import { BigNumberish } from '@ethersproject/bignumber';
import { NetworkChangeStatus, NetworkData, WalletData, WalletTokenData } from '@models';
import { LoggerService } from './LoggerService';
import { store } from '@store/store';

export class WalletService {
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

  public static async getNetworkData(): Promise<[any]> {
    return WalletService.ethereum.request({ method: 'eth_requestAccounts' });
  }

  public static async changeNetwork(toChainId: number): Promise<string> {
    let networkProvider = new ethers.providers.Web3Provider(WalletService.ethereum);
    const { chainId } = await networkProvider.getNetwork();

    const networkChangeStatus = await WalletService.checkNetwork(toChainId, chainId);

    return networkChangeStatus;
  }

  public static getContract(projectCurrencyAddress: string, projectCurrencyAbi: any, signer: ethers.ethers.providers.JsonRpcSigner | ethers.ethers.providers.Web3Provider): ethers.ethers.Contract {
    return new ethers.Contract(projectCurrencyAddress, projectCurrencyAbi, signer);
  }

  public static getNetworkProvider(chainId?: number): ethers.ethers.providers.Web3Provider {
    if(chainId) {
      return new ethers.providers.Web3Provider(WalletService.ethereum, chainId);
    }

    return new ethers.providers.Web3Provider(WalletService.ethereum);
  }

  public static getSigner(chainId: number, address: string): ethers.ethers.providers.JsonRpcSigner {
    const networkProvider = WalletService.getNetworkProvider(chainId);

    return networkProvider.getSigner(address);
  }

  public static async allowanceContract(projectCurrencyAbi: any, projectCurrencyAddress: string,  projectChainId: number, ): Promise<ethers.ethers.Contract>  {
    const [address] = await WalletService.getNetworkData();
    const signer = WalletService.getSigner(projectChainId, address);

    return WalletService.getContract(projectCurrencyAddress, projectCurrencyAbi, signer);
  }

  public static async checkAllowance(allowanceContract: ethers.ethers.Contract, projectAddress: string, amount: number): Promise<WalletTokenData> {
    const [address] = await WalletService.getNetworkData();

    // token address
    const balance = await allowanceContract.balanceOf(address);
    // console.log("balance:", balance);

    const decimals = await allowanceContract.decimals();
    // console.log("decimals:", decimals);

    const value = ethers.utils.formatUnits(balance, decimals);
    // console.log("value:", value);

    // client address, smart contract
    const allowance = await allowanceContract.allowance(address, projectAddress);
    // console.log("allowance:", allowance);

    const allowanceValue = ethers.utils.formatUnits(allowance, decimals);
    // console.log("allowanceValue:", allowanceValue);

    const allowanceNumber = WalletService.toNumber(allowanceValue);
    // console.log("allowanceNumber:", allowanceNumber);

    const isTokenApproved = !!(allowanceNumber && allowanceNumber >= amount);

    return {
      balance: WalletService.toNumber(value),
      isTokenApproved,
      decimals,
    };
  }

  public static async approveToken(projectCurrencyAbi: any, projectCurrencyAddress: string, projectAddress: string, projectChainId: number, amount: number): Promise<string> {
    const networkProvider = new ethers.providers.Web3Provider(WalletService.ethereum);
    const providerNetwork = await networkProvider.getNetwork();

    await WalletService.checkNetwork(projectChainId, providerNetwork.chainId);
    const signer = networkProvider.getSigner();
    const contract = new ethers.Contract(projectCurrencyAddress, projectCurrencyAbi, signer);
    const decimals = await contract.decimals();

    const bigNum = ethers.utils.parseUnits(amount.toString(), decimals);
    const value = ethers.utils.hexlify(bigNum);

    let transaction;

    try {
      transaction = await contract.approve(projectAddress, value);
    } catch (e) {
      LoggerService.error('Error during approving tokens', e);
    }

    return transaction.hash;
  }

  public static getShortAddress(address: string): string {
    return `${address.substring(0, 6)}...${address.substring(address.length - 4)}`;
  }

  public static async checkNetwork(chainId: number, providerChainId: number): Promise<NetworkChangeStatus> {
    if (chainId && chainId !== providerChainId) {
      const id = chainId.toString(16);

      try {
        await WalletService.switchNetwork(id);

        return Promise.resolve('changed');
      } catch (error: any) {
        const { code } = error;

        if (code === 4902) {
          await WalletService.addNewNetwork(id, chainId);
          return Promise.resolve('initial');
        }

        LoggerService.error('Network changing was declined by user: ', error);
        return Promise.resolve('rejected');
      }
    } else {
      return Promise.resolve('initial');
    }
  }

  public static async switchNetwork(id: string) {
    return await WalletService.ethereum
    .request({
      method: 'wallet_switchEthereumChain',
      params: [{ chainId: `0x${id}` }],
    });
  }

  public static async addNewNetwork(id: string, chainId: number) {
    try {
      const networks = store.getState().wallet.networks;

      if (!networks.length) {
        return Promise.reject('Network list is empty');
      }

      const networkData = networks.find(el => el.chainId === chainId);

      if (!networkData) {
        return Promise.reject('Network does not found');
      }

      return await WalletService.ethereum.request({
        method: 'wallet_addEthereumChain',
        params: [
          {
            chainId: `0x${id}`,
            chainName: networkData.networkName,
            rpcUrls: [networkData.rpcUrl],
          },
        ],
      });
    } catch (addError) {
      return Promise.reject('Rejected by user');
    }
  }

  public static toNumber(bigNumber: BigNumberish): number {
    return parseFloat(bigNumber.toString());
  }
}
