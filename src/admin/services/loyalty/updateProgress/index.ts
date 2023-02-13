import { questCompletedTwitterUnlimitedTasksModel } from '../../../../db/models/questCompletedTwitterUnlimitedTasksModel';
import { logger } from '../../../../shared/logger';
import { tweetAnalyzerService } from '../../twitterAnalyzer';
import { isTimeForPurge, purgeAdditionalProgramStatsUsers } from './purge';
import { groupProgressByInvestor } from './questUnlimitedProgress';

const log = logger(__filename);

export const updateAdditionalProgramProgress = async () => {
  const activeCompletedTwitterQuests = await questCompletedTwitterUnlimitedTasksModel.getForChecking();
  if (isTimeForPurge()) {
    await purgeAdditionalProgramStatsUsers(activeCompletedTwitterQuests);
  }

  const progressesGropedByInvestor = groupProgressByInvestor(activeCompletedTwitterQuests);
  tweetAnalyzerService(progressesGropedByInvestor);
};

export const endAdditionalProgramHandler = async () => {
  const endingCompletedTwitterUnlimitedTasks = await questCompletedTwitterUnlimitedTasksModel.getEnded();
  log.info(`endingCompletedTwitterUnlimitedTasks count: ${endingCompletedTwitterUnlimitedTasks.length}`);
  if (endingCompletedTwitterUnlimitedTasks.length === 0) return;

  await purgeAdditionalProgramStatsUsers(endingCompletedTwitterUnlimitedTasks);
  const progressesGropedByInvestor = groupProgressByInvestor(endingCompletedTwitterUnlimitedTasks);
  tweetAnalyzerService(progressesGropedByInvestor);
};
