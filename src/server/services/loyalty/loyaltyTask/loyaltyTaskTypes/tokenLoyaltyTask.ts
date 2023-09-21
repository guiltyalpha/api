import { LoyaltyTask } from '../../../../../db/entity';
import { blockchainService } from '../../../blockchain/blockchain';
import { TokenTaskBody } from '../../../../../db/types/interfaces/loyalty/tasks';

export const isTokenLoyaltyTask = async (wallet: string, loyaltyTask: LoyaltyTask, isNft?: boolean) => {
  const loyaltyTaskBody = loyaltyTask.body as TokenTaskBody;
  const tokenBalance = await blockchainService.getERC20TokenBalance(
    loyaltyTaskBody.address,
    wallet,
    loyaltyTaskBody.chainId,
  );

  const json = {
    tokenBalance,
    wallet,
  };

  if (tokenBalance && tokenBalance >= loyaltyTaskBody.minTokenAmount) {
    return { status: true, json };
  }

  return { status: false, json };
};
