import { LoyaltyTask } from '../../../../../db/entity';
import axios from 'axios';
import { CustomWebhookTaskBody } from '../../../../types/interfaces/loyalty/tasks';

export const isCustomWebhookLoyaltyTask = async (requestedBody, loyaltyTask: LoyaltyTask) => {
  const loyaltyTaskBody = loyaltyTask.body as CustomWebhookTaskBody;
  const request = loyaltyTaskBody.webhookDetails;

  const input = request.userInput;
  const requestKey = Object.keys(requestedBody).filter((key) => {
    return ['text', 'email', 'phone'].includes(key);
  })[0];

  if (input.isBodyPart) {
    request.body[input.keyOptions[requestKey]] = requestedBody[requestKey];
  } else if (input.isPathPart) {
    request.path += `${input.keyOptions[requestKey]}=${requestedBody[requestKey]}&`;
  }

  const response = await axios({
    headers: request.headers,
    method: request.method as 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE',
    url: request.path,
    params: null,
    data: request.body,
  });

  const successMatch = request.successfulResponseOptions.some((option) => response.data[option.key] === option.value);
  return successMatch;
};
