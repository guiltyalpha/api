import { schedule } from 'node-cron';

import { logger } from '../shared/logger';
import {
  endAdditionalProgramHandler,
  updateAdditionalProgramProgress,
} from '../shared/services/additionalProgram/updateProgress';
import { tweetCheckUserWorker } from '../shared/twitterAnalyzer/tweetCheckUserQueue';
import { tweetStatsWorker } from '../shared/twitterAnalyzer/tweetStatsQueues';
import { getConfig } from './config';

const log = logger(__filename);
const EVERY_MINUTE = '* * * * *';
const EVERY_12_SECONDS = '*/12 * * * * *';
const EVERY_5_SECONDS = '*/5 * * * * *';

const { UPDATE_LOYALTY_PROGRESS_PERIOD } = getConfig();

export const runCronJobs = () => {
  // schedule(UPDATE_LOYALTY_PROGRESS_PERIOD, async () => {
  //   await updateAdditionalProgramProgress().catch((error) =>
  //     log.error(error, 'happen error: updateAdditionalProgramProgress'),
  //   );
  // });
  // if (UPDATE_LOYALTY_PROGRESS_PERIOD !== EVERY_MINUTE) {
  //   schedule(EVERY_MINUTE, async () => {
  //     await endAdditionalProgramHandler().catch((error) =>
  //       log.error(error, 'happen error: endAdditionalProgramHandler'),
  //     );
  //   });
  // }
  // schedule(EVERY_12_SECONDS, async () => {
  //   tweetStatsWorker();
  // });
  // schedule(EVERY_5_SECONDS, async () => {
  //   tweetCheckUserWorker();
  // });
};
