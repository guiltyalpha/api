import { SNSClient, PublishCommand } from '@aws-sdk/client-sns';

import { getConfig } from '../../../config';
import { logger } from '../../logger';

const log = logger(__filename);

export const sendSNSNotification = async (message: string) => {
  const { SNS_ARN, SQS_REGION, ENV } = getConfig();

  const params = {
    Message: `Environment: ${ENV || 'PRODUCTION'} ` + message,
    TopicArn: SNS_ARN,
  };
  try {
    const publishText = await new SNSClient({ region: SQS_REGION }).send(new PublishCommand(params));
    log.info(publishText, 'SEND SNS MESSAGE');
  } catch (error) {
    log.error(error, 'happen error when try to send message to sns');
  }
};
