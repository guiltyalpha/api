import { LoyaltyTask } from '../../../../../db/entity';
import { blockchainService } from '../../../blockchain.service';
import { NativeHolderTaskBody } from '../../../../../db/types/interfaces/loyalty/tasks';
import { BadRequestError, BadRequestErrorKeys } from '../../../../errors';
import { constants } from '../../../../config/constants';
import { getNativeTokenBalance, getTransactionCount } from '../../../blockchainScanerApis/etherScan';

export const isNativeHolderLoyaltyTask = async (wallet: string, loyaltyTask: LoyaltyTask) => {
  const loyaltyTaskBody = loyaltyTask.body as NativeHolderTaskBody;

  if (Object.keys(constants.blockchain).includes(loyaltyTaskBody.chainId)) {
    const nativeTokenAmount = await getNativeTokenBalance(wallet, loyaltyTaskBody.chainId);

    if (!nativeTokenAmount) {
      throw new BadRequestError(
        BadRequestErrorKeys.NotValidDataProvided,
        `Error while trying to getNativeTokenBalance. Your wallet: ${wallet}, your balance: ${nativeTokenAmount}`,
      );
    }

    if (nativeTokenAmount < loyaltyTaskBody.minValue) {
      return false;
    }
    return true;
  } else {
    const value = await blockchainService.getCoinsOfWallet({
      wallet,
      chainId: loyaltyTaskBody.chainId,
    });

    if (!(value >= loyaltyTaskBody.minValue))
      throw new BadRequestError(
        BadRequestErrorKeys.NotValidDataProvided,
        `Not enough native tokens. Your wallet: ${wallet}, your balance: ${value}`,
      );
    return true;
  }
};
