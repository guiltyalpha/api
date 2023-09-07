import { ethers } from 'ethers';
export class ZetaChainService {
  async getUsdBalance(walletAddress) {
    return 0;
  }

  async getNativeTokenBalance(walletAddress: string) {
    const provider = new ethers.JsonRpcProvider('https://rpc.ankr.com/zetachain_evm_testnet');
    let nativeTokenBalance = await provider.getBalance(walletAddress, 'latest');
    nativeTokenBalance = nativeTokenBalance / 10n ** 18n;
    return Number(nativeTokenBalance);
  }

  async getTokenBalanceOfWallet(tokenContractAddress: string, walletAddress: string) {
    const provider = new ethers.JsonRpcProvider('https://rpc.ankr.com/zetachain_evm_testnet');
    const contract = new ethers.Contract(tokenContractAddress, balanceOfAbi, provider);
    const result = await contract.balanceOf(walletAddress);
    return result;
  }

  async getTransactionCount(walletAddress: string) {
    const provider = new ethers.JsonRpcProvider('https://rpc.ankr.com/zetachain_evm_testnet');
    const transactionCount = await provider.getTransactionCount(walletAddress, 'latest');
    return transactionCount;
  }

  async getNFTCount(tokenContractAddress: string, walletAddress: string) {
    const provider = new ethers.JsonRpcProvider('https://rpc.ankr.com/zetachain_evm_testnet');
    const contract = new ethers.Contract(tokenContractAddress, balanceOfAbi, provider);
    const result = await contract.balanceOf(walletAddress);
    return result;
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
