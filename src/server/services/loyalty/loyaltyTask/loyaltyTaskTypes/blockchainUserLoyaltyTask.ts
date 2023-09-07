/* eslint-disable no-constant-condition */
import { LoyaltyTask } from '../../../../../db/entity';
import { blockchainService } from '../../../blockchain.service';
import { BlockchainUserTaskBody } from '../../../../../db/types/interfaces/loyalty/tasks';
import { BadRequestError, BadRequestErrorKeys } from '../../../../errors';
import { getTransactionCount } from '../../../blockchainScanerApis';
import { constants } from '../../../../config/constants';
import { Networks } from '../../../../../db/types/interfaces/blockchain.types';
import { OktChainService } from '../../../blockchainScanerApis/okt-scan';
import { ZetaChainService } from '../../../blockchainScanerApis/zetachain-scan';
const OktChain = new OktChainService();
const ZetaChainTestnet = new ZetaChainService();

export const isBlockchainUserLoyaltyTask = async (wallet: string, loyaltyTask: LoyaltyTask) => {
  const loyaltyTaskBody = loyaltyTask.body as BlockchainUserTaskBody;
  let walletTransactions = 0;
  if (Object.keys(constants.blockchain).includes(loyaltyTaskBody.chainId)) {
    walletTransactions = await getTransactionCount(wallet, loyaltyTaskBody.chainId);
    if (walletTransactions < loyaltyTaskBody.minTransactions) {
      return false;
    }
  } else if (loyaltyTaskBody.chainId == Networks.OKT) {
    walletTransactions = await OktChain.getTransactionCount(wallet);
  } else if (loyaltyTaskBody.chainId == Networks.ZetaTestnet) {
    walletTransactions = await ZetaChainTestnet.getTransactionCount(wallet);
  } else {
    walletTransactions = await blockchainService.getTransactionCount({
      wallet,
      chainId: loyaltyTaskBody.chainId,
    });
  }

  if (!(walletTransactions >= loyaltyTaskBody.minTransactions))
    throw new BadRequestError(
      BadRequestErrorKeys.NotValidDataProvided,
      `Not enough blockchain transactions. Your wallet: ${wallet}, your transactions: ${walletTransactions}`,
    );
  return true;
};
