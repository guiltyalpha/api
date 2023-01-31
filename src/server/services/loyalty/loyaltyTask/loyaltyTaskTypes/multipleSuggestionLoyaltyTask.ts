import { getRepository } from 'typeorm';

import { LoyaltyTask, LoyaltyProjectProgress, Suggestion } from '../../../../../db/entity';
import { bodyValidator } from '../../../../../shared/helpers/bodyValidator';
import { MultipleSuggestionLoyaltyTaskBody } from '../../../../../shared/types/interfaces/loyalty/tasks';
import { CompletedSuggestionLoyaltyTaskDto } from '../../../../types/dto/loyalty/CompletedSuggestionLoyaltyTaskDto';

export const isMultipleSuggestionLoyaltyTask = async (
  investorId: number,
  loyaltyTask: LoyaltyTask,
  requestedBody: any,
) => {
  await bodyValidator(CompletedSuggestionLoyaltyTaskDto, requestedBody);

  const suggestions = await getRepository(Suggestion).find({
    where: {
      loyaltyTaskId: loyaltyTask.id,
      investorId,
    },
  });

  const loyaltyTaskBody = loyaltyTask.body as MultipleSuggestionLoyaltyTaskBody;

  if (suggestions.length >= loyaltyTaskBody.attempts) {
    return false;
  }

  return true;
};
