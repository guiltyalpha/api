import { ProjectType } from '../../types/interfaces/loyalty';
import { loyaltyProjectModel, questProgressModel, tokensStorageHistoryModel } from '../../../db/models';
import { luckyDrawProgressModel } from '../../../db/models/luckyDrawProgress.model';
import { updateReferralProfile } from '../referral/referralProfile';
import { updateTokensStorage } from '../tokenStorage';
import { TokensStorageHistoryTypes } from '../../types/interfaces';
import { logger } from '../logger';

const log = logger(__filename);

export const addRewardsToLuckyDrawUsers = async () => {
  const projects = await loyaltyProjectModel.getProjectsByType(ProjectType.LuckyDraw);
  projects.map(async (project) => {
    const { minTokenAmount, eligibleUsersCount } = project.body.luckyDrawRewards;
    const questProgresses = await questProgressModel.getFilteredQuestProgressByInvestorId(project.id, minTokenAmount);
    const filteredQuestProgresses = questProgresses.slice(0, eligibleUsersCount);
    filteredQuestProgresses.map(async (questProgress) => {
      await luckyDrawProgressModel.add(questProgress.loyaltyProjectId, questProgress.investorId);
    });
  });
};

export const claimLuckyDrawRewards = async (investorId: number, loyaltyProjectId: number) => {
  const luckyDrawProgress = await luckyDrawProgressModel.getByInvestorIdAndLoyaltyProjectId(
    investorId,
    loyaltyProjectId,
  );
  if (!luckyDrawProgress) {
    return false;
  }

  const project = await loyaltyProjectModel.getById(loyaltyProjectId);
  project?.body.luckyDrawRewards.rewards.map(async (reward) => {
    reward.tokens.map(async (token) => {
      await updateReferralProfile(investorId, token.amount).catch(
        logError('Error in LuckyDraw Claim => updateReferralProfile => '),
      );

      const tokenStorage = await updateTokensStorage(investorId, token.amount);

      await tokensStorageHistoryModel.updateTokensHistory(
        token.amount,
        tokenStorage.id,
        TokensStorageHistoryTypes.loyaltyProject,
        project.id,
      );
    });
  });
  return true;
};

const logError = (desc: string) => (e) => {
  log.error(desc, e);
};
