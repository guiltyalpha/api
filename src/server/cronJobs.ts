import { schedule } from 'node-cron';

import { logger } from '../shared/logger';
import {
  endAdditionalProgramHandler,
  updateAdditionalProgramProgress,
} from '../shared/services/additionalProgram/updateProgress';
import { removeOldBotometerRecords } from '../shared/twitterAnalyzer/botometerRequestCounter';
import { tweetCheckUserWorker } from '../shared/twitterAnalyzer/tweetCheckUserQueue';
import { tweetStatsWorker } from '../shared/twitterAnalyzer/tweetStatsQueues';
import { getConfig } from './config';

const log = logger(__filename);
const EVERY_MINUTE = '* * * * *';
const ON_MIDNIGHT = '0 0 * * *';

const EVERY_12_SECONDS = '*/12 * * * * *';
const EVERY_5_SECONDS = '*/5 * * * * *';

const { UPDATE_LOYALTY_PROGRESS_PERIOD, REMOVE_BOTOMETER_REQUEST_PERIOD } = getConfig();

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
};
