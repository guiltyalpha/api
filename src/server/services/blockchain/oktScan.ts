import axios from 'axios';
import { getConfig } from '../../config';
import { InternalServerError, InternalServerErrorKeys } from '../../errors';
const { X42_SCAN_API_KEY } = getConfig();
export class OktChainService {
  private API_KEY;
  private BASE_URL = 'https://www.oklink.com';

  constructor() {
    this.API_KEY = X42_SCAN_API_KEY || '';
  }

  async _makeRequest(endpoint, params = {}) {
    try {
      const response = await axios.get(`${this.BASE_URL}${endpoint}`, {
        headers: {
          'Ok-Access-Key': this.API_KEY,
        },
        params: {
          chainShortName: 'oktc',
          ...params,
        },
      });
      return response.data.data[0];
    } catch (error) {
      throw new InternalServerError(InternalServerErrorKeys.Default, 'Error while axios call to okt-scan');
    }
  }

  async getNativeTokenBalance(walletAddress) {
    const data = await this._makeRequest('/api/v5/explorer/address/address-summary', { address: walletAddress });
    return data.balance;
  }

  // TODO: 10,000 is the maximum number of transactions that can be returned
  async getTransactionCount(walletAddress) {
    const data = await this._makeRequest('/api/v5/explorer/address/normal-transaction-list', {
      address: walletAddress,
      limit: 1,
    });
    return data.totalPage;
  }

  async getUsdBalance(walletAddress) {
    const nativeTokenBalance = await this.getNativeTokenBalance(walletAddress);
    const response = await axios.get(`https://api.coingecko.com/api/v3/simple/price?ids=oec-token&vs_currencies=usd`);
    const pricePerCoin = response.data['oec-token'].usd;

    return pricePerCoin * nativeTokenBalance;
  }

  async getERC20TokenBalance(tokenContractAddress, walletAddress) {
    const data = await this._makeRequest('/api/v5/explorer/address/address-balance-fills', {
      address: walletAddress,
      protocolType: 'token_20',
      tokenContractAddress: tokenContractAddress,
    });
    return data.tokenList[0].holdingAmount;
  }

  async getNFTCount(tokenContractAddress, walletAddress) {
    const data = await this._makeRequest('/api/v5/explorer/nft/address-balance-fills', {
      address: walletAddress,
      limit: 1,
      protocolType: 'token_721',
      tokenContractAddress: tokenContractAddress,
    });
    return data.totalPage;
  }
}
