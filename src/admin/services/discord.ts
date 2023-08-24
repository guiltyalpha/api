import { In, Raw } from 'typeorm';
import { discordTokenModel, taskProgressModel } from '../../db/models';
import { LoyaltyTaskType } from '../../db/types/interfaces/loyalty';
import { discordApiService } from './apis/discordApiService';

export const clearDiscordProgresses = async (investorId: number) => {
  const discordCompletedTasks = await taskProgressModel.getByConditionsWithRelations(
    {
      investorId: investorId,
      loyaltyTask: {
        type: In([LoyaltyTaskType.JoinDiscord, LoyaltyTaskType.RoleDiscord]),
        endAt: Raw((alias) => `(${alias} > NOW() OR ${alias} IS NULL)`),
      },
    },
    ['loyaltyTask'],
  );

  await taskProgressModel.removeTaskProgresses(discordCompletedTasks);
};

export const discordDisconnectUserService = async (investorId: number) => {
  const discordTokens = await discordTokenModel.getByInvestorId(investorId);
  if (!discordTokens) throw new Error('User does not have discord data');

  await clearDiscordProgresses(investorId);

  await discordTokenModel.delete(discordTokens);
};

export const refreshDiscordTokens = async () => {
  const discordTokens = await discordTokenModel.getAllToRefresh();

  for (const token of discordTokens) {
    if (token.investorId) {
      const data = await discordApiService.refreshAccessTokenAndUser(token.refreshToken, token.investorId);
      await discordTokenModel.update({ ...token, ...data });
    }
  }
};

export const refreshDiscordAccessToken = async (investorId: number) => {
  const existedDiscordToken = await discordTokenModel.getByInvestorId(investorId);

  if (!existedDiscordToken) throw new Error('Token does not exist');

  const discordOauthData = await discordApiService.refreshAccessTokenAndUser(
    existedDiscordToken.refreshToken,
    investorId,
  );

  const updatedDiscordToken = await discordTokenModel.update({
    ...existedDiscordToken,
    discordId: discordOauthData.discordId,
    discordUsername: discordOauthData.discordUsername,
    accessToken: discordOauthData.accessToken,
    refreshToken: discordOauthData.refreshToken,
    expiredIn: discordOauthData.expiredIn,
  });

  return { accessToken: updatedDiscordToken.accessToken };
};
