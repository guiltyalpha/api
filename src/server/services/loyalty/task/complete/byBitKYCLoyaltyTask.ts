import { getRepository } from 'typeorm';
import { LoyaltyTask, TaskProgress } from '../../../../../db/entity';
import { ByBitKYCTaskBody } from '../../../../../db/types/interfaces/loyalty/tasks';
import { BadRequestError, BadRequestErrorKeys } from '../../../../errors';
import { isByBitAffiliated, requestByBitUserData } from './byBitLoyaltyTask';

export const isByBitKYCLoyaltyTask = async (
  requestBody: { apiKey: string; apiSecret: string },
  loyaltyTask: LoyaltyTask,
) => {
  const { apiKey, apiSecret } = requestBody;
  const loyaltyTaskBody = loyaltyTask.body as ByBitKYCTaskBody;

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

  const data = await requestByBitUserData(apiKey, apiSecret);

  const kycLevel = data?.result?.kycLevel;

  if (!kycLevel || kycLevel !== loyaltyTaskBody.levelId) return { status: false };

  return {
    status: true,
    json: { apiKey, apiSecret, affiliateId: loyaltyTaskBody.levelId },
  };
};
