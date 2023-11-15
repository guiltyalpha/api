import { schedule } from 'node-cron';

import { logger } from './services/logger';
import { getConfig } from './config';
import { handleCompletedLoyaltyProjects } from './services/loyalty/loyaltyProjectCompliteHandler';
import { updateTrendingLoyaltyProjects } from './services/loyalty/loyaltyProjectTrending';
import { addWinnersToLuckyDraw } from './services/loyalty/luckyDraw.service';
import { cleanInvestorsGamesSessions } from './services/investor';
import { refreshDiscordTokens } from './services/discord';
import { Logger } from './helpers/dataDogLogger';
import { decrementInviteTaskPoints } from './services/inviteTask';
const dataDogLogger = new Logger();

const log = logger(__filename);

const EVERY_5_MINUTE = '*/5 * * * *';
const EVERY_DAY = '0 0 * * *';

const {
  LOYALTY_HANDLER_PERIOD,
  UPDATE_LOYALTY_PROJECTS_TRENDING_PERIOD,
  LUCKY_DRAW_WINNERS_PERIOD,
  TWITTER_MESSAGE_CONSUMPTION_RATE,
  UPDATE_TWEET_IDS_PERIOD,
  CHECK_TG_DS_TASKS_PERIOD,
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

  // schedule(TWITTER_MESSAGE_CONSUMPTION_RATE, async () => {
  //   try {
  //     await handleMessageFromTwitterService();
  //   } catch (error) {
  //     log.error(error, 'happen error: pullMessageFromTwitterServiceAndupdateTable');
  //   }
  // });
  //
  // schedule(UPDATE_TWEET_IDS_PERIOD, async () => {
  //   try {
  //     await getTweetIdsAndEnqueue();
  //   } catch (error) {
  //     log.error(error, 'happen error: getTweetIdsAndEnqueue');
  //   }
  // });

  schedule(LUCKY_DRAW_WINNERS_PERIOD || EVERY_5_MINUTE, async () => {
    try {
      await addWinnersToLuckyDraw();
    } catch (e) {
      log.error(e, 'happen error: addRewardsToLuckyDrawUsers');
    }
  });

  schedule(EVERY_DAY, async () => {
    try {
      await cleanInvestorsGamesSessions();
    } catch (error) {
      log.error(error, 'happen error: cleanInvestorsGamesSessions');
    }
  });

  schedule(EVERY_DAY, async () => {
    try {
      await refreshDiscordTokens();
    } catch (error) {
      log.error(error, 'happen error: refreshDiscordTokens');
    }
  });

  schedule(EVERY_5_MINUTE, async () => {
    try {
      await decrementInviteTaskPoints();
    } catch (e) {
      log.error(e, 'happen error: decrementInviteTaskPoints');
    }
  });

  // schedule(CHECK_TG_DS_TASKS_PERIOD, async () => {
  //   try {
  //     dataDogLogger.info({ originalUrl: 'start checkIsCompletedOrResetTelegramAndDiscordTasks' });
  //     await checkIsCompletedOrResetTelegramAndDiscordTasks();
  //   } catch (e) {
  //     dataDogLogger.info({ originalUrl: 'eror checkIsCompletedOrResetTelegramAndDiscordTasks' }, { e });
  //     throw Error('Error while running cron');
  //   }
  // });
};
