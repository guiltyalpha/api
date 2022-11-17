import { Job, Queue, Worker } from 'bullmq';
import { twitterGetUserTimelineService } from '../services/socials/twitter';

export const tweetUserAnalyzerQueue = new Queue('tweetUser', {
  connection: {
    host: 'localhost',
    port: 6379,
  },
});

const tweetLikesWorker = new Worker('tweetUser', async (job: Job) => {});

const getUserHistoryInfo = async (wallet: string, userId: string) => {
  const result = await Promise.all([twitterGetUserTimelineService(wallet, userId)]);
  console.log(result);
};
