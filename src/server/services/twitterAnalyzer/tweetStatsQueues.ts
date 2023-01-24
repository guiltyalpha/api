import { logger } from '../../../shared/logger';
import { twitterApiService } from '../../../shared/services/apis/twitter/twitterApiService';
import { addTaskInQueue, getAllTasksFromQueue, Queues, removeTaskFromQueue } from '../../../shared/services/aws/sqs';
import {
  AnalyzingData,
  TweetAnalyzingProgress,
  TweetStatsTypeEnum,
  UserStatsObject,
} from '../../../shared/types/interfaces';
import { TweetStatsRecord } from '../../../shared/types/interfaces/loyalty';

import {
  getAdditionalProgramData,
  updateLoyaltyAdditionalProgramProgress,
  updateTweetStatsAdditionalProgramData,
} from '../loyalty/additionalProgram/updateProgress/loyaltyProjectProgress';
import { sortTwitterUsers } from './botometer';

const log = logger(__filename);

export const tweetStatsWorker = async () => {
  try {
    const [likesMessages, reTweetsMessages] = await Promise.all([
      getAllTasksFromQueue(Queues.likes),
      getAllTasksFromQueue(Queues.reTweets),
    ]);
    log.info('Start handle likes tasks');
    await Promise.allSettled(
      likesMessages.map((message) => tweetStatsHandler(TweetStatsTypeEnum.Likes, message.ReceiptHandle, message.Body)),
    );
    log.info('Stop likes and Start handle reTweets tasks');
    await Promise.allSettled(
      reTweetsMessages.map((message) =>
        tweetStatsHandler(TweetStatsTypeEnum.ReTweets, message.ReceiptHandle, message.Body),
      ),
    );
    log.info('Stop handle reTweets tasks');
  } catch (error) {
    log.error(error, 'Error with tweetStatsWorker');
  }
};

const tweetStatsHandler = async (type: TweetStatsTypeEnum, receiptHandle?: string, body?: string) => {
  if (!body || !receiptHandle) return;
  const handlerData = JSON.parse(body) as TweetAnalyzingProgress;

  try {
    await removeTaskFromQueue(Queues[type], receiptHandle);
  } catch (error) {
    log.error(error, `removeTaskFromQueue: ${Queues[type]}`);
  }

  const checkingTweetData =
    handlerData.onCheckingData ||
    (() => {
      handlerData.onCheckingData = handlerData.tweetAnalyzerData.analyzingData[0];
      return handlerData.onCheckingData;
    })();

  const { newUsers, paginationToken } = await getNewUsers(
    type,
    handlerData.tweetAnalyzerData.investorId,
    checkingTweetData,
  );

  log.info(
    `${type}| found new ${newUsers.length} users | tweetId:${checkingTweetData.tweetId} | progressId: ${checkingTweetData.loyaltyProgressId}`,
  );

  if (newUsers.length <= 50) {
    // if get all tweet likes
    handlerData.checkedTweets.push(checkingTweetData.tweetId);

    const uncheckedTweets = handlerData.tweetAnalyzerData.analyzingData.filter(
      (data) => !handlerData.checkedTweets.includes(data.tweetId),
    );

    await saveNewUsersAndAddInCheckQueue(type, handlerData.tweetAnalyzerData.investorId, checkingTweetData, newUsers);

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
    handlerData.tweetAnalyzerData.investorId,
    handlerData.onCheckingData,
    newUsers,
  );
};

const getNewUsers = async (type: TweetStatsTypeEnum, investorId: number, checkingTweetData: AnalyzingData) => {
  const tweetStatsUsers = await fetchStatsUsers(
    type,
    investorId,
    checkingTweetData.tweetId,
    checkingTweetData.paginationToken,
  );
  const statsUsersData = await getUsersData(type, checkingTweetData);
  const newUsers = tweetStatsUsers.data.filter((user) => !statsUsersData.includes(user.id));

  log.info(
    `${type} | OLD USERS: ${statsUsersData.length} | progressId: ${checkingTweetData.loyaltyProgressId} | taskId: ${checkingTweetData.loyaltyTaskId}`,
  );
  log.info(
    newUsers,
    `${type} | NEW USERS: ${newUsers.length} | progressId: ${checkingTweetData.loyaltyProgressId} | taskId: ${checkingTweetData.loyaltyTaskId}`,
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
  investorId: number,
  tweetId: string,
  paginationToken?: any,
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
      return await fetchLikesUsers(investorId, tweetId, paginationToken);
    }
    return await fetchReTweetsUsers(investorId, tweetId, paginationToken);
  } catch (error) {
    log.error(error, `getStatsUsers | ${type} | tweetId:${tweetId}`);
    return { data: [], paginationToken: {} };
  }
};

const fetchLikesUsers = async (investorId: number, tweetId: string, paginationToken?: any) => {
  const { data, meta } = await twitterApiService.fetchTweetLikeUsers(investorId, tweetId, paginationToken?.likes);
  return { data: data || [], paginationToken: { likes: meta?.next_token } };
};

const fetchReTweetsUsers = async (investorId: number, tweetId: string, paginationToken?: any) => {
  const reTweetsData = await twitterApiService.fetchTweetReTweetUsers(investorId, tweetId, paginationToken?.reTweet);
  const quoteReTweetsData = await twitterApiService.fetchTweetQuoteReTweetUsers(
    investorId,
    tweetId,
    paginationToken?.quoteReTweet,
  );
  const allReTweetUsers = [...(reTweetsData.data || []), ...(quoteReTweetsData.data || [])];

  return {
    data: [...new Map(allReTweetUsers.map((item) => [item.id, item])).values()],
    paginationToken: { reTweet: reTweetsData.meta?.next_token, quoteReTweet: quoteReTweetsData.meta?.next_token },
  };
};

const saveNewUsersAndAddInCheckQueue = async (
  type: TweetStatsTypeEnum,
  investorId: number,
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
        investorId,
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
