import { LoyaltyTask } from '../../../../../db/entity';
import { blockchainService } from '../../../blockchain/blockchain.service';
import { TokenTaskBody } from '../../../../../db/types/interfaces/loyalty/tasks';

export const isTokenLoyaltyTask = async (wallet: string, loyaltyTask: LoyaltyTask, isNft?: boolean) => {
  const loyaltyTaskBody = loyaltyTask.body as TokenTaskBody;
  const tokenBalance = await blockchainService.getTokenBalanceOfWallet(
    loyaltyTaskBody.address,
    wallet,
    loyaltyTaskBody.chainId,
    isNft,
  );

  if (tokenBalance && tokenBalance >= loyaltyTaskBody.minTokenAmount) {
    return true;
  } else {
    return false;
  }
};
