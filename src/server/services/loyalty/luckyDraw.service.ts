import { loyaltyProjectModel, tokensStorageHistoryModel } from '../../../db/models';
import { luckyDrawProgressModel } from '../../../db/models/luckyDrawProgress.model';
import { updateReferralProfile } from '../referral/referralProfile';
import { updateTokensStorage } from '../tokenStorage';
import { TokensStorageHistoryTypes } from '../../types/interfaces';
import { logger } from '../logger';
import { constants } from '../../config/constants';

const log = logger(__filename);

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
      if (token.token.symbol === constants.defaultAQtoken.symbol) {
        await updateReferralProfile(investorId, token.amount).catch(
          logError('Error in LuckyDraw Claim => updateReferralProfile => '),
        );

        const tokenStorage = await updateTokensStorage(investorId, token.amount).catch(
          logError('Error in LuckyDraw Claim => updateTokensStorage => '),
        );

        if (tokenStorage) {
          await tokensStorageHistoryModel
            .updateTokensHistory(token.amount, tokenStorage.id, TokensStorageHistoryTypes.loyaltyProject, project.id)
            .catch(logError('Error in LuckyDraw Claim => updateTokensHistory => '));
        }
      }
    });
    await luckyDrawProgressModel
      .setIsClaimed(luckyDrawProgress.id, investorId)
      .catch(logError('Error in LuckyDraw Claim => setIsClaimed'));
  });
  return true;
};

const logError = (desc: string) => (e) => log.error(desc, e);
