import { schedule } from 'node-cron';
import { logger } from '../services/logger';
import { addRewardsToLuckyDrawUsers } from '../services/loyalty/luckyDraw.service';

const log = logger(__filename);

const EVERY_5_MINUTE = '*/10 * * * * *';

export const runLuckDrawCronJobs = () => {
  schedule(EVERY_5_MINUTE, async () => {
    try {
      // await addRewardsToLuckyDrawUsers();
    } catch (error) {
      log.error('Error in LuckyDrawScheduler => ', error);
    }
  });
};
