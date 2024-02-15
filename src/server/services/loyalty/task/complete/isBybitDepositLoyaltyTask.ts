import axios from 'axios';
import { LoyaltyTask } from '../../../../../db/entity';
import { BybitDepositTaskBody } from '../../../../../db/types/interfaces/loyalty/tasks';
import { signMessage } from './isBybitRegistrationLoyaltyTask';
import { taskProgressModel } from '../../../../../db/models';
import { BybitRegistrationTaskProgressBody } from '../../../../../db/types/interfaces/taskProgress/bybitRegistration.types';
import { BadRequestError, BadRequestErrorKeys } from '../../../../errors';

export const isBybitDepositLoyaltyTask = async (investorId: number, loyaltyTask: LoyaltyTask) => {
  const loyaltyTaskBody = loyaltyTask.body as BybitDepositTaskBody;

  const taskProgress = await taskProgressModel.getByInvestorAndTaskId(
    investorId,
    loyaltyTaskBody.bybitRegistrationTaskId,
  );

  if (!taskProgress)
    throw new BadRequestError(BadRequestErrorKeys.NotValidParameter, 'Bybit registration task not completed yet');

  const { apiKey, apiSecret } = taskProgress.json as BybitRegistrationTaskProgressBody;

  const data = await requestBybitDeposit(apiKey, apiSecret, loyaltyTaskBody.coin);

  const coins = data?.result?.rows;

  if (!coins || !Array.isArray(coins))
    throw new BadRequestError(BadRequestErrorKeys.NotValidParameter, 'Bybit deposit not found');

  const totalAmount = coins.reduce((acc, coin) => (isNaN(Number(coin.amount)) ? acc : acc + Number(coin.amount)), 0);

  if (totalAmount < loyaltyTaskBody.amount)
    throw new BadRequestError(BadRequestErrorKeys.NotValidParameter, 'Bybit deposit amount is not valid');

  return {
    status: true,
    json: { apiKey, apiSecret, amount: totalAmount },
  };
};

export const requestBybitDeposit = async (apiKey: string, apiSecret: string, coin: string) => {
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
