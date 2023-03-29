import { questCompletedTwitterUnlimitedTasksModel } from '../../../../db/models/questCompletedTwitterUnlimitedTasksModel';
import { logger } from '../../../../shared/logger';
import { tweetAnalyzerService } from '../../twitterAnalyzer';
import { isTimeForPurge, purgeAdditionalProgramStatsUsers, purgeChangeProgramStatsUsers } from './purge';
import { groupProgressByInvestor } from './questUnlimitedProgress';
import { questProgressModel } from '../../../../db/models';

const log = logger(__filename);

export const updateAdditionalProgramProgress = async () => {
  const activeCompletedTwitterQuests = await questProgressModel.getQuestProgressWithCheckinTwitterTasks();
  const activeCompletedTwitterQuestsTasks = await questCompletedTwitterUnlimitedTasksModel.getForChecking();
  if (isTimeForPurge()) {
    await purgeChangeProgramStatsUsers(activeCompletedTwitterQuests);
  }

  const progressesGropedByInvestor = groupProgressByInvestor(activeCompletedTwitterQuestsTasks);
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
