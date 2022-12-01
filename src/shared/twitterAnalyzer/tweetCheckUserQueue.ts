import { getUserIsBotScore } from './botometer';
// import { addTaskInQueue, getTaskFromQueue, Queues, removeTaskFromQueue } from '../services/sqs';
import { updateLoyaltyAdditionalProgramProgress } from '../services/additionalProgram/updateProgress';
import { logger } from '../logger';
import { TweetCheckUserValue } from '../interfaces';

const log = logger(__filename);

export const tweetCheckUserWorker = async () => {
  try {
    // const likesMessages = await getTaskFromQueue(Queues.checkUser);
    // likesMessages.forEach((message) => {
    //   tweetCheckUserHandler(message.ReceiptHandle, message.Body);
    // });
  } catch (error) {
    console.log(error);
  }
};

// const tweetCheckUserHandler = async (receiptHandle?: string, body?: string) => {
//   if (!body || !receiptHandle) return;
//   const handlerData = JSON.parse(body) as TweetCheckUserValue;

//   log.info(
//     `tweetCheckUserHandler | uncheckedUsers ${handlerData.uncheckedUsers.length} | progressId ${handlerData.loyaltyProgressId}`,
//   );

//   const user = handlerData.uncheckedUsers.shift();
//   if (!user) return;

//   const checkedUser = await getUserIsBotScore(handlerData.wallet, user.id, user.username);
//   log.info(`checked user score: ${checkedUser.score}`);
//   await removeTaskFromQueue(Queues.checkUser, receiptHandle);

//   if (handlerData.uncheckedUsers.length > 0) {
//     await addTaskInQueue(Queues.checkUser, handlerData);
//   }
//   // save in progress
//   await updateLoyaltyAdditionalProgramProgress(
//     handlerData.loyaltyProgressId,
//     handlerData.loyaltyTaskId,
//     [checkedUser],
//     handlerData.type,
//   );
// };
