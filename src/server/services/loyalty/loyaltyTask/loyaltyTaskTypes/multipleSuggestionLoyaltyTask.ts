import { getRepository } from 'typeorm';

import { Investor, LoyaltyTask, Suggestion, LoyaltyProjectProgress } from '../../../../../db/entity';
// import { bodyValidator } from '../../../../shared/helpers/bodyValidator';
// import { CompletedSuggestionLoyaltyTaskDto } from '../../../types/dto/loyalty/CompletedSuggestionLoyaltyTaskDto';
import { MultipleSuggestionLoyaltyTaskBody } from '../../../../../shared/interfaces/loyalty/tasks';

export const isMultipleSuggestionLoyaltyTask = async (wallet: string, loyaltyTask: LoyaltyTask, requestedBody: any) => {
  // const dataDto = await bodyValidator(CompletedSuggestionLoyaltyTaskDto, requestedBody);

  const loyaltyProgress = await getRepository(LoyaltyProjectProgress).findOne({
    where: {
      loyaltyProjectId: loyaltyTask.loyaltyProjectId,
      investor: { wallet },
    },
  });

  const thisTaskProgress =
    loyaltyProgress?.completedLoyaltyTasks.filter((clt) => clt.loyaltyTaskId === loyaltyTask.id) || [];

  const loyaltyTaskBody = loyaltyTask.body as MultipleSuggestionLoyaltyTaskBody;

  if (thisTaskProgress.length > loyaltyTaskBody.attempts) {
    return false;
  }

  return true;

  // const investor = loyaltyProgress?.investor || (await getRepository(Investor).findOneOrFail({ where: wallet }));

  // const suggestion = new Suggestion();

  // suggestion.description = dataDto.description;
  // suggestion.email = dataDto.email;
  // suggestion.investor = investor;
  // suggestion.loyaltyTask = loyaltyTask;

  // const savedSuggestion = await getRepository(Suggestion).save(suggestion);
  // return true;
};
