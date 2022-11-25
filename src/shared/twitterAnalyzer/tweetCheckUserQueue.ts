import { getUserIsBotScore } from './botometer';
import { addTaskInQueue, getTaskFromQueue, removeTaskFromQueue } from '../services/sqs';
import { TweetCheckUserValue } from '.';
import { Queues } from '../interfaces';
import { updateLoyaltyAdditionalProgramProgress } from '../services/additionalProgram/updateProgress';

export const tweetCheckUserWorker = async () => {
  try {
    const likesMessages = await getTaskFromQueue(Queues.CheckUser);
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

  await removeTaskFromQueue(Queues.CheckUser, receiptHandle);
  const user = handlerData.uncheckedUsers.shift();
  if (!user) return;

  const checkedUser = await getUserIsBotScore(handlerData.wallet, user.id, user.username);
  console.log(user.username, checkedUser);

  if (handlerData.uncheckedUsers.length > 0) {
    await addTaskInQueue(Queues.CheckUser, handlerData);
  }
  // save in progress
  await updateLoyaltyAdditionalProgramProgress(
    handlerData.loyaltyProgressId,
    handlerData.loyaltyTaskId,
    [checkedUser],
    'likes',
  );
};
