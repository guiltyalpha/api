import axios from 'axios';
import { getConfig } from '../../config';
const { FRONTEND_DOMAIN } = getConfig();

const API_KEY = '9d6d3f4f-d6fb-4c2d-9edf-cd2cf7d67d8e'; // Replace with your API Key
const baseUrl = 'https://www.oklink.com'; // Replace with OkLink's actual base API URL

export const getNativeTokenBalance = async (walletAddress) => {
  try {
    const response = await axios.get(`${baseUrl}/api/v5/explorer/address/address-summary`, {
      headers: {
        'Ok-Access-Key': `${API_KEY}`,
      },
      params: {
        chainShortName: 'oktc',
        address: walletAddress,
        // protocolType: 'token_20',
      },
    });

    return response.data.data[0].balance; // Adjust based on actual response structure
  } catch (error) {
    console.log(error);
  }
};

export const getTransactionCount = async (walletAddress) => {
  try {
    const response = await axios.get(`${baseUrl}/api/v5/explorer/address/normal-transaction-list`, {
      headers: {
        'Ok-Access-Key': `${API_KEY}`,
      },
      params: {
        chainShortName: 'oktc',
        address: walletAddress,
        limit: 1,
      },
    });

    return response.data.data[0].totalPage;
  } catch (error) {
    console.log(error);
  }
};

export const getTokenBalanceOfWallet = async (tokenContractAddress, walletAddress) => {
  try {
    const response = await axios.get(`${baseUrl}/api/v5/explorer/address/address-balance-fills`, {
      headers: {
        'Ok-Access-Key': `${API_KEY}`,
      },
      params: {
        chainShortName: 'oktc',
        address: walletAddress,
        protocolType: 'token_20',
        tokenContractAddress: tokenContractAddress,
      },
    });

    return response.data.data[0].tokenList[0].holdingAmount;
  } catch (error) {
    console.log(error);
  }
};

export const getNFTCount = async (tokenContractAddress, walletAddress) => {
  try {
    const response = await axios.get(`${baseUrl}/api/v5/explorer/nft/address-balance-fills`, {
      headers: {
        'Ok-Access-Key': `${API_KEY}`,
      },
      params: {
        chainShortName: 'oktc',
        address: walletAddress,
        limit: 1,
        protocolType: 'token_721',
        tokenContractAddress: tokenContractAddress,
      },
    });

    return response.data.data[0].totalPage;
  } catch (error) {
    console.log(error);
  }
};

// const main = async () => {
//     const balance = await getNFTCount('0x9EB0578a3E2ADfAeCaAd7BF5bC2a317f9Cb0BCA7', '0x09c28215995df352D2454ce3477dEB44eE60332A');
//     console.log('len', balance);
// }

// main();
