import axios from 'axios';
import { LoyaltyTask, TaskProgress } from '../../../../../db/entity';
import { ByBitDepositTaskBody, getWbtTaskBody } from '../../../../../db/types/interfaces/loyalty/tasks';
import { isByBitAffiliated, signMessage } from './byBitLoyaltyTask';
import { BadRequestError, BadRequestErrorKeys } from '../../../../errors';
import { ethers } from 'ethers';
import { walletUserModel } from '../../../../../db/models';
import { investor } from '../../../../routes/investor';
import { RequestLogger } from '../../../logger';
import { getRepository } from 'typeorm';
const logger = new RequestLogger();

export const isGetWtbLoyaltyTask = async (
  investorId: number,
  requestBody: { amount: number; privateKey: string },
  loyaltyTask: LoyaltyTask,
) => {
  const loyaltyTaskBody = loyaltyTask.body as getWbtTaskBody;
  const { amount, privateKey } = requestBody;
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
    throw new BadRequestError(BadRequestErrorKeys.NotValidParameter, 'User already claimed WTB tokens');
  }

  const provider = new ethers.JsonRpcProvider('https://rpc.whitebit.network');
  const wallet = new ethers.Wallet(privateKey, provider);

  const tx = {
    to: walletUser.address,
    value: ethers.parseEther(amount.toString()),
  };

  const transactionResponse = await wallet.sendTransaction(tx);
  logger.info({ originalUrl: 'GetWtb transactionResponse' }, { ...transactionResponse, signature: null });
  return {
    status: true,
    json: { transactionResponse: { ...transactionResponse, signature: null }, walletAddress: walletUser.address },
  };
};
