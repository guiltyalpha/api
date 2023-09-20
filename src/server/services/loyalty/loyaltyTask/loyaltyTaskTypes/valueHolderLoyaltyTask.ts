import { LoyaltyTask } from '../../../../../db/entity';
import { blockchainService } from '../../../blockchain/blockchain';
import { ValueHolderTaskBody } from '../../../../../db/types/interfaces/loyalty/tasks';
import { BadRequestError, BadRequestErrorKeys } from '../../../../errors';

export const isValueHolderLoyaltyTask = async (wallet: string, loyaltyTask: LoyaltyTask) => {
  const loyaltyTaskBody = loyaltyTask.body as ValueHolderTaskBody;
  const usdValue = await blockchainService.getValuesInUsd(wallet, loyaltyTaskBody.chainId);

  if (!(usdValue >= loyaltyTaskBody.minUSDValue))
    throw new BadRequestError(
      BadRequestErrorKeys.NotValidDataProvided,
      `Not enough value in USD. Your wallet: ${wallet}, your balance: ${usdValue}`,
    );

  return {
    status: true,
    json: { usdValue, wallet },
  };
};
