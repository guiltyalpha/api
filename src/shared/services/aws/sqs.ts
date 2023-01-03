import {
  SQSClient,
  SendMessageCommand,
  ReceiveMessageCommand,
  DeleteMessageCommand,
  Message,
} from '@aws-sdk/client-sqs';

import { getConfig } from '../../config';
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

console.log(sqsConfig());

const sqsClient = new SQSClient(sqsConfig());

const getQueueUrl = (queueName) => SQS_SERVICE_ENDPOINT + '/' + SQS_ACCOUNT_ID + '/' + queueName;

export const addTaskInQueue = (queueName: string, queueData) => {
  if (NO_TWEET_ANALYZE) return [];

  return sqsClient.send(
    new SendMessageCommand({
      QueueUrl: getQueueUrl(queueName),
      MessageBody: JSON.stringify(queueData),
      MessageGroupId: ENV !== 'local' ? 'default-group' : undefined,
    }),
  );
};

export const getTaskFromQueue = async (queueName: string): Promise<Message[]> => {
  try {
    if (NO_TWEET_ANALYZE) return [];

    const response = await sqsClient.send(
      new ReceiveMessageCommand({
        QueueUrl: getQueueUrl(queueName),
        MessageAttributeNames: ['All'],
        VisibilityTimeout: 0,
        WaitTimeSeconds: 0,
      }),
    );
    return response.Messages || [];
  } catch (error) {
    log.error(error, 'getTaskFromQueue SQS ERROR');
    return [];
  }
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
