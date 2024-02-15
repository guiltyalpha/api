import { LoyaltyTask } from '../../../../../db/entity';
import { BybitKYCTaskBody } from '../../../../../db/types/interfaces/loyalty/tasks';
import { requestBybitUserData } from './isBybitRegistrationLoyaltyTask';
import { taskProgressModel } from '../../../../../db/models';
import { BybitRegistrationTaskProgressBody } from '../../../../../db/types/interfaces/taskProgress/bybitRegistration.types';
import { BadRequestError, BadRequestErrorKeys } from '../../../../errors';

export const isBybitKYCLoyaltyTask = async (investorId: number, loyaltyTask: LoyaltyTask) => {
  const loyaltyTaskBody = loyaltyTask.body as BybitKYCTaskBody;

  const taskProgress = await taskProgressModel.getByInvestorAndTaskId(
    investorId,
    loyaltyTaskBody.bybitRegistrationTaskId,
  );

  if (!taskProgress)
    throw new BadRequestError(BadRequestErrorKeys.NotValidParameter, 'Bybit registration task not completed yet');

  const { apiKey, apiSecret } = taskProgress.json as BybitRegistrationTaskProgressBody;

  const data = await requestBybitUserData(apiKey, apiSecret);

  const kycLevel = data?.result?.kycLevel;

  if (!kycLevel || kycLevel !== loyaltyTaskBody.levelId)
    throw new BadRequestError(BadRequestErrorKeys.NotValidParameter, 'KYC verification has not been completed yet');

  return {
    status: true,
    json: { apiKey, apiSecret, affiliateId: loyaltyTaskBody.levelId },
  };
};
