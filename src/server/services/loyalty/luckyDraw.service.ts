import { updateReferralProfile } from '../referral/referralProfile';
import { updateTokensStorage } from '../tokenStorage';
import { ProjectType } from '../../types/interfaces/loyalty';
import { TokensStorageHistoryTypes } from '../../types/interfaces';
import { loyaltyProjectModel, questProgressModel, tokensStorageHistoryModel } from '../../../db/models';

export const addRewardsToLuckyDrawUsers = async () => {
  const projects = await loyaltyProjectModel.getProjectsByType(ProjectType.LuckyDraw);
  projects.map(async (project) => {
    const { minTokenAmount, eligibleUsersCount, rewards } = project.body.luckyDrawRewards;
    const questProgresses = await questProgressModel.getFilteredQuestProgressByInvestorId(project.id, minTokenAmount);
    const filteredQuestProgresses = questProgresses.slice(0, eligibleUsersCount);
    filteredQuestProgresses.map(async (questProgress) => {
      rewards.map((reward) => {
        reward.tokens.map(async (token) => {
          await updateReferralProfile(questProgress.investorId, token.amount);

          const tokenStorage = await updateTokensStorage(questProgress.investorId, token.amount);

          await tokensStorageHistoryModel.updateTokensHistory(
            token.amount,
            tokenStorage.id,
            TokensStorageHistoryTypes.loyaltyProject,
            project.id,
          );
        });
      });
    });
  });
};
