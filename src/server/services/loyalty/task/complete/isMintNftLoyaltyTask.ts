import { Interface } from 'ethers';
import { LoyaltyTask } from '../../../../../db/entity';
import { Networks } from '../../../../../db/types/interfaces/blockchain.types';
import { MintNFTTaskBody } from '../../../../../db/types/interfaces/loyalty/tasks';
import { blockchainService } from '../../../blockchain/blockchain';

export const isMintNftLoyaltyTask = async (wallet: string, loyaltyTask: LoyaltyTask): Promise<{ status: boolean }> => {
  const body = loyaltyTask.body as MintNFTTaskBody;
  const chainId = body.chainId as Networks.WhiteBit;
  //TODO: contractAbi from constants
  const contractAbi = [];
  const eventName = 'NFTMinted';
  const contractAddress = body.contractAddress;

  const contractInterface = new Interface(contractAbi);

  const logs = await blockchainService.getEvents(contractAddress, chainId, {} as any, {
    eventName,
    args: { owner: wallet },
  });

  const status = logs.some((log) => {
    const parsed = contractInterface.parseLog({ data: log.data, topics: log.topics });
    return parsed && parsed.name.toLocaleLowerCase() == eventName.toLocaleLowerCase();
  });

  return {
    status,
  };
};
