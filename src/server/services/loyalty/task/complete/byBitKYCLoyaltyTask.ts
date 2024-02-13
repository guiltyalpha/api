import { LoyaltyTask } from '../../../../../db/entity';
import { ByBitKYCTaskBody } from '../../../../../db/types/interfaces/loyalty/tasks';
import { requestByBitUserData } from './byBitLoyaltyTask';

export const isByBitKYCLoyaltyTask = async (
  requestBody: { apiKey: string; apiSecret: string },
  loyaltyTask: LoyaltyTask,
) => {
  const { apiKey, apiSecret } = requestBody;
  const loyaltyTaskBody = loyaltyTask.body as ByBitKYCTaskBody;

  const data = await requestByBitUserData(apiKey, apiSecret);

  const kycLevel = data?.result?.kycLevel;

  if (!kycLevel || kycLevel !== loyaltyTaskBody.levelId) return { status: false };

  return {
    status: true,
    json: { apiKey, apiSecret, affiliateId: loyaltyTaskBody.levelId },
  };
};
