import { LoyaltyTask } from '../../../../../db/entity';
import { BlockchainUserTaskBody } from '../../../../../shared/types/interfaces/loyalty/tasks';
import { blockchainService } from '../../../blockchain.service';

export const isBlockchainUserLoyaltyTask = async (wallet: string, loyaltyTask: LoyaltyTask) => {
  const loyaltyTaskBody = loyaltyTask.body as BlockchainUserTaskBody;

  const walletTransactions = await blockchainService.getTransactionCount({
    wallet,
    chainId: loyaltyTaskBody.chainId,
  });

  const isRightTransacitionsCount = walletTransactions >= loyaltyTaskBody.minTransactions;
  return isRightTransacitionsCount;
};
