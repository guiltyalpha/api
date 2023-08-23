import { LoyaltyTask } from '../../../../../db/entity';
import { blockchainService } from '../../../blockchain.service';
import { BlockchainUserTaskBody } from '../../../../../db/types/interfaces/loyalty/tasks';
import { BadRequestError, BadRequestErrorKeys } from '../../../../errors';
import { getTransactionCount } from '../../../blockchainScanerApis/etherScan';

export const isBlockchainUserLoyaltyTask = async (wallet: string, loyaltyTask: LoyaltyTask) => {
  const loyaltyTaskBody = loyaltyTask.body as BlockchainUserTaskBody;

  if (loyaltyTaskBody.chainId == '0x1') {
    const transactionCount = await getTransactionCount(wallet);
    if (transactionCount < loyaltyTaskBody.minTransactions) {
      return false;
    }
    return true;
  } else {
    const walletTransactions = await blockchainService.getTransactionCount({
      wallet,
      chainId: loyaltyTaskBody.chainId,
    });

    if (!(walletTransactions >= loyaltyTaskBody.minTransactions))
      throw new BadRequestError(
        BadRequestErrorKeys.NotValidDataProvided,
        `Not enough blockchain transactions. Your wallet: ${wallet}, your transactions: ${walletTransactions}`,
      );
    return true;
  }
};
