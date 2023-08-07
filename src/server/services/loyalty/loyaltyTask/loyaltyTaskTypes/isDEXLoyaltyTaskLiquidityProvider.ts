import { Interface } from 'ethers';
import { blockchainService } from '../../../blockchain.service';
import { LoyaltyTask } from '../../../../../db/entity';
import { DEXTaskBody } from '../../../../../db/types/interfaces/loyalty/tasks';
import { NotFoundError, NotFoundErrorKeys } from '../../../../errors/NotFoundError';

export const isDEXLoyaltyTaskLiquidityProvider = async (wallet: string, loyaltyTask: LoyaltyTask) => {
  const { contractAddress, chainId, methodAbi } = loyaltyTask.body as DEXTaskBody;

  const transaction = await blockchainService.getTransactionOfWalletByContractAddressAndFilter({
    wallet,
    chainId: chainId,
    contractAddress: contractAddress,
  });
  const contractInterface = new Interface(methodAbi);

  const result = transaction?.result.logs.some((log) =>
    contractInterface.parseLog({ data: log.data, topics: log.topics.filter((log) => !!log) as string[] }),
  );

  if (!result)
    throw new NotFoundError(
      NotFoundErrorKeys.NotFound,
      `No transactions found for wallet: ${wallet} and contract: ${contractAddress}`,
    );
  return true;
};
