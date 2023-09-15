import { ethers } from 'ethers';
import { Networks } from '../../../db/types/interfaces/blockchain.types';
import { constants } from '../../config/constants';
import { NotFoundError, NotFoundErrorKeys } from '../../errors/NotFoundError';

export class ZetaChainService {
  async getTransactionCount(walletAddress: string) {
    const network = constants.blockchain[Networks.ZetaTestnet];
    if (!network)
      throw new NotFoundError(NotFoundErrorKeys.NotFound, `Network with id ${Networks.ZetaTestnet} not implemented`);
    const { rpcUrl } = network;
    const provider = new ethers.JsonRpcProvider(rpcUrl);
    return await provider.getTransactionCount(walletAddress, 'latest');
  }

  async getNativeTokenBalance(walletAddress: string) {
    const network = constants.blockchain[Networks.ZetaTestnet];
    if (!network)
      throw new NotFoundError(NotFoundErrorKeys.NotFound, `Network with id ${Networks.ZetaTestnet} not implemented`);
    const { rpcUrl } = network;
    const provider = new ethers.JsonRpcProvider(rpcUrl);
    const nativeTokenBalance = Number(await provider.getBalance(walletAddress, 'latest'));
    return nativeTokenBalance / 10 ** 18;
  }

  async getERC20TokenBalance(tokenContractAddress: string, walletAddress: string) {
    const network = constants.blockchain[Networks.ZetaTestnet];
    if (!network)
      throw new NotFoundError(NotFoundErrorKeys.NotFound, `Network with id ${Networks.ZetaTestnet} not implemented`);
    const { rpcUrl } = network;
    const provider = new ethers.JsonRpcProvider(rpcUrl);
    const contract = new ethers.Contract(tokenContractAddress, erc20Abi, provider);
    const result = Number(await contract.balanceOf(walletAddress));
    const decimals = Number(await contract.decimals());
    return result / 10 ** decimals;
  }

  async getERC721TokenBalance(tokenContractAddress: string, walletAddress: string) {
    const network = constants.blockchain[Networks.ZetaTestnet];
    if (!network)
      throw new NotFoundError(NotFoundErrorKeys.NotFound, `Network with id ${Networks.ZetaTestnet} not implemented`);
    const { rpcUrl } = network;
    const provider = new ethers.JsonRpcProvider(rpcUrl);
    const contract = new ethers.Contract(tokenContractAddress, erc721Abi, provider);
    const result = await contract.balanceOf(walletAddress);
    return Number(result);
  }

  async getUsdBalance(walletAddress) {
    return 0;
  }
}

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
