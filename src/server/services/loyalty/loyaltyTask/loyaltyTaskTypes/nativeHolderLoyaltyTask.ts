import { LoyaltyTask } from '../../../../../db/entity';
import { blockchainService } from '../../../blockchain.service';
import { NativeHolderTaskBody } from '../../../../types/interfaces/loyalty/tasks';

export const isNativeHolderLoyaltyTask = async (wallet: string, loyaltyTask: LoyaltyTask) => {
  const loyaltyTaskBody = loyaltyTask.body as NativeHolderTaskBody;

  const value = await blockchainService.getCoinsOfWallet({
    wallet,
    chainId: loyaltyTaskBody.chainId,
  });

  if (!(value >= loyaltyTaskBody.minValue))
    throw new Error(`Not enough native tokens. Your wallet: ${wallet}, your balance: ${value}`);
  return true;
};
