import { LoyaltyTask } from '../../../../../db/entity';
import axios from 'axios';
import { CustomWebhookTaskBody } from '../../../../../db/types/interfaces/loyalty/tasks';
import { Logger } from '../../../../helpers';
import { taskProgressModel } from '../../../../../db/models';
import { CustomWebhookTaskProgressBody } from '../../../../../db/types/interfaces/taskProgress/customWebhook.types';
import { BadRequestError, BadRequestErrorKeys } from '../../../../errors';
const dataDogLogger = new Logger();

export const isCustomWebhookLoyaltyTask = async (requestedBody, loyaltyTask: LoyaltyTask, investorId) => {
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

  await dataDogLogger.info(
    { originalUrl: `/api/loyalty-tasks/${loyaltyTask.id}/completed` },
    { requestTo3rdParty: requestParams },
  );

  const response = await axios(requestParams);

  await dataDogLogger.info(
    { originalUrl: `/api/loyalty-tasks/${loyaltyTask.id}/completed` },
    {
      responseFrom3rdParty: {
        data: response.data,
        status: response.status,
        statusText: response.statusText,
        headers: response.headers,
      },
    },
  );

  if (request.uniqueOnly) {
    const taskProgresses = await taskProgressModel.getByLoyaltyTaskId(loyaltyTask.id);
    const userInput = requestedBody[requestKey];
    for (const currTaskProgress of taskProgresses) {
      const json = currTaskProgress.json as CustomWebhookTaskProgressBody;
      if (json.successfulResponse && json.successfulResponse === userInput) {
        throw new BadRequestError(BadRequestErrorKeys.NotValidDataProvided, 'Value already used');
      }
    }
  }

  const successMatch: boolean = checkAllOptionsMatch(response, request.successfulResponseOptions);

  return {
    status: successMatch,
    json: {
      userInput: requestedBody[requestKey],
    },
  };
};

function getNestedValue(data, key) {
  const keys = key.split('.');
  let nestedData = data;

  for (const k of keys) {
    if (!nestedData || typeof nestedData !== 'object') {
      return false;
    }
    nestedData = nestedData[k];
  }

  return nestedData;
}

function checkAllOptionsMatch(response, options) {
  for (const option of options) {
    const { key, value } = option;
    const isMatch = getNestedValue(response.data, key) === value;

    if (isMatch) {
      return true;
    }
  }

  return false;
}
