// import { Interface } from 'ethers';
import { LoyaltyTask } from '../../../../../db/entity';
import { Networks } from '../../../../../db/types/interfaces/blockchain.types';
import { AddNetworkLoyaltyTaskBody } from '../../../../../db/types/interfaces/loyalty/tasks';
// import { blockchainService } from '../../../blockchain/blockchain';

export const addNetworkLoyaltyTask = async (wallet: string, loyaltyTask: LoyaltyTask): Promise<{ status: boolean }> => {
  const body = loyaltyTask.body as AddNetworkLoyaltyTaskBody;
  console.log(body);
  const chainId = body.chainId as Networks.WhiteBit;
  console.log(chainId);

  try {
    console.log('Hello World');
    //   await IsEthereumAddress.request({
    //       method: 'wallet_addEthereumChain',
    //       params: [
    //           chainId: chainId
    //       ]
    //   })
  } catch (error) {
    console.log(`error occurred while adding new network with chainId: ${chainId}, error: ${error.message}`);
  }

  return {
    status: true,
  };
};
