import axios from 'axios';
import { LoyaltyTask } from '../../../../../db/entity';
import { ByBitTaskBody } from '../../../../../db/types/interfaces/loyalty/tasks';
import crypto from 'crypto';

export const isByBitLoyaltyTask = async (
  requestBody: { apiKey: string; apiSecret: string },
  loyaltyTask: LoyaltyTask,
) => {
  const { apiKey, apiSecret } = requestBody;
  const loyaltyTaskBody = loyaltyTask.body as ByBitTaskBody;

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

    const affiliateId = data.result.affiliateID;

    return {
      status: affiliateId === loyaltyTaskBody.affiliateId,
      json: { apiKey, apiSecret, affiliateId: loyaltyTaskBody.affiliateId },
    };
  } catch (error) {
    return { status: false };
  }
};

const fetchTimeOffset = async () => {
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

const signMessage = async (apiKey: string, apiSecret: string) => {
  const timestamp = Date.now() + (await fetchTimeOffset());
  const recvWindow = '5000';

  const data = timestamp + apiKey + recvWindow;

  const stringToSign = data;

  const secretKey = apiSecret;
  const hmac = crypto.createHmac('sha256', secretKey);
  hmac.update(stringToSign);
  const signature = hmac.digest('hex');

  console.log('HMAC_SHA256 Signature:', signature);

  return { sign: signature, timestamp };
};
