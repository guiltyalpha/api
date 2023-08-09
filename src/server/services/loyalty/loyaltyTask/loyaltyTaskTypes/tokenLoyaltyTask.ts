import { LoyaltyTask } from '../../../../../db/entity';
import { blockchainService } from '../../../blockchain.service';
import { TokenTaskBody } from '../../../../../db/types/interfaces/loyalty/tasks';
import { BadRequestError, BadRequestErrorKeys } from '../../../../errors';

export const isTokenLoyaltyTask = async (wallet: string, loyaltyTask: LoyaltyTask, isNft?: boolean) => {
  const loyaltyTaskBody = loyaltyTask.body as TokenTaskBody;

  const tokenBalance = await blockchainService.getTokenBalanceOfWallet({
    wallet,
    chainId: loyaltyTaskBody.chainId,
    isNft,
    tokenAddress: loyaltyTaskBody.address,
  });

  if (!(tokenBalance >= loyaltyTaskBody.minTokenAmount))
    throw new BadRequestError(
      BadRequestErrorKeys.NotValidDataProvided,
      `Not enough tokens balance. Your wallet: ${wallet}, your balance: ${tokenBalance}, minimal amount: ${loyaltyTaskBody.minTokenAmount}`,
    );
  return true;
};
