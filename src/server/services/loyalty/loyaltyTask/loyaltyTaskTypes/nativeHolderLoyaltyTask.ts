import { LoyaltyTask } from '../../../../../db/entity';
import { blockchainService } from '../../../blockchain.service';
import { NativeHolderTaskBody } from '../../../../../db/types/interfaces/loyalty/tasks';
import { BadRequestError, BadRequestErrorKeys } from '../../../../errors';
import { constants } from '../../../../config/constants';
import { getNativeTokenBalance, getTransactionCount } from '../../../blockchainScanerApis';
import { Networks } from '../../../../../db/types/interfaces/blockchain.types';
import { OktChainService } from '../../../blockchainScanerApis/okt-scan';
import { ZetaChainService } from '../../../blockchainScanerApis/zetachain-scan';
const OktChain = new OktChainService();
const ZetaChainTestnet = new ZetaChainService();

export const isNativeHolderLoyaltyTask = async (wallet: string, loyaltyTask: LoyaltyTask) => {
  const loyaltyTaskBody = loyaltyTask.body as NativeHolderTaskBody;
  let value: number | undefined = 0;
  if (!constants.blockchain[loyaltyTaskBody.chainId].isCustom) {
    value = await getNativeTokenBalance(wallet, loyaltyTaskBody.chainId);
  } else if (loyaltyTaskBody.chainId == Networks.OKT) {
    value = await OktChain.getNativeTokenBalance(wallet);
  } else if (loyaltyTaskBody.chainId == Networks.ZetaTestnet) {
    value = await ZetaChainTestnet.getNativeTokenBalance(wallet);
  } else {
    value = await blockchainService.getCoinsOfWallet({
      wallet,
      chainId: loyaltyTaskBody.chainId,
    });
  }

  if (value != undefined && !(value >= loyaltyTaskBody.minValue))
    throw new BadRequestError(
      BadRequestErrorKeys.NotValidDataProvided,
      `Not enough native tokens. Your wallet: ${wallet}, your balance: ${value}`,
    );
  return true;
};
