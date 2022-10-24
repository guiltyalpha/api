import { schedule } from 'node-cron';
import { updateAdditionalProgramProgress } from './services/loyalty/additionalProgram';

export const runCronJobs = () => {
  // every minutes
  // schedule('*/15 * * * * *', () => updateAdditionalProgramProgress());
};
