import { LoyaltyTask } from '../../../../../db/entity';
import { blockchainService } from '../../../blockchain.service';
import { TokenTaskBody } from '../../../../types/interfaces/loyalty/tasks';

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
