import { schedule } from 'node-cron';

import { logger } from '../shared/logger';
import { getConfig } from './config';
import { updateAdditionalProgramProgress } from './services/loyalty/additionalProgram';

const log = logger(__filename);

const { UPDATE_LOYALTY_PROGRESS_PERIOD } = getConfig();

export const runCronJobs = () => {
  // every minutes
  schedule(
    UPDATE_LOYALTY_PROGRESS_PERIOD,
    async () =>
      await updateAdditionalProgramProgress().catch((error) =>
        log.error(error, 'happen error: updateAdditionalProgramProgress'),
      ),
  );
};
