import { schedule } from 'node-cron';

import { logger } from '../shared/logger';
import {
  endAdditionalProgramHandler,
  updateAdditionalProgramProgress,
} from './services/loyalty/additionalProgram/updateProgress';
import { removeOldBotometerRecords } from './services/twitterAnalyzer/botometerRequestCounter';
import { tweetCheckUserWorker } from './services/twitterAnalyzer/tweetCheckUserQueue';
import { tweetStatsWorker } from './services/twitterAnalyzer/tweetStatsQueues';
import { handleCompletedLoyaltyProjects } from './services/loyalty/loyaltyProjectCompliteHandler';
import { setTokensAvailableToClaim } from './services/loyalty/setTokensAvailableToClaim';
import { getConfig } from './config';

const log = logger(__filename);
const EVERY_MINUTE = '* * * * *';
const ON_MIDNIGHT = '0 0 * * *';
const START_OF_THE_MOUNTH = '0 0 1 * *';

const EVERY_12_SECONDS = '*/12 * * * * *';
const EVERY_5_SECONDS = '*/5 * * * * *';

const EVERY_5_MINUTE = '*/5 * * * *';

const { UPDATE_LOYALTY_PROGRESS_PERIOD, REMOVE_BOTOMETER_REQUEST_PERIOD, LOYALTY_HANDLER_PERIOD } = getConfig();

export const runCronJobs = () => {
  schedule(UPDATE_LOYALTY_PROGRESS_PERIOD, async () => {
    try {
      await updateAdditionalProgramProgress();
    } catch (error) {
      log.error(error, 'happen error: updateAdditionalProgramProgress');
    }
  });

  if (UPDATE_LOYALTY_PROGRESS_PERIOD !== EVERY_MINUTE) {
    schedule(EVERY_MINUTE, async () => {
      try {
        await endAdditionalProgramHandler();
      } catch (error) {
        log.error(error, 'happen error: endAdditionalProgramHandler');
      }
    });
  }
  schedule(REMOVE_BOTOMETER_REQUEST_PERIOD || ON_MIDNIGHT, async () => {
    try {
      await removeOldBotometerRecords();
    } catch (error) {
      log.error(error, 'happen error: removeOldBotometerRecords');
    }
  });
  schedule(EVERY_12_SECONDS, async () => {
    try {
      await tweetStatsWorker();
    } catch (error) {
      log.error(error, 'happen error: tweetStatsWorker');
    }
  });
  schedule(EVERY_5_SECONDS, async () => {
    try {
      await tweetCheckUserWorker();
    } catch (error) {
      log.error(error, 'happen error: tweetCheckUserWorker');
    }
  });

  schedule(
    UPDATE_LOYALTY_PROGRESS_PERIOD,
    async () =>
      await updateAdditionalProgramProgress().catch((error) =>
        log.error(error, 'happen error: updateAdditionalProgramProgress'),
      ),
  );

  schedule(LOYALTY_HANDLER_PERIOD || EVERY_5_MINUTE, async () => {
    log.info('start handleCompletedLoyaltyProjects');
    handleCompletedLoyaltyProjects().catch((error) => log.error(error, 'happen error: handleCompletedLoyaltyProjects'));
  });

  schedule(START_OF_THE_MOUNTH, async () => {
    setTokensAvailableToClaim().catch((error) => log.error(error, 'happen error: setTokensAvailableToClaim'));
  });
};
