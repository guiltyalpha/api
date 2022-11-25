import { Queues } from '../interfaces';
import {
  getAdditionalProgramData,
  updateLoyaltyAdditionalProgramProgress,
  updateStructureAdditionalProgramData,
  updateTweetStatsAdditionalProgramData,
} from '../services/additionalProgram/updateProgress';
import { twitterGetTweetLikesUsersService } from '../services/socials/twitter';
import { addTaskInQueue, getTaskFromQueue, removeTaskFromQueue } from '../services/sqs';
import { sortTwitterUsers } from './botometer';
import { AnalyzingData, TweetAnalyzingProgress } from '.';

export const tweetStatsWorker = async () => {
  try {
    const likesMessages = await getTaskFromQueue(Queues.Likes);
    likesMessages.forEach((message) => tweetStatsLikesHandler(message.ReceiptHandle, message.Body));
  } catch (error) {
    console.log(error);
  }
};

const tweetStatsLikesHandler = async (receiptHandle?: string, body?: string) => {
  if (!body || !receiptHandle) return;
  const handlerData = JSON.parse(body) as TweetAnalyzingProgress;

  const checkingTweetData =
    handlerData.onCheckingData ||
    (() => {
      handlerData.onCheckingData = handlerData.tweetAnalyzerData.analyzingData[0];
      return handlerData.onCheckingData;
    })();

  const likesUsersData = await getLikesUsersData(checkingTweetData);

  const tweetLikesUsers = await getLikedUsers(handlerData);

  const newUsers = tweetLikesUsers.data
    .filter((user) => !likesUsersData.includes(user.id))
    .map((user) => {
      return { id: user.id, username: user.username };
    });

  await removeTaskFromQueue(Queues.Likes, receiptHandle);

  if (newUsers.length <= 50) {
    // if get all tweet likes
    handlerData.checkedTweets.push(handlerData.onCheckingData.tweetId);

    const uncheckedTweets = handlerData.tweetAnalyzerData.analyzingData.filter(
      (data) => !handlerData.checkedTweets.includes(data.tweetId),
    );
    if (uncheckedTweets.length !== 0) {
      handlerData.onCheckingData = uncheckedTweets[0];
      await addTaskInQueue(Queues.Likes, handlerData);
    }
    return await saveNewUsersAndAddInCheckQueue(
      handlerData.tweetAnalyzerData.wallet,
      handlerData.onCheckingData,
      newUsers,
    );
  }
  // get next chunk
  handlerData.onCheckingData.paginationToken = tweetLikesUsers.meta.next_token;
  await addTaskInQueue(Queues.Likes, handlerData);
  await saveNewUsersAndAddInCheckQueue(handlerData.tweetAnalyzerData.wallet, handlerData.onCheckingData, newUsers);
};

const getLikesUsersData = async (checkingTweetData: AnalyzingData) => {
  const additionalProgramData = await getAdditionalProgramData(
    checkingTweetData.loyaltyProgressId,
    checkingTweetData.loyaltyTaskId,
  );

  if (!additionalProgramData.likes.users) {
    await updateStructureAdditionalProgramData(
      checkingTweetData.loyaltyProgressId,
      checkingTweetData.loyaltyTaskId,
      'likes',
      { count: additionalProgramData.likes, users: [] },
    );
    return [];
  }

  return additionalProgramData.likes.users;
};

const getLikedUsers = async (jobData) => {
  try {
    const { data, meta } = await twitterGetTweetLikesUsersService(
      jobData.tweetAnalyzerData.wallet,
      jobData.onCheckingData.tweetId,
      jobData.onCheckingData.paginationToken,
    );
    return { data: data || [], meta };
  } catch (error) {
    console.log(error);
    return { data: [], meta: {} };
  }
};

const saveNewUsersAndAddInCheckQueue = async (wallet: string, onCheckingData: AnalyzingData, newUsers) => {
  if (newUsers && newUsers.length > 0) {
    await updateTweetStatsAdditionalProgramData(
      onCheckingData.loyaltyProgressId,
      onCheckingData.loyaltyTaskId,
      'likes',
      newUsers.map((user) => user.id),
    );

    const { checkedUsers, uncheckedUsers } = await sortTwitterUsers(newUsers);

    if (uncheckedUsers.length > 0) {
      await addTaskInQueue(Queues.CheckUser, {
        wallet,
        loyaltyProgressId: onCheckingData.loyaltyProgressId,
        loyaltyTaskId: onCheckingData.loyaltyTaskId,
        uncheckedUsers,
      });
    }

    if (checkedUsers.length > 0) {
      // update additionalProgram loyalty progress
      await updateLoyaltyAdditionalProgramProgress(
        onCheckingData.loyaltyProgressId,
        onCheckingData.loyaltyTaskId,
        checkedUsers,
        'likes',
      );
    }
  }
};
