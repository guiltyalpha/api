import { ethers } from 'ethers';
import { constants } from '../../config/constants';
import { NotFoundError, NotFoundErrorKeys } from '../../errors/NotFoundError';
import { InternalServerError, InternalServerErrorKeys } from '../../errors';

export const getMessageHash = async (
  contractAddress: string,
  chainId: string,
  questId: number,
  mintNFTsHash: string,
  rewardIds: number[],
) => {
  const network = constants.blockchain[chainId];
  if (!network) throw new NotFoundError(NotFoundErrorKeys.NotFound, `Network with id ${chainId} not implemented`);
  try {
    const provider = new ethers.JsonRpcProvider(network.rpcUrl);
    const contract = new ethers.Contract(contractAddress, abi, provider);
    const messageHash = await contract.getVerificationHash(questId, rewardIds, mintNFTsHash);
    return messageHash;
  } catch (error) {
    console.log(error);
    throw new InternalServerError(InternalServerErrorKeys.Default, 'Error fetching getMessageHash');
  }
};

export const getRewardVerified = async (
  contractAddress: string,
  chainId: string,
  rewardIds: number[],
): Promise<boolean[]> => {
  const network = constants.blockchain[chainId];
  if (!network) throw new NotFoundError(NotFoundErrorKeys.NotFound, `Network with id ${chainId} not implemented`);
  try {
    const provider = new ethers.JsonRpcProvider(network.rpcUrl);
    const contract = new ethers.Contract(contractAddress, abi, provider);
    const rewardStatuses = await contract.getRewardStatuses(rewardIds);
    return rewardStatuses;
  } catch (error) {
    console.log(error);
    throw new InternalServerError(InternalServerErrorKeys.Default, 'Error fetching getRewardVerified');
  }
};

const abi = `[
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
                "name": "questId_",
                "type": "uint256"
            },
            {
                "internalType": "address",
                "name": "token_",
                "type": "address"
            },
            {
                "internalType": "uint256[]",
                "name": "tokenIds_",
                "type": "uint256[]"
            },
            {
                "internalType": "uint256[]",
                "name": "tokenAmounts_",
                "type": "uint256[]"
            }
        ],
        "name": "addERC1155Reward",
        "outputs": [],
        "stateMutability": "nonpayable",
        "type": "function"
    },
    {
        "inputs": [
            {
                "internalType": "uint256",
                "name": "questId_",
                "type": "uint256"
            },
            {
                "internalType": "address",
                "name": "token_",
                "type": "address"
            },
            {
                "internalType": "uint256",
                "name": "amount_",
                "type": "uint256"
            }
        ],
        "name": "addERC20Reward",
        "outputs": [],
        "stateMutability": "nonpayable",
        "type": "function"
    },
    {
        "inputs": [
            {
                "internalType": "uint256",
                "name": "questId_",
                "type": "uint256"
            },
            {
                "internalType": "address",
                "name": "token_",
                "type": "address"
            },
            {
                "internalType": "uint256[]",
                "name": "tokenIds_",
                "type": "uint256[]"
            }
        ],
        "name": "addERC721Reward",
        "outputs": [],
        "stateMutability": "nonpayable",
        "type": "function"
    },
    {
        "inputs": [
            {
                "internalType": "uint256",
                "name": "questId_",
                "type": "uint256"
            },
            {
                "internalType": "uint256",
                "name": "investorId_",
                "type": "uint256"
            },
            {
                "internalType": "address",
                "name": "token_",
                "type": "address"
            },
            {
                "internalType": "uint256[]",
                "name": "tokenIds_",
                "type": "uint256[]"
            },
            {
                "internalType": "uint256[]",
                "name": "tokenAmounts_",
                "type": "uint256[]"
            },
            {
                "internalType": "bytes",
                "name": "signature_",
                "type": "bytes"
            }
        ],
        "name": "claimERC1155Reward",
        "outputs": [],
        "stateMutability": "nonpayable",
        "type": "function"
    },
    {
        "inputs": [
            {
                "internalType": "uint256",
                "name": "questId_",
                "type": "uint256"
            },
            {
                "internalType": "uint256",
                "name": "investorId_",
                "type": "uint256"
            },
            {
                "internalType": "address",
                "name": "token_",
                "type": "address"
            },
            {
                "internalType": "uint256",
                "name": "amount_",
                "type": "uint256"
            },
            {
                "internalType": "bytes",
                "name": "signature_",
                "type": "bytes"
            }
        ],
        "name": "claimERC20Reward",
        "outputs": [],
        "stateMutability": "nonpayable",
        "type": "function"
    },
    {
        "inputs": [
            {
                "internalType": "uint256",
                "name": "questId_",
                "type": "uint256"
            },
            {
                "internalType": "uint256",
                "name": "investorId_",
                "type": "uint256"
            },
            {
                "internalType": "address",
                "name": "token_",
                "type": "address"
            },
            {
                "internalType": "uint256[]",
                "name": "tokenIds",
                "type": "uint256[]"
            },
            {
                "internalType": "bytes",
                "name": "signature_",
                "type": "bytes"
            }
        ],
        "name": "claimERC721Reward",
        "outputs": [],
        "stateMutability": "nonpayable",
        "type": "function"
    },
    {
        "inputs": [
            {
                "internalType": "uint256",
                "name": "questId_",
                "type": "uint256"
            },
            {
                "internalType": "address",
                "name": "token_",
                "type": "address"
            }
        ],
        "name": "getQuestERC1155Rewards",
        "outputs": [
            {
                "components": [
                    {
                        "internalType": "uint256",
                        "name": "tokenId",
                        "type": "uint256"
                    },
                    {
                        "internalType": "uint256",
                        "name": "amount",
                        "type": "uint256"
                    }
                ],
                "internalType": "struct AlphaTreasury.ERC1155Reward[]",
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
                "name": "questId_",
                "type": "uint256"
            },
            {
                "internalType": "address",
                "name": "token_",
                "type": "address"
            }
        ],
        "name": "getQuestERC20Rewards",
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
                "name": "questId_",
                "type": "uint256"
            },
            {
                "internalType": "address",
                "name": "token_",
                "type": "address"
            }
        ],
        "name": "getQuestERC721Rewards",
        "outputs": [
            {
                "internalType": "uint256[]",
                "name": "",
                "type": "uint256[]"
            }
        ],
        "stateMutability": "view",
        "type": "function"
    },
    {
        "inputs": [
            {
                "internalType": "uint256[]",
                "name": "rewardIds_",
                "type": "uint256[]"
            }
        ],
        "name": "getRewardStatuses",
        "outputs": [
            {
                "internalType": "bool[]",
                "name": "",
                "type": "bool[]"
            }
        ],
        "stateMutability": "view",
        "type": "function"
    },
    {
        "inputs": [
            {
                "internalType": "uint256",
                "name": "questId_",
                "type": "uint256"
            },
            {
                "internalType": "uint256[]",
                "name": "rewardsIds_",
                "type": "uint256[]"
            },
            {
                "internalType": "bytes32",
                "name": "rewardHash_",
                "type": "bytes32"
            }
        ],
        "name": "getVerificationHash",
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
        "inputs": [
            {
                "internalType": "uint256",
                "name": "questId_",
                "type": "uint256"
            },
            {
                "internalType": "address",
                "name": "token_",
                "type": "address"
            },
            {
                "internalType": "uint256",
                "name": "quantity_",
                "type": "uint256"
            },
            {
                "internalType": "uint256[]",
                "name": "rewardIds_",
                "type": "uint256[]"
            },
            {
                "internalType": "uint256",
                "name": "nonce_",
                "type": "uint256"
            },
            {
                "internalType": "bytes",
                "name": "collectionSignature_",
                "type": "bytes"
            },
            {
                "internalType": "bytes",
                "name": "treasurySignature_",
                "type": "bytes"
            }
        ],
        "name": "mintERC721Reward",
        "outputs": [],
        "stateMutability": "nonpayable",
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
