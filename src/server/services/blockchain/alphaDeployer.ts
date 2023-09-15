import axios from 'axios';
import Web3 from 'web3';
const web3 = new Web3();

import { constants } from '../../config/constants';
import { NotFoundError, NotFoundErrorKeys } from '../../errors/NotFoundError';
import { InternalServerError, InternalServerErrorKeys } from '../../errors';
import { ethers } from 'ethers';

export const getHashFromDeployer = async (contractAddress: string, chainId: string, hashBody) => {
  const network = constants.blockchain[chainId];
  if (!network) throw new NotFoundError(NotFoundErrorKeys.NotFound, `Network with id ${chainId} not implemented`);
  try {
    const userId: any = hashBody.userId;
    const collectionId: any = hashBody.collectionId;
    const name = hashBody.name;
    const symbol = hashBody.symbol;
    const baseUri = hashBody.baseUri;
    const transferable = hashBody.transferable;

    const provider = new ethers.JsonRpcProvider(network.rpcUrl);
    const contract = new ethers.Contract(contractAddress, alphaDeployerAbi, provider);
    const result = await contract.getMessageHash(userId, collectionId, name, symbol, baseUri, transferable);
    return result;
  } catch (error) {
    throw new InternalServerError(InternalServerErrorKeys.Default, 'Error fetching getHashFromDeployer');
  }
};

export const getCreatorCollections = async (contractAddress: string, chainId: string, investorId: any) => {
  const network = constants.blockchain[chainId];
  if (!network) throw new NotFoundError(NotFoundErrorKeys.NotFound, `Network with id ${chainId} not implemented`);
  try {
    const provider = new ethers.JsonRpcProvider(network.rpcUrl);
    const contract = new ethers.Contract(contractAddress, alphaDeployerAbi, provider);
    const creatorCollections: any = [];
    const result = await contract.getCreatorCollections(investorId);
    for (const elem of result) {
      creatorCollections.push([Number(elem[0]), elem[1]]);
    }
    return creatorCollections;
  } catch (error) {
    throw new InternalServerError(InternalServerErrorKeys.Default, 'Error fetching getCreatorCollections');
  }
};

const alphaDeployerAbi = `[
  {
      "inputs": [
          {
              "internalType": "address",
              "name": "alphaStorageAddress_",
              "type": "address"
          }
      ],
      "stateMutability": "nonpayable",
      "type": "constructor"
  },
  {
      "anonymous": false,
      "inputs": [
          {
              "indexed": true,
              "internalType": "address",
              "name": "previousOwner",
              "type": "address"
          },
          {
              "indexed": true,
              "internalType": "address",
              "name": "newOwner",
              "type": "address"
          }
      ],
      "name": "OwnershipTransferred",
      "type": "event"
  },
  {
      "anonymous": false,
      "inputs": [
          {
              "indexed": false,
              "internalType": "address",
              "name": "account",
              "type": "address"
          }
      ],
      "name": "Paused",
      "type": "event"
  },
  {
      "anonymous": false,
      "inputs": [
          {
              "indexed": false,
              "internalType": "address",
              "name": "account",
              "type": "address"
          }
      ],
      "name": "Unpaused",
      "type": "event"
  },
  {
      "inputs": [
          {
              "internalType": "uint256",
              "name": "userId_",
              "type": "uint256"
          },
          {
              "internalType": "uint256",
              "name": "collectionId_",
              "type": "uint256"
          },
          {
              "internalType": "string",
              "name": "name_",
              "type": "string"
          },
          {
              "internalType": "string",
              "name": "symbol_",
              "type": "string"
          },
          {
              "internalType": "string",
              "name": "baseUri_",
              "type": "string"
          },
          {
              "internalType": "bool",
              "name": "transferable_",
              "type": "bool"
          },
          {
              "internalType": "bytes",
              "name": "signature_",
              "type": "bytes"
          }
      ],
      "name": "deploy",
      "outputs": [
          {
              "internalType": "address",
              "name": "",
              "type": "address"
          }
      ],
      "stateMutability": "nonpayable",
      "type": "function"
  },
  {
      "inputs": [
          {
              "internalType": "uint256",
              "name": "collectionId_",
              "type": "uint256"
          }
      ],
      "name": "getCollectionCreator",
      "outputs": [
          {
              "internalType": "uint256",
              "name": "",
              "type": "uint256"
          }
      ],
      "stateMutability": "view",
      "type": "function"
  },
  {
      "inputs": [
          {
              "internalType": "uint256",
              "name": "userId_",
              "type": "uint256"
          }
      ],
      "name": "getCreatorCollections",
      "outputs": [
          {
              "components": [
                  {
                      "internalType": "uint256",
                      "name": "collectionId",
                      "type": "uint256"
                  },
                  {
                      "internalType": "address",
                      "name": "collectionAddress",
                      "type": "address"
                  }
              ],
              "internalType": "struct AlphaDeployer.Collection[]",
              "name": "",
              "type": "tuple[]"
          }
      ],
      "stateMutability": "view",
      "type": "function"
  },
  {
      "inputs": [
          {
              "internalType": "uint256",
              "name": "userId_",
              "type": "uint256"
          },
          {
              "internalType": "uint256",
              "name": "collectionId_",
              "type": "uint256"
          },
          {
              "internalType": "string",
              "name": "name_",
              "type": "string"
          },
          {
              "internalType": "string",
              "name": "symbol_",
              "type": "string"
          },
          {
              "internalType": "string",
              "name": "baseUri_",
              "type": "string"
          },
          {
              "internalType": "bool",
              "name": "transferable_",
              "type": "bool"
          }
      ],
      "name": "getMessageHash",
      "outputs": [
          {
              "internalType": "bytes32",
              "name": "",
              "type": "bytes32"
          }
      ],
      "stateMutability": "view",
      "type": "function"
  },
  {
      "inputs": [],
      "name": "owner",
      "outputs": [
          {
              "internalType": "address",
              "name": "",
              "type": "address"
          }
      ],
      "stateMutability": "view",
      "type": "function"
  },
  {
      "inputs": [],
      "name": "pause",
      "outputs": [],
      "stateMutability": "nonpayable",
      "type": "function"
  },
  {
      "inputs": [],
      "name": "paused",
      "outputs": [
          {
              "internalType": "bool",
              "name": "",
              "type": "bool"
          }
      ],
      "stateMutability": "view",
      "type": "function"
  },
  {
      "inputs": [],
      "name": "renounceOwnership",
      "outputs": [],
      "stateMutability": "nonpayable",
      "type": "function"
  },
  {
      "inputs": [
          {
              "internalType": "address",
              "name": "alphaStorageAddress_",
              "type": "address"
          }
      ],
      "name": "setAlphaStorage",
      "outputs": [],
      "stateMutability": "nonpayable",
      "type": "function"
  },
  {
      "inputs": [
          {
              "internalType": "address",
              "name": "newOwner",
              "type": "address"
          }
      ],
      "name": "transferOwnership",
      "outputs": [],
      "stateMutability": "nonpayable",
      "type": "function"
  },
  {
      "inputs": [],
      "name": "unpause",
      "outputs": [],
      "stateMutability": "nonpayable",
      "type": "function"
  }
]`;
