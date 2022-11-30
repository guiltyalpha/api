import { bodyValidator } from '../../../../../shared/helpers/bodyValidator';
import { CompletedSuggestionLoyaltyTaskDto } from '../../../../types/dto/loyalty/CompletedSuggestionLoyaltyTaskDto';

export const isSuggestionLoyaltyTask = async (requestedBody: any) => {
  await bodyValidator(CompletedSuggestionLoyaltyTaskDto, requestedBody);

  return true;
};
