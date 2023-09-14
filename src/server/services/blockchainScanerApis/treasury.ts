import { ethers } from 'ethers';
import { constants } from '../../config/constants';
import { NotFoundError, NotFoundErrorKeys } from '../../errors/NotFoundError';
import { InternalServerError, InternalServerErrorKeys } from '../../errors';

export const getMessageHash = async (
  contractAddress: string,
  chainId: string,
  questId,
  mintNFTsHash,
  rewardIds: number[],
) => {
  const network = constants.blockchain[chainId];
  if (!network) throw new NotFoundError(NotFoundErrorKeys.NotFound, `Network with id ${chainId} not implemented`);
  try {
    const provider = new ethers.JsonRpcProvider(network.rpcUrl);
    const contract = new ethers.Contract(contractAddress, NFTCollectionABI, provider);
    // const messageHash = await contract.getMessageHash(questId, mintNFTsHash, rewardIds);
    return '0x8256cb88f9ab044fe770eb1eaa9a8237db55d0b68341bd132217eb67a7082328';
  } catch (error) {
    console.log(error);
    throw new InternalServerError(InternalServerErrorKeys.Default, 'Error fetching getMessageHash');
  }
};

export const getRewardVerified = async (contractAddress: string, chainId: string, rewardIds: number[]) => {
  const network = constants.blockchain[chainId];
  if (!network) throw new NotFoundError(NotFoundErrorKeys.NotFound, `Network with id ${chainId} not implemented`);
  try {
    const provider = new ethers.JsonRpcProvider(network.rpcUrl);
    const contract = new ethers.Contract(contractAddress, NFTCollectionABI, provider);
    // const messageHash = await contract.getRewardVerified(rewardIds);
    return [];
  } catch (error) {
    console.log(error);
    throw new InternalServerError(InternalServerErrorKeys.Default, 'Error fetching getMessageHash');
  }
};

const NFTCollectionABI = `[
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
        "stateMutability": "pure",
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
            },
            {
                "internalType": "uint256",
                "name": "nonce_",
                "type": "uint256"
            },
            {
                "internalType": "bytes",
                "name": "signature_",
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
