import { P } from 'pino';
import { LoyaltyTask } from '../../../../../db/entity';
import { Networks } from '../../../../../db/types/interfaces/blockchain.types';
import { blockchainService } from '../../../blockchain/blockchain';
import { OnChainEventLoyaltyTaskBody } from '../../../../../db/types/interfaces/loyalty/tasks';

export const isOnChainEventLoyaltyTask = async (
  wallet: string,
  loyaltyTask: LoyaltyTask,
): Promise<{ status: boolean; json?: { wallet: string } }> => {
  const transactions = await blockchainService.getTransactionsOfContractByMethodABI(
    (loyaltyTask.body as OnChainEventLoyaltyTaskBody).contractAddress,
    (loyaltyTask.body as OnChainEventLoyaltyTaskBody).eventName,
    Networks.Polygon,
  );

  //
  //  let found = false;
  //   for (const transaction of transactions) {
  //     if (
  //       transaction.from == wallet &&
  //       Number(transaction.value) <= (loyaltyTask.body as OnChainEventLoyaltyTaskBody).maxValue &&
  //       Number(transaction.value) >= (loyaltyTask.body as OnChainEventLoyaltyTaskBody).minValue
  //     ) {
  //       found = true;
  //       break;
  //     }
  //   }

  return {
    status: true,
  };
};
