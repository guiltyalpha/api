import { getRepository } from 'typeorm';
import { LoyaltyProjectProgress } from '../../../../db/entity';
import { AnalyzingData } from '../../../interfaces';
import { tweetAnalyzerService } from '../../../twitterAnalyzer';
import {
  groupProgressByWallet,
  isActiveAdditionalProgram,
  isNewAdditionalProgramLogic,
  isOldAdditionalProgramLogic,
  taskMapperForChecking,
} from './helpers';
import {
  getEndedAdditionalProgramLoyaltyProgress,
  getLoyaltyProjectProgressWithAdditionalProgram,
} from './loyaltyProjectProgress';
import { updateOldLoyaltyProgress } from './oldProgressLogic';
import { isTimeForPurge, purgeAdditionalProgramStatsUsers } from './purge';

export const updateAdditionalProgramProgress = async () => {
  if (isTimeForPurge()) {
    await purgeAdditionalProgramStatsUsers();
  }

  const loyaltyProjectProgress = await getLoyaltyProjectProgressWithAdditionalProgram();
  handleProgresses(loyaltyProjectProgress);

  // handle tasks without analyze
  oldHandlerProgress(loyaltyProjectProgress);
};

export const endAdditionalProgramHandler = async () => {
  const loyaltyProjectProgress = await getEndedAdditionalProgramLoyaltyProgress();

  if (loyaltyProjectProgress.length === 0) return;

  await purgeAdditionalProgramStatsUsers(loyaltyProjectProgress);
  handleProgresses(loyaltyProjectProgress);

  // handle tasks without analyze
  oldHandlerProgress(loyaltyProjectProgress);
};

const handleProgresses = (loyaltyProjectProgress: LoyaltyProjectProgress[]) => {
  const progressGropedByWallet = groupProgressByWallet(loyaltyProjectProgress);

  progressGropedByWallet.forEach((progressByWallet) => {
    const analyzingData: AnalyzingData[] = [];
    progressByWallet.loyaltyProjectProgress.forEach((lpp) => {
      analyzingData.push(
        ...lpp.completedLoyaltyTasks
          .filter((aTask) => isActiveAdditionalProgram(aTask) && isNewAdditionalProgramLogic(aTask))
          .map((aTask) => taskMapperForChecking(lpp.id, aTask.loyaltyTaskId, aTask.body.additionalProgram)),
      );
    });

    if (analyzingData.length > 0) {
      tweetAnalyzerService({
        wallet: progressByWallet.wallet,
        analyzingData,
      });
    }
  });
};

const oldHandlerProgress = (loyaltyProjectProgress: LoyaltyProjectProgress[]) => {
  // handle tasks without analyze
  loyaltyProjectProgress.forEach(async (loyaltyProgress) => {
    const tasksWithAdditionalProgram = loyaltyProgress.completedLoyaltyTasks.filter(
      (aTask) => isActiveAdditionalProgram(aTask) && isOldAdditionalProgramLogic(aTask),
    );
    if (tasksWithAdditionalProgram.length > 0) {
      const { updatedLoyaltyProgress, isChangedValues } = await updateOldLoyaltyProgress(
        loyaltyProgress,
        tasksWithAdditionalProgram,
      );
      if (isChangedValues) {
        await getRepository(LoyaltyProjectProgress).save(updatedLoyaltyProgress);
      }
    }
  });
};
