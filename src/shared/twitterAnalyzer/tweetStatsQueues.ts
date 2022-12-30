import { AnalyzingData, TweetAnalyzingProgress, TweetStatsTypeEnum, UserStatsObject } from '../interfaces';
import { logger } from '../logger';
import {
  getAdditionalProgramData,
  updateLoyaltyAdditionalProgramProgress,
  updateStructureAdditionalProgramData,
  updateTweetStatsAdditionalProgramData,
} from '../services/additionalProgram/updateProgress';
import {
  twitterGetTweetLikesUsersService,
  twitterGetTweetQuoteReTweetsUsersService,
  twitterGetTweetReTweetsUsersService,
} from '../services/socials/twitter';
import { addTaskInQueue, getTaskFromQueue, Queues, removeTaskFromQueue } from '../services/aws/sqs';
import { sortTwitterUsers } from './botometer';
import { TweetStatsRecord } from '../interfaces/loyalty';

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
  await removeTaskFromQueue(Queues[type], receiptHandle);

  if (newUsers.length <= 50) {
    // if get all tweet likes
    handlerData.checkedTweets.push(handlerData.onCheckingData.tweetId);

    const uncheckedTweets = handlerData.tweetAnalyzerData.analyzingData.filter(
      (data) => !handlerData.checkedTweets.includes(data.tweetId),
    );
    if (uncheckedTweets.length !== 0) {
      handlerData.onCheckingData = uncheckedTweets[0];
      await addTaskInQueue(Queues[type], handlerData);
    }
    return await saveNewUsersAndAddInCheckQueue(
      type,
      handlerData.tweetAnalyzerData.wallet,
      handlerData.onCheckingData,
      newUsers,
    );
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
  const mapUsers = (user) => {
    return { id: user.id, username: user.username };
  };

  const tweetStatsUsers = await fetchStatsUsers(type, handlerData);
  console.log('tweetStatsUsers: ', tweetStatsUsers);
  const statsUsersData = await getUsersData(type, checkingTweetData);
  console.log('statsUsersData: ', statsUsersData);
  const newUsers = tweetStatsUsers.data.filter((user) => !statsUsersData.includes(user.id)).map(mapUsers);
   console.log(statsUsersData);

  return {
    newUsers,
    paginationToken: tweetStatsUsers.paginationToken,
  };
};

const getUsersData = async (type: TweetStatsTypeEnum, checkingTweetData: AnalyzingData) => {
  if (checkingTweetData[type]) {
    return checkingTweetData[type].users;
  }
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

const fetchStatsUsers = async (type: TweetStatsTypeEnum, jobData) => {
  try {
    if (type === TweetStatsTypeEnum.Likes) {
      const { data, meta } = await twitterGetTweetLikesUsersService(
        jobData.tweetAnalyzerData.wallet,
        jobData.onCheckingData.tweetId,
        jobData.onCheckingData?.paginationToken?.likes,
      );
      return { data: data || [], paginationToken: { likes: meta?.next_token } };
    }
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
  } catch (error) {
    log.error(error, `getStatsUsers | ${type} | tweetId:${jobData.onCheckingData.tweetId}`);
    return { data: [], paginationToken: {} };
  }
};

const saveNewUsersAndAddInCheckQueue = async (
  type: TweetStatsTypeEnum,
  wallet: string,
  onCheckingData: AnalyzingData,
  newUsers,
) => {
  if (newUsers && newUsers.length > 0) {
    await updateTweetStatsAdditionalProgramData(
      onCheckingData.loyaltyProgressId,
      onCheckingData.loyaltyTaskId,
      type,
      newUsers.map((user) => user.id),
    );

    const { checkedUsers, uncheckedUsers } = await sortTwitterUsers(newUsers);

    log.info(
      `checkedUsers: ${checkedUsers.length} | uncheckedUsers: ${uncheckedUsers.length} | tweetId:${onCheckingData.tweetId} | progressId: ${onCheckingData.loyaltyProgressId}`,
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
