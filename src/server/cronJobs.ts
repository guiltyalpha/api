import { schedule } from 'node-cron';

import { logger } from '../shared/logger';
import { getConfig } from './config';
import { updateAdditionalProgramProgress } from './services/loyalty/additionalProgram';
import { endAdditionalProgramHandler } from './services/loyalty/additionalProgram/updateProgress';
import { removeOldBototmeterRecords } from './services/botometerRequestCounter';

const log = logger(__filename);
const EVERY_MINUTE = '* * * * *';
const ON_MIDNIGHTE = '0 0 * * *';

const { UPDATE_LOYALTY_PROGRESS_PERIOD, REMOVE_BOTOMETER_REQUEST_PERIOD } = getConfig();

export const runCronJobs = () => {
  schedule(
    UPDATE_LOYALTY_PROGRESS_PERIOD,
    async () =>
      await updateAdditionalProgramProgress().catch((error) =>
        log.error(error, 'happen error: updateAdditionalProgramProgress'),
      ),
  );

  schedule(
    (REMOVE_BOTOMETER_REQUEST_PERIOD || ON_MIDNIGHTE),
    async () =>
      removeOldBototmeterRecords().catch((error) =>
        log.error(error, 'happen error: removeOldBototmeterRecords'),
      ),
  );

  if (UPDATE_LOYALTY_PROGRESS_PERIOD !== EVERY_MINUTE) {
    schedule(
      EVERY_MINUTE,
      async () =>
        await endAdditionalProgramHandler().catch((error) =>
          log.error(error, 'happen error: endAdditionalProgramHandler'),
        ),
    );
  }
};
