import axios from 'axios';
import { LoyaltyTask, TaskProgress } from '../../../../../db/entity';
import { ByBitDepositTaskBody } from '../../../../../db/types/interfaces/loyalty/tasks';
import { isByBitAffiliated, signMessage } from './byBitLoyaltyTask';
import { taskProgressModel } from '../../../../../db/models';
import { ILike, Raw, getRepository } from 'typeorm';
import { BadRequestError, BadRequestErrorKeys } from '../../../../errors';

export const isByBitDepositLoyaltyTask = async (
  requestBody: { apiKey: string; apiSecret: string },
  loyaltyTask: LoyaltyTask,
) => {
  const { apiKey, apiSecret } = requestBody;
  const loyaltyTaskBody = loyaltyTask.body as ByBitDepositTaskBody;

  const taskProgress = await getRepository(TaskProgress)
    .createQueryBuilder('taskProgress')
    .where('"taskProgress".json->>\'apiSecret\' = :apiSecret', { apiSecret })
    .andWhere('"taskProgress".json->>\'apiKey\' = :apiKey', { apiKey })
    .andWhere('"taskProgress"."loyaltyTaskId" = :loyaltyTaskId', { loyaltyTaskId: loyaltyTask.id })
    .getOne();

  if (taskProgress) {
    throw new BadRequestError(
      BadRequestErrorKeys.NotValidParameter,
      'ByBit apiKey and apiSecret combination already used',
    );
  }

  await isByBitAffiliated(apiKey, apiSecret, loyaltyTaskBody);

  const data = await requestByBitDeposit(apiKey, apiSecret, loyaltyTaskBody.coin);

  const coins = data?.result?.rows;

  if (!coins || !Array.isArray(coins)) return { status: false };

  const totalAmount = coins.reduce((acc, coin) => (isNaN(Number(coin.amount)) ? acc : acc + Number(coin.amount)), 0);

  if (totalAmount < loyaltyTaskBody.amount) return { status: false };

  return {
    status: true,
    json: { apiKey, apiSecret, amount: totalAmount },
  };
};

export const requestByBitDeposit = async (apiKey: string, apiSecret: string, coin: string) => {
  const { sign, timestamp } = await signMessage(apiKey, apiSecret, { coin });

  try {
    const { data } = await axios.get(`https://api.bybit.com/v5/asset/deposit/query-record?coin=${coin}`, {
      headers: {
        ['X-BAPI-API-KEY']: apiKey,
        ['X-BAPI-SIGN']: sign,
        ['X-BAPI-TIMESTAMP']: timestamp,
        ['X-BAPI-RECV-WINDOW']: 5000,
      },
    });

    return data;
  } catch (error) {
    return null;
  }
};
