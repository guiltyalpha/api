import { LoyaltyTask } from '../../../../../db/entity';
import { blockchainService } from '../../../blockchain.service';
import { ValueHolderTaskBody } from '../../../../types/interfaces/loyalty/tasks';

export const isValueHolderLoyaltyTask = async (wallet: string, loyaltyTask: LoyaltyTask) => {
  const loyaltyTaskBody = loyaltyTask.body as ValueHolderTaskBody;

  const walletTransactions = await blockchainService.getValuesInUsd({
    wallet,
    chainId: loyaltyTaskBody.chainId,
  });

  const isRightTransacitionsCount = walletTransactions >= loyaltyTaskBody.minUSDValue;
  return isRightTransacitionsCount;
};
