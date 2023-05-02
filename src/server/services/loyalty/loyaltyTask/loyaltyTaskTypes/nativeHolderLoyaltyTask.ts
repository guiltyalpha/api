import { LoyaltyTask } from '../../../../../db/entity';
import { blockchainService } from '../../../blockchain.service';
import { NativeHolderTaskBody } from '../../../../types/interfaces/loyalty/tasks';

export const isNativeHolderLoyaltyTask = async (wallet: string, loyaltyTask: LoyaltyTask) => {
  const loyaltyTaskBody = loyaltyTask.body as NativeHolderTaskBody;

  const value = await blockchainService.getCoinsOfWallet({
    wallet,
    chainId: loyaltyTaskBody.chainId,
  });

  const isRightTransacitionsCount = value >= loyaltyTaskBody.minValue;
  return isRightTransacitionsCount;
};
