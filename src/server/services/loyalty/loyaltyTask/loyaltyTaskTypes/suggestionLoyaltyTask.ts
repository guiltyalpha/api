import { bodyValidator } from '../../../../helpers';
import { CompletedSuggestionLoyaltyTaskDto } from '../../CompletedSuggestionLoyaltyTaskDto';

export const isSuggestionLoyaltyTask = async (requestBody: any) => {
  await bodyValidator(CompletedSuggestionLoyaltyTaskDto, requestBody);

  const json = {
    description: requestBody.description,
  };

  return {
    status: true,
    json,
  };
};
