import { Interface } from 'ethers';
import { LoyaltyTask } from '../../../../../db/entity';
import { Networks } from '../../../../../db/types/interfaces/blockchain.types';
import { TransferNFTTaskBody } from '../../../../../db/types/interfaces/loyalty/tasks';
import { blockchainService } from '../../../blockchain/blockchain';

export const isTransferNftLoyaltyTask = async (
  wallet: string,
  loyaltyTask: LoyaltyTask,
  requestBody,
): Promise<{ status: boolean }> => {
  //!!
  console.log(requestBody);
  //!!
  const body = loyaltyTask.body as TransferNFTTaskBody;
  const chainId = body.chainId as Networks.WhiteBit;
  //TODO: contractAbi from constants
  const contractAbi = [];
  const eventName = 'minted';
  const contractAddress = body.contractAddress;

  const contractInterface = new Interface(contractAbi);

  const logs = await blockchainService.getEventLogs(contractAddress, wallet, chainId);

  const status = logs.some((log) => {
    const parsed = contractInterface.parseLog({ data: log.data, topics: log.topics });
    return parsed && parsed.name.toLocaleLowerCase() == eventName.toLocaleLowerCase();
  });

  return {
    status,
  };
};
