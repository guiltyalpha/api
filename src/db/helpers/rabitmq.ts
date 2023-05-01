import amqp from 'amqplib';

export const sendMessage = async (message) => {
  const connection = await amqp.connect('amqp://127.0.0.1');
  const channel = await connection.createChannel();
  const queueName = 'twitterQueue';

  message = JSON.stringify(message);
  await channel.assertQueue(queueName, { durable: true });
  await channel.sendToQueue(queueName, Buffer.from(message));
  await channel.close();
  await connection.close();
};
