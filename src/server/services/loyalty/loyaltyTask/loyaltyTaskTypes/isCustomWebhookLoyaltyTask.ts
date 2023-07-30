import { LoyaltyTask } from '../../../../../db/entity';
import axios from 'axios';
import { CustomWebhookTaskBody } from '../../../../types/interfaces/loyalty/tasks';
import { Logger } from '../../../../helpers';
const dataDogLogger = new Logger();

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

  const requestParams = {
    headers: request.headers,
    method: request.method as 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE',
    url: request.path,
    params: null,
    data: request.body,
  };

  await dataDogLogger.info({ originalUrl: 'isCustomWebhookLoyaltyTask axios request' }, { axios: requestParams });

  const response = await axios(requestParams);

  await dataDogLogger.info(
    { originalUrl: 'isCustomWebhookLoyaltyTask axios response' },
    {
      axios: {
        data: response.data,
        status: response.status,
        statusText: response.statusText,
        headers: response.headers,
      },
    },
  );

  const successMatch: boolean = checkAllOptionsMatch(response, request.successfulResponseOptions);
  return successMatch;
};

function checkNestedMatch(data, key, value) {
  const keys = key.split('.');
  let nestedData = data;

  for (const k of keys) {
    if (!nestedData || typeof nestedData !== 'object') {
      return false;
    }
    nestedData = nestedData[k];
  }

  return nestedData === value;
}

function checkAllOptionsMatch(response, options) {
  for (const option of options) {
    const { key, value } = option;
    const isMatch = checkNestedMatch(response.data, key, value);

    if (isMatch) {
      return true;
    }
  }

  return false;
}
