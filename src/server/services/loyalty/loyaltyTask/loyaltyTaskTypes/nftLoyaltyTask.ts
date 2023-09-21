import { LoyaltyTask } from '../../../../../db/entity';
import { blockchainService } from '../../../blockchain/blockchain';
import { NFTTaskBody, TokenTaskBody } from '../../../../../db/types/interfaces/loyalty/tasks';

export const isNftLoyaltyTask = async (wallet: string, loyaltyTask: LoyaltyTask, isNft?: boolean) => {
  const loyaltyTaskBody = loyaltyTask.body as NFTTaskBody;
  const tokenBalance = await blockchainService.getERC721TokenBalance(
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
