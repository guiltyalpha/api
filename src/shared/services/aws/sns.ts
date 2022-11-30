import AWS from 'aws-sdk';

import { getConfig } from '../../config';
import { logger } from '../../logger';

const log = logger(__filename);

export const sendSNSNotification = async (message: string) => {
  const { SNS_ARN } = getConfig();

  const params = {
    Message: message,
    TopicArn: SNS_ARN,
  };

  const publishTextPromise = new AWS.SNS({ apiVersion: '2010-03-31' }).publish(params).promise();

  publishTextPromise
    .then(function (data) {
      log.info(`Message ${params.Message} sent to the topic ${params.TopicArn}`);
      log.info('MessageID is ' + data.MessageId);
    })
    .catch(function (err) {
      log.error(err, 'Error with publishTextPromise SNS');
    });
};
