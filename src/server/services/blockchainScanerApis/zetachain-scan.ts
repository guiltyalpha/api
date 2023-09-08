import { ethers } from 'ethers';
export class ZetaChainService {
  async getUsdBalance(walletAddress) {
    return 0;
  }

  async getNativeTokenBalance(walletAddress: string) {
    const provider = new ethers.JsonRpcProvider('https://zetachain-athens-evm.blockpi.network/v1/rpc/public');
    let nativeTokenBalance = await provider.getBalance(walletAddress, 'latest');
    nativeTokenBalance = nativeTokenBalance / 10n ** 18n;
    return Number(nativeTokenBalance);
  }

  async getTokenBalanceOfWallet(tokenContractAddress: string, walletAddress: string) {
    const provider = new ethers.JsonRpcProvider('https://zetachain-athens-evm.blockpi.network/v1/rpc/public');
    const contract = new ethers.Contract(tokenContractAddress, balanceOfAbi, provider);
    const result = await contract.balanceOf(walletAddress);
    return Number(result);
  }

  async getTransactionCount(walletAddress: string) {
    const provider = new ethers.JsonRpcProvider('https://zetachain-athens-evm.blockpi.network/v1/rpc/public');
    const transactionCount = await provider.getTransactionCount(walletAddress, 'latest');
    return transactionCount;
  }

  async getNFTCount(tokenContractAddress: string, walletAddress: string) {
    const provider = new ethers.JsonRpcProvider('https://zetachain-athens-evm.blockpi.network/v1/rpc/public');
    const contract = new ethers.Contract(tokenContractAddress, balanceOfAbi, provider);
    const result = await contract.balanceOf(walletAddress);
    return Number(result);
  }
}

const balanceOfAbi = `[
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
