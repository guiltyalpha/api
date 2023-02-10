import { checkedTwitterUsersModel } from '../../../db/models/checkedTwitterUsersModel';
import { checkedTwitterUsersStatsHistoryModel } from '../../../db/models/checkedTwitterUsersStatsHistoryModel';
import { questCompletedTwitterUnlimitedTasksModel } from '../../../db/models/questCompletedTwitterUnlimitedTasksModel';
import { logger } from '../../../shared/logger';
import { twitterApiService } from '../../../shared/services/apis/twitter/twitterApiService';
import { addTaskInQueue, getAllTasksFromQueue, Queues, removeTaskFromQueue } from '../../../shared/services/aws/sqs';
import {
  AnalyzingData,
  TweetAnalyzingProgress,
  TweetStatsTypeEnum,
  UserStatsObject,
} from '../../../shared/types/interfaces';

import {
  storeInProgressQuestUnlimitedStats,
  storeInProgressUsersCountQuestUnlimitedStats,
} from '../loyalty/updateProgress/questUnlimitedProgress';

const log = logger(__filename);

export const tweetStatsWorker = async () => {
  try {
    const [likesMessages, reTweetsMessages] = await Promise.all([
      getAllTasksFromQueue(Queues.likes),
      getAllTasksFromQueue(Queues.reTweets),
    ]);
    await Promise.allSettled(
      likesMessages.map((message) => tweetStatsHandler(TweetStatsTypeEnum.Likes, message.ReceiptHandle, message.Body)),
    );
    await Promise.allSettled(
      reTweetsMessages.map((message) =>
        tweetStatsHandler(TweetStatsTypeEnum.ReTweets, message.ReceiptHandle, message.Body),
      ),
    );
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
    `${type}| found new ${newUsers.length} users | tweetId:${checkingTweetData.tweetId} | questCompletedUnlimitedTaskId: ${checkingTweetData.questCompletedUnlimitedTaskId}`,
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

  return {
    newUsers,
    paginationToken: tweetStatsUsers.paginationToken,
  };
};

const getUsersData = async (type: TweetStatsTypeEnum, checkingTweetData: AnalyzingData) => {
  const completedQuestTask = await questCompletedTwitterUnlimitedTasksModel.getByQuestProgressIdAndLoyaltyTaskIdAndType(
    checkingTweetData.questCompletedUnlimitedTaskId,
    checkingTweetData.loyaltyTaskId,
    type,
  );

  if (!completedQuestTask)
    throw new Error(
      `when getting completedQuestTwitterUnlimitedTask: questCompletedUnlimitedTaskId ${checkingTweetData.questCompletedUnlimitedTaskId} | loyaltyTaskId: ${checkingTweetData.loyaltyTaskId}`,
    );
  return (
    completedQuestTask.checkedTwitterUsersStatsHistory?.map((record) => record.checkedTwitterUsers.twitterId) || []
  );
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
  if (!newUsers || newUsers.length === 0) return;

  await storeInProgressUsersCountQuestUnlimitedStats(
    onCheckingData.questCompletedUnlimitedTaskId,
    onCheckingData.loyaltyTaskId,
    type,
    newUsers.length,
  );

  const newTwitterUsersList = newUsers.map((user) => user.id);
  const checkedTwitterUsers = await checkedTwitterUsersModel.getCheckedUsers(newTwitterUsersList);
  const checkedUsersList = checkedTwitterUsers.map((aTwitterUser) => aTwitterUser.twitterId);

  const checkedUsersWithScore = checkedTwitterUsers.filter((aTwitterUser) => aTwitterUser.score !== null);
  if (checkedUsersWithScore.length > 0) {
    await storeInProgressQuestUnlimitedStats(
      onCheckingData.questCompletedUnlimitedTaskId,
      onCheckingData.loyaltyTaskId,
      type,
      checkedUsersWithScore,
    );
  }

  const usersForSaveAndAnalyze = newTwitterUsersList.filter((aTwitterUser) => !checkedUsersList.includes(aTwitterUser));

  if (usersForSaveAndAnalyze.length > 0) {
    try {
      const creatingNewCheckedTwitterUsers = await checkedTwitterUsersModel.create(usersForSaveAndAnalyze);

      await checkedTwitterUsersStatsHistoryModel.create(
        creatingNewCheckedTwitterUsers.map((checkedTwitterUsers) => {
          return {
            type,
            points: 0,
            checkedTwitterUsers,
            questCompletedTwitterUnlimitedTasksId: onCheckingData.questCompletedUnlimitedTaskId,
          };
        }),
      );

      await addTaskInQueue(Queues.checkUser, {
        investorId,
        type,
        questCompletedUnlimitedTaskId: onCheckingData.questCompletedUnlimitedTaskId,
        loyaltyTaskId: onCheckingData.loyaltyTaskId,
        uncheckedUsers: newUsers.filter((anUser) => usersForSaveAndAnalyze.includes(anUser.id)),
      });
    } catch (error) {
      console.log(error);
    }
  }
};
