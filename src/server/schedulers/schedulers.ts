import { runLuckDrawCronJobs } from './luckyDraw.scheduler';

export const runSchedulers = () => {
  runLuckDrawCronJobs();
};
