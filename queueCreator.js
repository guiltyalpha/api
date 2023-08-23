require('dotenv').config();
const { SQSClient, CreateQueueCommand } = require('@aws-sdk/client-sqs');

const sqsClient = new SQSClient({
  endpoint: process.env.SQS_SERVICE_ENDPOINT,
  credentials: {
    accessKeyId: process.env.SQS_ACCESS_KEY_ID,
    secretAccessKey: process.env.SQS_SECRET_ACCESS_KEY,
  },
  region: process.env.SQS_REGION,
});

const createQueue = (queueName) => {
  return sqsClient.send(
    new CreateQueueCommand({
      QueueName: queueName,
    }),
  );
};

createQueue(process.env.SQS_LIKES_QUEUE)
  .then(() => console.log(`created ${process.env.SQS_LIKES_QUEUE} queue`))
  .catch((error) => {
    console.log(error);
  });
createQueue(process.env.SQS_RETWEETS_QUEUE)
  .then(() => console.log(`created ${process.env.SQS_RETWEETS_QUEUE} queue`))
  .catch((error) => {
    console.log(error);
  });
createQueue(process.env.SQS_CHECK_USER_QUEUE)
  .then(() => console.log(`created ${process.env.SQS_CHECK_USER_QUEUE} queue`))
  .catch((error) => {
    console.log(error);
  });
