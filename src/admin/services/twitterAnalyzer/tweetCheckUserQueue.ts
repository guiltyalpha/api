import { logger } from '../../../shared/logger';
import { addTaskInQueue, getAllTasksFromQueue, Queues, removeTaskFromQueue } from '../../../shared/services/aws/sqs';
import { TweetCheckUserValue } from '../../../shared/types/interfaces';
import { storeInProgressQuestUnlimitedStats } from '../loyalty/updateProgress/questUnlimitedProgress';
import { getUserIsBotScore } from './botometer';

const log = logger(__filename);

export const tweetCheckUserWorker = async () => {
  try {
    const checkMessages = await getAllTasksFromQueue(Queues.checkUser);
    checkMessages.forEach((message) => {
      tweetCheckUserHandler(message.ReceiptHandle, message.Body);
    });
  } catch (error) {
    console.log(error);
  }
};

const tweetCheckUserHandler = async (receiptHandle?: string, body?: string) => {
  if (!body || !receiptHandle) return;
  const handlerData = JSON.parse(body) as TweetCheckUserValue;

  await removeTaskFromQueue(Queues.checkUser, receiptHandle);

  log.info(
    `tweetCheckUserHandler | uncheckedUsers ${handlerData.uncheckedUsers.length} | questCompletedUnlimitedTaskId ${handlerData.questCompletedUnlimitedTaskId}`,
  );

  const user = handlerData.uncheckedUsers.shift();
  if (!user) return;

  const checkedUser = await getUserIsBotScore(handlerData.investorId, user.id, user.username);
  log.info(`checked user score: ${checkedUser.score}`);

  if (handlerData.uncheckedUsers.length > 0) {
    await addTaskInQueue(Queues.checkUser, handlerData);
  }
  // save in progress
  await storeInProgressQuestUnlimitedStats(
    handlerData.questCompletedUnlimitedTaskId,
    handlerData.loyaltyTaskId,
    handlerData.type,
    [checkedUser],
  );
};
