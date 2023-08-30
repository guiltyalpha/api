import { LoyaltyTask } from '../../../../../db/entity';
import { blockchainService } from '../../../blockchain.service';
import { TokenTaskBody } from '../../../../../db/types/interfaces/loyalty/tasks';
import { BadRequestError, BadRequestErrorKeys } from '../../../../errors';
import { constants } from '../../../../config/constants';
import { getNFTCount, getTokenBalanceOfWallet } from '../../../blockchainScanerApis';
import { Networks } from '../../../../../db/types/interfaces/blockchain.types';
import { OktChainService } from '../../../blockchainScanerApis/okt-scan';
const OktChain = new OktChainService();

export const isTokenLoyaltyTask = async (wallet: string, loyaltyTask: LoyaltyTask, isNft?: boolean) => {
  const loyaltyTaskBody = loyaltyTask.body as TokenTaskBody;
  let tokenBalance: number | undefined = 0;

  if (Object.keys(constants.blockchain).includes(loyaltyTaskBody.chainId)) {
    tokenBalance = isNft
      ? await getNFTCount(loyaltyTaskBody.address, wallet, loyaltyTaskBody.chainId, loyaltyTaskBody.decimals)
      : await getTokenBalanceOfWallet(
          loyaltyTaskBody.address,
          wallet,
          loyaltyTaskBody.chainId,
          loyaltyTaskBody.decimals,
        );
  } else if (loyaltyTaskBody.chainId == Networks.OKT) {
    tokenBalance = isNft
      ? await OktChain.getNFTCount(loyaltyTaskBody.address, wallet)
      : await OktChain.getTokenBalanceOfWallet(loyaltyTaskBody.address, wallet);
  } else {
    tokenBalance = await blockchainService.getTokenBalanceOfWallet({
      wallet,
      chainId: loyaltyTaskBody.chainId,
      isNft,
      tokenAddress: loyaltyTaskBody.address,
    });
  }

  if (tokenBalance && !(tokenBalance >= loyaltyTaskBody.minTokenAmount))
    throw new BadRequestError(
      BadRequestErrorKeys.NotValidDataProvided,
      `Not enough tokens balance. Your wallet: ${wallet}, your balance: ${tokenBalance}, minimal amount: ${loyaltyTaskBody.minTokenAmount}`,
    );
  return true;
};
