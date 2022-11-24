import { getUserIsBotScore } from './botometer';
import { addTaskInQueue, getTaskFromQueue, removeTaskFromQueue } from '../services/sqs';
import { TweetCheckUserValue } from './tweetAnalyzerService';

export const tweetCheckUserWorker = async () => {
  try {
    const likesMessages = await getTaskFromQueue('checkUser');
    likesMessages.forEach((message) => {
      tweetCheckUserHandler(message.ReceiptHandle, message.Body);
    });
  } catch (error) {
    console.log(error);
  }
};

const tweetCheckUserHandler = async (receiptHandle?: string, body?: string) => {
  if (!body || !receiptHandle) return;
  const handlerData = JSON.parse(body) as TweetCheckUserValue;

  await removeTaskFromQueue('checkUser', receiptHandle);
  const user = handlerData.uncheckedUsers.shift();
  if (!user) return;

  const userIsBotScore = await getUserIsBotScore(handlerData.wallet, user.id, user.username);
  console.log(user.username, userIsBotScore);

  if (handlerData.uncheckedUsers.length > 0) {
    await addTaskInQueue('checkUser', handlerData);
  }
  // save in progress
};
