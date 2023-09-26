import { Interface } from 'ethers';
import { blockchainService } from '../../../blockchain/blockchain';
import { LoyaltyTask } from '../../../../../db/entity';
import { DEXTaskBody } from '../../../../../db/types/interfaces/loyalty/tasks';
import { NotFoundError, NotFoundErrorKeys } from '../../../../errors/NotFoundError';
import { Logger } from '../../../../helpers/dataDogLogger';
const dataDogLogger = new Logger();

export const isDEXLoyaltyTaskLiquidityProvider = async (wallet: string, loyaltyTask: LoyaltyTask) => {
  const body = loyaltyTask.body as DEXTaskBody;

  const { contractAddress, methodAbi, chainId } = body;
  const transaction = await blockchainService.getTransactionOfWalletByContractAddressAndFilter({
    wallet,
    chainId: chainId,
    contractAddress: contractAddress,
  });
  const contractInterface = new Interface(methodAbi);

  if (!transaction) {
    dataDogLogger.info(
      { originalUrl: `/api/loyalty-tasks/${loyaltyTask.id}/completed` },
      { additionalData: `Transaction not found for wallet ${wallet} in task with ID ${loyaltyTask.id}` },
    );
    return {
      status: false,
    };
  }

  const result = transaction.logs.some((log) =>
    contractInterface.parseLog({ data: log.data, topics: log.topics.filter((log) => !!log) as string[] }),
  );

  if (!result) {
    dataDogLogger.info(
      { originalUrl: `/api/loyalty-tasks/${loyaltyTask.id}/completed` },
      { additionalData: `Wallet ${wallet} is not a liquidity provider` },
    );
    return {
      status: false,
    };
  }

  const amount = (transaction.logs || []).length;
  return {
    status: true,
    json: {
      wallet,
      amount,
      transaction: transaction.transactionHash,
    },
  };
};
