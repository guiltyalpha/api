import AWS from 'aws-sdk';
import { MessageList } from 'aws-sdk/clients/sqs';
import { getConfig } from '../config';
import { logger } from '../logger';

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
} = getConfig();

const getSqsConfig = () => {
  const config =
    ENV === 'local'
      ? {
          endpoint: SQS_SERVICE_ENDPOINT,
          accessKeyId: SQS_ACCESS_KEY_ID,
          secretAccessKey: SQS_SECRET_ACCESS_KEY,
          region: SQS_REGION,
        }
      : {
          endpoint: SQS_SERVICE_ENDPOINT,
          region: SQS_REGION,
        };

  log.info(config, 'SQS CONFIG');
  return config;
};

const sqs = new AWS.SQS(getSqsConfig());

const getQueueUrl = (queueName) => SQS_SERVICE_ENDPOINT + '/' + SQS_ACCOUNT_ID + '/' + queueName;

export const addTaskInQueue = (queueName: string, queueData) =>
  new Promise((resolve, reject) => {
    if (!queueName) reject('No queueName');

    const messageObject = {
      QueueUrl: getQueueUrl(queueName),
      MessageBody: JSON.stringify(queueData),
    };

    sqs.sendMessage(messageObject, (err, data) => (err ? reject(err) : resolve(data.MessageId)));
  });

export const getTaskFromQueue = (queueName: string): Promise<MessageList> =>
  new Promise((resolve, reject) => {
    if (!queueName) reject('No queueName');
    const receiveParams = {
      QueueUrl: getQueueUrl(queueName),
      MessageAttributeNames: ['All'],
      VisibilityTimeout: 5,
      WaitTimeSeconds: 0,
    };
    sqs.receiveMessage(receiveParams, (err, data) => {
      return err ? reject(err) : resolve(data.Messages || []);
    });
  });

export const removeTaskFromQueue = (queueName: string, receiptHandle: string) =>
  new Promise((resolve, reject) => {
    if (!queueName) reject('No queueName');
    const receiveParams = {
      QueueUrl: getQueueUrl(queueName),
      ReceiptHandle: receiptHandle,
    };
    sqs.deleteMessage(receiveParams, (err, data) => {
      return err ? reject(err) : resolve(data);
    });
  });

export const Queues = {
  likes: SQS_LIKES_QUEUE,
  reTweets: SQS_RETWEETS_QUEUE,
  checkUser: SQS_CHECK_USER_QUEUE,
};
