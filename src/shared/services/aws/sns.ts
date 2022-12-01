import AWS from 'aws-sdk';

import { getConfig } from '../../config';

// export const sendSNSNotification = async (message: string) => {
//   const { SNS_ARN } = getConfig();

//   var params = {
//     Message: message,
//     TopicArn: SNS_ARN,
//   };

//   var publishTextPromise = new AWS.SNS({ apiVersion: '2010-03-31' }).publish(params).promise();

//   publishTextPromise
//     .then(function (data) {
//       console.log(`Message ${params.Message} sent to the topic ${params.TopicArn}`);
//       console.log('MessageID is ' + data.MessageId);
//     })
//     .catch(function (err) {
//       console.error(err, err.stack);
//     });
// };
