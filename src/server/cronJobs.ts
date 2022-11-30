import { schedule } from 'node-cron';

import { logger } from '../shared/logger';
import {
  endAdditionalProgramHandler,
  updateAdditionalProgramProgress,
} from '../shared/services/additionalProgram/updateProgress';
import { tweetCheckUserWorker } from '../shared/twitterAnalyzer/tweetCheckUserQueue';
import { tweetStatsWorker } from '../shared/twitterAnalyzer/tweetStatsQueues';
import { removeOldBotometerRecords } from '../shared/services/botometerRequestCounter';
import { getConfig } from './config';

const log = logger(__filename);
const EVERY_MINUTE = '* * * * *';
const EVERY_12_SECONDS = '*/12 * * * * *';
const EVERY_5_SECONDS = '*/5 * * * * *';
const ON_MIDNIGHTE = '0 0 * * *';

const { UPDATE_LOYALTY_PROGRESS_PERIOD, REMOVE_BOTOMETER_REQUEST_PERIOD } = getConfig();

export const runCronJobs = () => {
  //schedule(REMOVE_BOTOMETER_REQUEST_PERIOD || ON_MIDNIGHTE, async () =>
  //  removeOldBotometerRecords().catch((error) => log.error(error, 'happen error: removeOldBototmeterRecords')),
  //);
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
