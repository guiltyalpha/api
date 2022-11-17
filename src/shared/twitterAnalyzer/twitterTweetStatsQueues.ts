import { Queue, Worker, Job } from 'bullmq';
import {
  getAdditionalProgramData,
  updateStructureAdditionalProgramData,
  updateTweetStatsAdditionalProgramData,
} from '../../server/services/loyalty/additionalProgram/updateProgress';
import { twitterGetTweetLikesUsersService } from '../services/socials/twitter';
import { AnalyzingData, TweetAnalyzingProgress, TweetStatsReturnValue } from './tweetAnalyzerService';

export const tweetStatsQueue = new Queue('tweetStats', {
  connection: {
    host: 'localhost',
    port: 6379,
  },
});

const tweetLikesWorker = new Worker('tweetStats', async (job: Job) => {
  let result;
  switch (job.name) {
    case 'likes':
      result = await tweetStatsLikesHandler(job);
      break;

    default:
      break;
  }
  return result;
});
tweetLikesWorker.on('completed', async (job: Job, returnvalue: TweetStatsReturnValue) => {
  try {
    if (returnvalue.newUsers.length > 0) {
      await updateTweetStatsAdditionalProgramData(
        returnvalue.loyaltyProgressId,
        returnvalue.loyaltyTaskId,
        'likes',
        returnvalue.newUsers,
      );
    }
  } catch (error) {
    console.error('When try to write new users in progress', error);
  }
});
tweetLikesWorker.on('error', (err) => {
  // log the error
  console.error(err);
});

const tweetStatsLikesHandler = async (job: Job) => {
  const jobData = job.data as TweetAnalyzingProgress;

  const checkingTweetData =
    jobData.onCheckingData ||
    (() => {
      jobData.onCheckingData = jobData.tweetAnalyzerData.analyzingData[0];
      return jobData.onCheckingData;
    })();

  const likesUsersData = await getLikesUsersData(checkingTweetData);

  const tweetLikesUsers = await getLikedUsers(jobData);

  const newUsers = tweetLikesUsers.data
    .filter((user) => !likesUsersData.includes(user.id))
    .map((user) => user.id as string);

  if (newUsers.length <= 70) {
    // if get all tweet likes
    jobData.checkedTweets.push(jobData.onCheckingData.tweetId);

    const uncheckedTweets = jobData.tweetAnalyzerData.analyzingData.filter(
      (data) => !jobData.checkedTweets.includes(data.tweetId),
    );
    if (uncheckedTweets.length !== 0) {
      jobData.onCheckingData = uncheckedTweets[0];
      tweetStatsQueue.add('likes', jobData, { delay: 12000 });
    }
    return returnNewUsers(jobData, newUsers);
  }
  // get next chunk
  jobData.onCheckingData.paginationToken = tweetLikesUsers.meta.next_token;
  tweetStatsQueue.add('likes', jobData, { delay: 12000 });
  return returnNewUsers(jobData, newUsers);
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
      { count: additionalProgramData.likes, users: [], unCheckedUsers: [] },
    );
    return [];
  }

  return additionalProgramData.likes.users;
};

const getLikedUsers = async (jobData) => {
  try {
    const data = await twitterGetTweetLikesUsersService(
      jobData.tweetAnalyzerData.wallet,
      jobData.onCheckingData.tweetId,
      jobData.onCheckingData.paginationToken,
    );
    return data;
  } catch (error) {
    console.log(error);
    return { data: [], meta: {} };
  }
};

const returnNewUsers = (jobData, newUsers) => {
  return {
    loyaltyProgressId: jobData.onCheckingData.loyaltyProgressId,
    loyaltyTaskId: jobData.onCheckingData.loyaltyTaskId,
    newUsers,
  };
};
