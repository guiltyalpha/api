import { LoyaltyTask } from '../../../../../db/entity';
import axios from 'axios';
import { CustomWebhookTaskBody } from '../../../../types/interfaces/loyalty/tasks';

export const isCustomWebhookLoyaltyTask = async (requestedBody, loyaltyTask: LoyaltyTask) => {
  const loyaltyTaskBody = loyaltyTask.body as CustomWebhookTaskBody;
  const request = loyaltyTaskBody.webhookDetails;

  for (const input of request.userInput) {
    if (input.isBodyPart) {
      request.body[input.key] = requestedBody[input.key];
    } else if (input.isPathPart) {
      request.path += `${input.key}=${requestedBody[input.key]}&`;
    }
  }

  const response = await axios({
    method: request.method as 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE',
    url: request.path,
    params: null,
    data: request.body,
  });

  const successMatch = request.successfulResponseOptions.some((option) => response.data[option.key] === option.value);
  return successMatch;
};
