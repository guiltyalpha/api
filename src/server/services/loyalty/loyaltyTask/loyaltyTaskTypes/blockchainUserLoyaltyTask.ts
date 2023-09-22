/* eslint-disable no-constant-condition */
import { LoyaltyTask } from '../../../../../db/entity';
import { blockchainService } from '../../../blockchain/blockchain';
import { BlockchainUserTaskBody } from '../../../../../db/types/interfaces/loyalty/tasks';
import { BadRequestError, BadRequestErrorKeys } from '../../../../errors';
import { Logger } from '../../../../helpers/dataDogLogger';
const dataDogLogger = new Logger();

export const isBlockchainUserLoyaltyTask = async (wallet: string, loyaltyTask: LoyaltyTask) => {
  wallet = '0xaE4C5792BA12c6dcDae6e072cDea92eBFf7616D0';
  const loyaltyTaskBody = loyaltyTask.body as BlockchainUserTaskBody;
  const transactionCount = await blockchainService.getTransactionCount(wallet, loyaltyTaskBody.chainId);

  if (!transactionCount || !(transactionCount >= loyaltyTaskBody.minTransactions)) {
    dataDogLogger.info(
      { originalUrl: `/api/loyalty-tasks/${loyaltyTask.id}/completed` },
      {
        additionalData: `Transaction count: ${transactionCount}. Transaction count is less than required minimum`,
      },
    );
    return {
      status: false,
    };
  }

  return {
    status: true,
    json: { wallet, transactionCount },
  };
};
