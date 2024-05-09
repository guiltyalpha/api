import { Erc20TokenTransferLoyaltyTaskBody } from '../../../../../db/types/interfaces/loyalty/tasks';
import { LoyaltyTask } from '../../../../../db/entity';
import { blockchainService } from '../../../blockchain/blockchain';
import { erc20Abi } from 'viem';

export const isERC20TokenTransfer = async (wallet: string, loyaltyTask: LoyaltyTask) => {
  const body = loyaltyTask.body as Erc20TokenTransferLoyaltyTaskBody;

  const tokenAddress = body.tokenAddress as `0x${string}`;
  const addressTo = body.addressTo as `0x${string}`;

  const events = await blockchainService.getEvents(tokenAddress, body.chainId, erc20Abi, {
    eventName: 'Transfer',
    args: { from: wallet, to: addressTo },
  });

  const status = events.length > 0 ? true : false;

  return { status };
};
