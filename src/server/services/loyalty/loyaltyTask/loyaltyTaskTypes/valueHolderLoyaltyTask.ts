import { LoyaltyTask } from '../../../../../db/entity';
import { blockchainService } from '../../../blockchain.service';
import { ValueHolderTaskBody } from '../../../../../db/types/interfaces/loyalty/tasks';
import { BadRequestError, BadRequestErrorKeys } from '../../../../errors';
import { constants } from '../../../../config/constants';
import { getUsdBalance } from '../../../blockchainScanerApis';
import { Networks } from '../../../../../db/types/interfaces/blockchain.types';
import { OktChainService } from '../../../blockchainScanerApis/okt-scan';
import { ZetaChainService } from '../../../blockchainScanerApis/zetachain-scan';
const OktChain = new OktChainService();
const ZetaChainTestnet = new ZetaChainService();

export const isValueHolderLoyaltyTask = async (wallet: string, loyaltyTask: LoyaltyTask) => {
  const loyaltyTaskBody = loyaltyTask.body as ValueHolderTaskBody;
  let usdValue = 0;
  if (Object.keys(constants.blockchain).includes(loyaltyTaskBody.chainId)) {
    usdValue = await getUsdBalance(wallet, loyaltyTaskBody.chainId);
    if (usdValue < loyaltyTaskBody.minUSDValue) {
      return false;
    }
  } else if (loyaltyTaskBody.chainId == Networks.OKT) {
    usdValue = await OktChain.getUsdBalance(wallet);
  } else if (loyaltyTaskBody.chainId == Networks.ZetaTestnet) {
    usdValue = await ZetaChainTestnet.getUsdBalance(wallet);
  } else {
    usdValue = await blockchainService.getValuesInUsd({
      wallet,
      chainId: loyaltyTaskBody.chainId,
    });
  }

  if (!(usdValue >= loyaltyTaskBody.minUSDValue))
    throw new BadRequestError(
      BadRequestErrorKeys.NotValidDataProvided,
      `Not enough value in USD. Your wallet: ${wallet}, your balance: ${usdValue}`,
    );
  return true;
};
