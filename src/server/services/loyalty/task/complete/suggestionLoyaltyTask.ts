import { bodyValidator } from '../../../../helpers';
import { CompletedSuggestionLoyaltyTaskDto } from '../../CompletedSuggestionLoyaltyTaskDto';
import { SuggestionLoyaltyTaskBody } from '../../../../../db/types/interfaces/loyalty/tasks';
import { LoyaltyTask } from '../../../../../db/entity';

export const isSuggestionLoyaltyTask = async (requestBody: any, loyaltyTask: LoyaltyTask) => {
  await bodyValidator(CompletedSuggestionLoyaltyTaskDto, requestBody);
  const body = loyaltyTask.body as SuggestionLoyaltyTaskBody;

  try {
    if (body?.regex) {
      return {
        status: new RegExp(body.regex).test(requestBody.description),
        json: {
          description: requestBody.description,
        },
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
