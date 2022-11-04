import { getRepository } from 'typeorm';

import { LoyaltyTask, LoyaltyProjectProgress } from '../../../../../db/entity';
import { bodyValidator } from '../../../../../shared/helpers/bodyValidator';
import { MultipleSuggestionLoyaltyTaskBody } from '../../../../../shared/interfaces/loyalty/tasks';
import { CompletedSuggestionLoyaltyTaskDto } from '../../../../types/dto/loyalty/CompletedSuggestionLoyaltyTaskDto';

export const isMultipleSuggestionLoyaltyTask = async (wallet: string, loyaltyTask: LoyaltyTask, requestedBody: any) => {
  const dataDto = await bodyValidator(CompletedSuggestionLoyaltyTaskDto, requestedBody);

  const loyaltyProgress = await getRepository(LoyaltyProjectProgress).findOne({
    where: {
      loyaltyProjectId: loyaltyTask.loyaltyProjectId,
      investor: { wallet },
    },
    relations: ['investor'],
  });

  const thisTaskProgress =
    loyaltyProgress?.completedLoyaltyTasks.filter((clt) => clt.loyaltyTaskId === loyaltyTask.id) || [];

  const loyaltyTaskBody = loyaltyTask.body as MultipleSuggestionLoyaltyTaskBody;

  if (thisTaskProgress.length > loyaltyTaskBody.attempts) {
    return false;
  }

  return true;
};
