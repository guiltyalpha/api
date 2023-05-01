import amqp from 'amqplib';

export const sendMessage = async (message) => {
  const connection = await amqp.connect(process.env.RABBITMQ_URL);
  const channel = await connection.createChannel();
  const queueName = process.env.TWITTER_SERVICE_RABBITMQ_QUEUE_NAME;

  message = JSON.stringify(message);
  await channel.assertQueue(queueName, { durable: true });
  await channel.sendToQueue(queueName, Buffer.from(message));
  await channel.close();
  await connection.close();
};
