import { questCompletedTwitterUnlimitedTasksModel } from '../../../../db/models/questCompletedTwitterUnlimitedTasksModel';
import { tweetAnalyzerService } from '../../twitterAnalyzer';
import { isTimeForPurge, purgeAdditionalProgramStatsUsers } from './purge';
import { groupProgressByInvestor } from './questUnlimitedProgress';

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
  if (endingCompletedTwitterUnlimitedTasks.length === 0) return;

  await purgeAdditionalProgramStatsUsers(endingCompletedTwitterUnlimitedTasks);
  const progressesGropedByInvestor = groupProgressByInvestor(endingCompletedTwitterUnlimitedTasks);
  tweetAnalyzerService(progressesGropedByInvestor);
};
