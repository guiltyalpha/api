import { LoyaltyTask } from '../../../../../db/entity';
import { blockchainService } from '../../../blockchain.service';
import { BlockchainUserTaskBody } from '../../../../types/interfaces/loyalty/tasks';

export const isBlockchainUserLoyaltyTask = async (wallet: string, loyaltyTask: LoyaltyTask) => {
  const loyaltyTaskBody = loyaltyTask.body as BlockchainUserTaskBody;

  const walletTransactions = await blockchainService.getTransactionCount({
    wallet,
    chainId: loyaltyTaskBody.chainId,
  });

  const isRightTransacitionsCount = walletTransactions >= loyaltyTaskBody.minTransactions;
  return isRightTransacitionsCount;
};
