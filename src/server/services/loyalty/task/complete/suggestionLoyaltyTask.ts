import { bodyValidator } from '../../../../helpers';
import { CompletedSuggestionLoyaltyTaskDto } from '../../CompletedSuggestionLoyaltyTaskDto';
import { SuggestionLoyaltyTaskBody } from '../../../../../db/types/interfaces/loyalty/tasks';

export const isSuggestionLoyaltyTask = async (requestBody: any) => {
  await bodyValidator(CompletedSuggestionLoyaltyTaskDto, requestBody);
  const body = requestBody.body as SuggestionLoyaltyTaskBody;

  try {
    if (body?.regex && !new RegExp(body.regex).test(requestBody.answer)) {
      return {
        status: false,
        answer: requestBody.answer,
      };
    }
  } catch (e) {
    console.log('Error isSuggestionLoyaltyTask in regex', e);
  }

  const json = {
    description: requestBody.description,
  };

  return {
    status: true,
    json,
  };
};
