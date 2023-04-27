import { LoyaltyTask } from '../../../../../db/entity';
import { TokenTaskBody } from '../../../../../shared/types/interfaces/loyalty/tasks';
import { blockchainService } from '../../../blockchain.service';

export const isTokenLoyaltyTask = async (wallet: string, loyaltyTask: LoyaltyTask, isNft?: boolean) => {
  const loyaltyTaskBody = loyaltyTask.body as TokenTaskBody;

  const tokenBalance = await blockchainService.getERC20TokenBalanceOfWallet({
    wallet,
    chainId: loyaltyTaskBody.chainId,
    isNft,
    tokenAddress: loyaltyTaskBody.address,
  });

  const isTokenRightBalance = tokenBalance >= loyaltyTaskBody.minTokenAmount;
  return isTokenRightBalance;
};
