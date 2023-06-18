import {
  SQSClient,
  SendMessageCommand,
  ReceiveMessageCommand,
  DeleteMessageCommand,
  Message,
} from '@aws-sdk/client-sqs';

import { getConfig } from '../../../config';
import { logger } from '../../logger';

const log = logger(__filename);

const {
  ENV,
  SQS_REGION,
  SQS_SERVICE_ENDPOINT,
  SQS_ACCESS_KEY_ID,
  SQS_SECRET_ACCESS_KEY,
  SQS_ACCOUNT_ID,
  SQS_LIKES_QUEUE,
  SQS_RETWEETS_QUEUE,
  SQS_CHECK_USER_QUEUE,
  NO_TWEET_ANALYZE,
} = getConfig();

const sqsConfig = () => {
  return ENV === 'local'
    ? {
        endpoint: SQS_SERVICE_ENDPOINT,
        credentials: {
          accessKeyId: SQS_ACCESS_KEY_ID,
          secretAccessKey: SQS_SECRET_ACCESS_KEY,
        },
        region: SQS_REGION,
      }
    : {
        region: SQS_REGION,
      };
};

log.info(sqsConfig(), 'SQS config');

const sqsClient = new SQSClient(sqsConfig());

const getQueueUrl = (queueName) => SQS_SERVICE_ENDPOINT + '/' + SQS_ACCOUNT_ID + '/' + queueName;

export const addTaskInQueue = (queueName: string, queueData) => {
  if (NO_TWEET_ANALYZE) return [];

  return sqsClient.send(
    new SendMessageCommand({
      QueueUrl: getQueueUrl(queueName),
      MessageBody: JSON.stringify(queueData),
    }),
  );
};

export const getAllTasksFromQueue = async (queueName: string): Promise<Message[]> => {
  try {
    if (NO_TWEET_ANALYZE) return [];

    const allMessages: Message[] = [];

    let isHandled = false;
    let requestCount = 0;

    do {
      try {
        const { Messages } = await getTaskFromQueue(queueName);
        requestCount++;
        if (requestCount === 100) {
          isHandled = true;
          log.info('Made 100 requests to queue !!!');
        }
        if (Messages && Messages.length > 0) allMessages.push(...Messages);
        if (!Messages || Messages.length === 0) isHandled = true;
      } catch (error) {
        // log.error(error, 'getTaskFromQueue SQS ERROR');
        isHandled = true;
      }
    } while (!isHandled);

    if (allMessages.length > 0) log.info(`queueName: ${queueName}, received ${allMessages.length} messages`);

    return allMessages;
  } catch (error) {
    // log.error(error, 'getTaskFromQueue SQS ERROR');
    return [];
  }
};

const getTaskFromQueue = async (queueName: string) => {
  return sqsClient.send(
    new ReceiveMessageCommand({
      QueueUrl: getQueueUrl(queueName),
      MessageAttributeNames: ['All'],
      MaxNumberOfMessages: 10,
    }),
  );
};

export const removeTaskFromQueue = async (queueName: string, receiptHandle: string) => {
  if (NO_TWEET_ANALYZE) return;
  return sqsClient.send(
    new DeleteMessageCommand({
      QueueUrl: getQueueUrl(queueName),
      ReceiptHandle: receiptHandle,
    }),
  );
};

export const Queues = {
  likes: SQS_LIKES_QUEUE,
  reTweets: SQS_RETWEETS_QUEUE,
  checkUser: SQS_CHECK_USER_QUEUE,
};
