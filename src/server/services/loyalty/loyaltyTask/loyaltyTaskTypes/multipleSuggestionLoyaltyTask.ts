import { LoyaltyTask } from '../../../../../db/entity';
import { suggestionsModel } from '../../../../../db/models/suggestionsModel';
import { bodyValidator } from '../../../../../shared/helpers/bodyValidator';
import { MultipleSuggestionLoyaltyTaskBody } from '../../../../../shared/types/interfaces/loyalty/tasks';
import { CompletedSuggestionLoyaltyTaskDto } from '../../../../types/dto/loyalty/CompletedSuggestionLoyaltyTaskDto';

export const isMultipleSuggestionLoyaltyTask = async (
  investorId: number,
  loyaltyTask: LoyaltyTask,
  requestedBody: any,
) => {
  await bodyValidator(CompletedSuggestionLoyaltyTaskDto, requestedBody);

  const suggestionsCount = await suggestionsModel.countByInvestorAndTaskId(investorId, loyaltyTask.id);

  const loyaltyTaskBody = loyaltyTask.body as MultipleSuggestionLoyaltyTaskBody;
  return suggestionsCount < loyaltyTaskBody.attempts;
};
