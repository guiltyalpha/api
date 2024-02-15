import { LoyaltyTask, TaskProgress } from '../../../../../db/entity';
import { GetWbtTaskBody } from '../../../../../db/types/interfaces/loyalty/tasks';
import { BadRequestError, BadRequestErrorKeys } from '../../../../errors';
import { ethers } from 'ethers';
import { walletUserModel } from '../../../../../db/models';
import { RequestLogger } from '../../../logger';
import { getRepository } from 'typeorm';
import { constants } from '../../../../config/constants';
import { Networks } from '../../../../../db/types/interfaces/blockchain.types';
const logger = new RequestLogger();

export const isGetWBTLoyaltyTask = async (
  investorId: number,
  requestBody: { amount: number; privateKey: string },
  loyaltyTask: LoyaltyTask,
) => {
  const loyaltyTaskBody = loyaltyTask.body as GetWbtTaskBody;
  const { amount, privateKey } = loyaltyTaskBody;
  const walletUser = await walletUserModel.getByInvestorId(investorId);

  if (!walletUser) {
    throw new BadRequestError(BadRequestErrorKeys.NotValidDataProvided, 'User does not have a wallet');
  }

  const taskProgress = await getRepository(TaskProgress)
    .createQueryBuilder('taskProgress')
    .where('"taskProgress".json->>\'walletAddress\' = :address', { address: walletUser.address })
    .andWhere('"taskProgress"."loyaltyTaskId" = :loyaltyTaskId', { loyaltyTaskId: loyaltyTask.id })
    .getOne();

  if (taskProgress) {
    throw new BadRequestError(BadRequestErrorKeys.NotValidParameter, 'User already claimed WBT tokens');
  }

  const provider = new ethers.JsonRpcProvider(constants.blockchain[Networks.WhiteBit].rpcUrl);
  const wallet = new ethers.Wallet(privateKey, provider);

  const tx = {
    to: walletUser.address,
    value: ethers.parseEther(amount.toString()),
  };

  const transactionResponse = await wallet.sendTransaction(tx);
  logger.info({ originalUrl: 'GetWBT transactionResponse' }, { ...transactionResponse, signature: null });
  return {
    status: true,
    json: { transactionResponse: { ...transactionResponse, signature: null }, walletAddress: walletUser.address },
  };
};
