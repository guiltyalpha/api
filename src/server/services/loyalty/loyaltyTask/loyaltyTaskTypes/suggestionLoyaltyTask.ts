import { bodyValidator } from '../../../../helpers';
import { CompletedSuggestionLoyaltyTaskDto } from '../../CompletedSuggestionLoyaltyTaskDto';

export const isSuggestionLoyaltyTask = async (requestedBody: any) => {
  await bodyValidator(CompletedSuggestionLoyaltyTaskDto, requestedBody);

  return true;
};
