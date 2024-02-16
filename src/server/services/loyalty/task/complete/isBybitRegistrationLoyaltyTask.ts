import axios from 'axios';
import { LoyaltyTask, TaskProgress } from '../../../../../db/entity';
import { BybitRegistrationTaskBody } from '../../../../../db/types/interfaces/loyalty/tasks';
import crypto from 'crypto';
import { BadRequestError, BadRequestErrorKeys } from '../../../../errors';
import { getRepository } from 'typeorm';

export const isBybitRegistrationLoyaltyTask = async (
  requestBody: { apiKey: string; apiSecret: string },
  loyaltyTask: LoyaltyTask,
) => {
  const { apiKey, apiSecret } = requestBody;
  const loyaltyTaskBody = loyaltyTask.body as BybitRegistrationTaskBody;

  const taskProgress = await getRepository(TaskProgress)
    .createQueryBuilder('taskProgress')
    .where('"taskProgress".json->>\'apiSecret\' = :apiSecret', { apiSecret })
    .andWhere('"taskProgress".json->>\'apiKey\' = :apiKey', { apiKey })
    .andWhere('"taskProgress"."loyaltyTaskId" = :loyaltyTaskId', { loyaltyTaskId: loyaltyTask.id })
    .getOne();

  if (taskProgress) {
    throw new BadRequestError(
      BadRequestErrorKeys.NotValidParameter,
      'Bybit apiKey and apiSecret combination already used',
    );
  }

  await isBybitAffiliated(apiKey, apiSecret, loyaltyTaskBody);

  return {
    status: true,
    json: { apiKey, apiSecret, affiliateId: loyaltyTaskBody.affiliateId },
  };
};

export const isBybitAffiliated = async (apiKey, apiSecret, loyaltyTaskBody) => {
  if (apiKey.length < 5 || apiSecret.length < 5) {
    throw new BadRequestError(BadRequestErrorKeys.NotValidParameter, 'Your API key or API secret are incorrect');
  }

  const data = await requestBybitUserData(apiKey, apiSecret);

  const affiliateId = data?.result?.affiliateID;

  if (!affiliateId || affiliateId !== loyaltyTaskBody.affiliateId)
    throw new BadRequestError(
      BadRequestErrorKeys.NotValidParameter,
      'You have registered with another affiliate link, contact us in our Discord/Telegram to get information',
    );
};

export const requestBybitUserData = async (apiKey: string, apiSecret: string) => {
  const { sign, timestamp } = await signMessage(apiKey, apiSecret);

  try {
    const { data } = await axios.get('https://api.bybit.com/v5/user/query-api', {
      headers: {
        ['X-BAPI-API-KEY']: apiKey,
        ['X-BAPI-SIGN']: sign,
        ['X-BAPI-TIMESTAMP']: timestamp,
        ['X-BAPI-RECV-WINDOW']: 5000,
      },
    });

    return data;
  } catch (error) {
    throw new BadRequestError(
      BadRequestErrorKeys.NotValidParameter,
      'Bybit apiKey and apiSecret combination is not valid',
    );
  }
};

export const fetchTimeOffset = async () => {
  try {
    const start = Date.now();
    const serverTime = Date.now() / 1000;

    if (!serverTime || isNaN(serverTime)) {
      throw new Error(`fetchServerTime() returned non-number: "${serverTime}" typeof(${typeof serverTime})`);
    }

    const end = Date.now();
    const severTimeMs = serverTime * 1000;

    const avgDrift = (end - start) / 2;
    return Math.ceil(severTimeMs - end + avgDrift);
  } catch (e) {
    console.error('Failed to fetch get time offset: ', e);
    return 0;
  }
};

export const signMessage = async (apiKey: string, apiSecret: string, params?: Record<string, any>) => {
  const timestamp = Date.now() + (await fetchTimeOffset());
  const recvWindow = '5000';

  const data =
    timestamp +
    apiKey +
    recvWindow +
    (params ? Object.keys(params).reduce((acc, key) => acc + `${key}=${params[key]}`, '') : '');

  const stringToSign = data;

  const secretKey = apiSecret;
  const hmac = crypto.createHmac('sha256', secretKey);
  hmac.update(stringToSign);
  const signature = hmac.digest('hex');

  console.log('HMAC_SHA256 Signature:', signature);

  return { sign: signature, timestamp };
};
