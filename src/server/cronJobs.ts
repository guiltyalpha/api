import { schedule } from 'node-cron';

import { logger } from '../shared/logger';
import { getConfig } from './config';
import { updateAdditionalProgramProgress } from './services/loyalty/additionalProgram';
import { endAdditionalProgramHandler } from './services/loyalty/additionalProgram/updateProgress';

const log = logger(__filename);
const EVERY_MINUTE = '* * * * *';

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
};
