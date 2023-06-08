import { schedule } from 'node-cron';

import { logger } from './services/logger';
import { getConfig } from './config';
import { handleCompletedLoyaltyProjects } from './services/loyalty/loyaltyProjectCompliteHandler';
import { updateTrendingLoyaltyProjects } from './services/loyalty/loyaltyProjectTrending';
import { getTweetIdsAndEnqueue, handleMessageFromTwitterService } from './services/twitterAnalyzer/twitterService';
import { addRewardsToLuckyDrawUsers } from './services/loyalty/luckyDraw.service';

const log = logger(__filename);

const EVERY_5_MINUTE = '*/5 * * * *';

const {
  LOYALTY_HANDLER_PERIOD,
  UPDATE_LOYALTY_PROJECTS_TRENDING_PERIOD,
  TWITTER_MESSAGE_CONSUMPTION_RATE,
  UPDATE_TWEET_IDS_PERIOD,
} = getConfig();

export const runCronJobs = () => {
  schedule(UPDATE_LOYALTY_PROJECTS_TRENDING_PERIOD, async () => {
    try {
      await updateTrendingLoyaltyProjects();
    } catch (error) {
      log.error(error, 'happen error: updateTrendingLoyaltyProjects');
    }
  });

  schedule(LOYALTY_HANDLER_PERIOD || EVERY_5_MINUTE, async () => {
    log.info('start handleCompletedLoyaltyProjects');
    handleCompletedLoyaltyProjects().catch((error) => log.error(error, 'happen error: handleCompletedLoyaltyProjects'));
  });

  schedule(TWITTER_MESSAGE_CONSUMPTION_RATE, async () => {
    try {
      await handleMessageFromTwitterService();
    } catch (error) {
      log.error(error, 'happen error: pullMessageFromTwitterServiceAndupdateTable');
    }
  });

  schedule(UPDATE_TWEET_IDS_PERIOD, async () => {
    try {
      await getTweetIdsAndEnqueue();
    } catch (error) {
      log.error(error, 'happen error: getTweetIdsAndEnqueue');
    }
  });

  schedule(EVERY_5_MINUTE, async () => {
    try {
      await addRewardsToLuckyDrawUsers();
    } catch (e) {
      log.error(e, 'happen error: addRewardsToLuckyDrawUsers');
    }
  });
};
