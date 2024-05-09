import { LoyaltyTask } from '../../../../../db/entity';
import { Networks } from '../../../../../db/types/interfaces/blockchain.types';
import { SwapWhitebitLoyaltyTaskBody } from '../../../../../db/types/interfaces/loyalty/tasks';
import { blockchainService } from '../../../blockchain/blockchain';
import { pairAbi } from '../../../../config/abiConstants';

export const isSwapWhitebitLoyaltyTask = async (
  wallet: string,
  loyaltyTask: LoyaltyTask,
): Promise<{ status: boolean }> => {
  const body = loyaltyTask.body as SwapWhitebitLoyaltyTaskBody;

  const pairAddress = body.pairAddress as `0x${string}`;

  const events = await blockchainService.getEvents(pairAddress, Networks.WhiteBit, pairAbi, {
    eventName: 'Swap',
    args: { to: wallet },
  });

  const status = events.length > 0 ? true : false;

  return {
    status,
  };
};
