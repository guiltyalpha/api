import { AnalyzingData, TweetAnalyzingProgress, TweetStatsTypeEnum, UserStatsObject } from '../interfaces';
import { logger } from '../logger';

import {
  twitterGetTweetLikesUsersService,
  twitterGetTweetQuoteReTweetsUsersService,
  twitterGetTweetReTweetsUsersService,
} from '../services/socials/twitter';
import { addTaskInQueue, getTaskFromQueue, Queues, removeTaskFromQueue } from '../services/aws/sqs';
import { sortTwitterUsers } from './botometer';
import { TweetStatsRecord } from '../interfaces/loyalty';
import {
  getAdditionalProgramData,
  updateLoyaltyAdditionalProgramProgress,
  updateTweetStatsAdditionalProgramData,
} from '../services/additionalProgram/updateProgress/loyaltyProjectProgress';

const log = logger(__filename);

export const tweetStatsWorker = async () => {
  try {
    const [likesMessages, reTweetsMessages] = await Promise.all([
      getTaskFromQueue(Queues.likes),
      getTaskFromQueue(Queues.reTweets),
    ]);

    likesMessages.forEach((message) => {
      tweetStatsHandler(TweetStatsTypeEnum.Likes, message.ReceiptHandle, message.Body);
    });
    reTweetsMessages.forEach((message) => {
      tweetStatsHandler(TweetStatsTypeEnum.ReTweets, message.ReceiptHandle, message.Body);
    });
  } catch (error) {
    log.error(error, 'Error with tweetStatsWorker');
  }
};

const tweetStatsHandler = async (type: TweetStatsTypeEnum, receiptHandle?: string, body?: string) => {
  if (!body || !receiptHandle) return;
  const handlerData = JSON.parse(body) as TweetAnalyzingProgress;

  const checkingTweetData =
    handlerData.onCheckingData ||
    (() => {
      handlerData.onCheckingData = handlerData.tweetAnalyzerData.analyzingData[0];
      return handlerData.onCheckingData;
    })();

  const { newUsers, paginationToken } = await getNewUsers(type, checkingTweetData, handlerData);

  log.info(
    `${type}| found new ${newUsers.length} users | tweetId:${checkingTweetData.tweetId} | progressId: ${handlerData.onCheckingData.loyaltyProgressId}`,
  );
  try {
    await removeTaskFromQueue(Queues[type], receiptHandle);
  } catch (error) {
    log.error(error, `removeTaskFromQueue: ${Queues[type]}`);
  }

  if (newUsers.length <= 50) {
    // if get all tweet likes
    handlerData.checkedTweets.push(handlerData.onCheckingData.tweetId);

    const uncheckedTweets = handlerData.tweetAnalyzerData.analyzingData.filter(
      (data) => !handlerData.checkedTweets.includes(data.tweetId),
    );

    await saveNewUsersAndAddInCheckQueue(
      type,
      handlerData.tweetAnalyzerData.wallet,
      handlerData.onCheckingData,
      newUsers,
    );

    if (uncheckedTweets.length !== 0) {
      handlerData.onCheckingData = uncheckedTweets[0];
      await addTaskInQueue(Queues[type], handlerData);
    }
    return;
  }
  // get next chunk
  handlerData.onCheckingData.paginationToken = paginationToken;
  await addTaskInQueue(Queues[type], handlerData);
  await saveNewUsersAndAddInCheckQueue(
    type,
    handlerData.tweetAnalyzerData.wallet,
    handlerData.onCheckingData,
    newUsers,
  );
};

const getNewUsers = async (
  type: TweetStatsTypeEnum,
  checkingTweetData: AnalyzingData,
  handlerData: TweetAnalyzingProgress,
) => {
  const tweetStatsUsers = await fetchStatsUsers(type, handlerData);
  const statsUsersData = await getUsersData(type, checkingTweetData);
  const newUsers = tweetStatsUsers.data.filter((user) => !statsUsersData.includes(user.id));

  log.info(
    `OLD USERS: ${statsUsersData.length} | progressId: ${checkingTweetData.loyaltyProgressId} | taskId: ${checkingTweetData.loyaltyTaskId}`,
  );
  log.info(
    newUsers,
    `NEW USERS: ${newUsers.length} | progressId: ${checkingTweetData.loyaltyProgressId} | taskId: ${checkingTweetData.loyaltyTaskId}`,
  );

  return {
    newUsers,
    paginationToken: tweetStatsUsers.paginationToken,
  };
};

const getUsersData = async (type: TweetStatsTypeEnum, checkingTweetData: AnalyzingData) => {
  const additionalProgramData = await getAdditionalProgramData(
    checkingTweetData.loyaltyProgressId,
    checkingTweetData.loyaltyTaskId,
  );

  if (!additionalProgramData || !additionalProgramData[type])
    throw new Error(
      `getUsersData, additionalProgramData[type] no exist: ${type} | loyaltyProgressId: ${checkingTweetData.loyaltyProgressId}`,
    );
  const addProgramData = additionalProgramData[type] as TweetStatsRecord;
  return addProgramData.users;
};

const fetchStatsUsers = async (
  type: TweetStatsTypeEnum,
  jobData: TweetAnalyzingProgress,
): Promise<{
  data: UserStatsObject[];
  paginationToken: {
    likes?: string;
    reTweet?: string;
    quoteReTweet?: string;
  };
}> => {
  try {
    if (type === TweetStatsTypeEnum.Likes) {
      return fetchLikesUsers(jobData);
    }
    return fetchReTweetsUsers(jobData);
  } catch (error) {
    log.error(error, `getStatsUsers | ${type} | tweetId:${jobData.onCheckingData?.tweetId}`);
    return { data: [], paginationToken: {} };
  }
};

const fetchLikesUsers = async (jobData) => {
  const { data, meta } = await twitterGetTweetLikesUsersService(
    jobData.tweetAnalyzerData.wallet,
    jobData.onCheckingData.tweetId,
    jobData.onCheckingData?.paginationToken?.likes,
  );
  return { data: data || [], paginationToken: { likes: meta?.next_token } };
};

const fetchReTweetsUsers = async (jobData) => {
  const reTweetsData = await twitterGetTweetReTweetsUsersService(
    jobData.tweetAnalyzerData.wallet,
    jobData.onCheckingData.tweetId,
    jobData.onCheckingData?.paginationToken?.reTweet,
  );
  const quoteReTweetsData = await twitterGetTweetQuoteReTweetsUsersService(
    jobData.tweetAnalyzerData.wallet,
    jobData.onCheckingData.tweetId,
    jobData.onCheckingData?.paginationToken?.quoteReTweet,
  );
  const allReTweetUsers = [...(reTweetsData.data || []), ...(quoteReTweetsData.data || [])];

  return {
    data: [...new Map(allReTweetUsers.map((item) => [item.id, item])).values()],
    paginationToken: { reTweet: reTweetsData.meta?.next_token, quoteReTweet: quoteReTweetsData.meta?.next_token },
  };
};

const saveNewUsersAndAddInCheckQueue = async (
  type: TweetStatsTypeEnum,
  wallet: string,
  onCheckingData: AnalyzingData,
  newUsers: UserStatsObject[],
) => {
  if (newUsers && newUsers.length > 0) {
    await updateTweetStatsAdditionalProgramData(
      onCheckingData.loyaltyProgressId,
      onCheckingData.loyaltyTaskId,
      type,
      newUsers,
    );

    const { checkedUsers, uncheckedUsers } = await sortTwitterUsers(newUsers);

    log.info(
      `checkedUsers: ${checkedUsers.length} | uncheckedUsers: ${uncheckedUsers.length} | tweetId:${onCheckingData.tweetId} | progressId: ${onCheckingData.loyaltyProgressId}`,
    );

    log.info(
      checkedUsers,
      `CHECKED USERS | progressId: ${onCheckingData.loyaltyProgressId} | taskId: ${onCheckingData.loyaltyTaskId}`,
    );
    log.info(
      uncheckedUsers,
      `UNCHECKED USERS | progressId: ${onCheckingData.loyaltyProgressId} | taskId: ${onCheckingData.loyaltyTaskId}`,
    );

    if (uncheckedUsers.length > 0) {
      await addTaskInQueue(Queues.checkUser, {
        wallet,
        type,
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
        type,
      );
    }
  }
};
