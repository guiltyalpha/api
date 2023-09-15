import { LoyaltyTask } from '../../../../../db/entity';
import { blockchainService } from '../../../blockchain/blockchain.service';
import { NativeHolderTaskBody } from '../../../../../db/types/interfaces/loyalty/tasks';
import { BadRequestError, BadRequestErrorKeys } from '../../../../errors';

export const isNativeHolderLoyaltyTask = async (wallet: string, loyaltyTask: LoyaltyTask) => {
  const loyaltyTaskBody = loyaltyTask.body as NativeHolderTaskBody;
  const value = await blockchainService.getNativeTokenBalance(wallet, loyaltyTaskBody.chainId);

  if (value != undefined && !(value >= loyaltyTaskBody.minValue))
    throw new BadRequestError(
      BadRequestErrorKeys.NotValidDataProvided,
      `Not enough native tokens. Your wallet: ${wallet}, your balance: ${value}`,
    );
  return true;
};
