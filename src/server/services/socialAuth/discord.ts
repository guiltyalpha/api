import { SocialConnectionError } from '../../errors';
import { discordTokenModel } from '../../../db/models/discordTokenModel';
import { DiscordEntryDto } from '../../types/dto/entry/discordDto';
import { discordApiService } from '../apis/discordApiService';
import { questProgressModel, taskProgressModel } from '../../../db/models';
import { LoyaltyTaskType } from '../../types/interfaces/loyalty';
import { In } from 'typeorm';

export const discordLoginService = () => {
  return discordApiService.getAuthUrl();
};

export const discordAccessTokenService = async (discordOauthDto: DiscordEntryDto, investorId: number) => {
  const discordOathData = await discordApiService.fetchAccessTokenAndUser(discordOauthDto.code);

  const existedDiscordToken = await discordTokenModel.getByInvestorId(investorId);

  if (!existedDiscordToken) {
    const isDiscordAccountUsed = await discordTokenModel.getAllByDiscordId(discordOathData.discordId);

    const newAccount = isDiscordAccountUsed.find((acc) => acc.investor?.username); // old users don't have a username
    if (newAccount) throw new SocialConnectionError('Account already in use', discordOathData.discordUsername);

    await discordTokenModel.create({
      investorId,
      discordId: discordOathData.discordId,
      discordUsername: discordOathData.discordUsername,
      accessToken: discordOathData.accessToken,
      refreshToken: discordOathData.refreshToken,
      expiredIn: discordOathData.expiredIn,
    });
  }

  return {
    id: discordOathData.discordId,
    username: discordOathData.discordUsername,
  };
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

export const clearDiscordProgresses = async (investorId: number) => {
  const questProgresses = await questProgressModel.getByInvestorIdWithRelations(investorId, []);

  for (const questProgress of questProgresses) {
    const discordCompletedTasks = await taskProgressModel.getByConditionsWithRelations(
      {
        investorId: questProgress.investorId,
        loyaltyProjectId: questProgress.loyaltyProjectId,
        loyaltyTask: {
          type: In([LoyaltyTaskType.JoinDiscord, LoyaltyTaskType.RoleDiscord]),
        },
      },
      ['loyaltyTask'],
    );

    if (!discordCompletedTasks) return;

    let removePoints = 0;
    for (const discordCompletedTask of discordCompletedTasks) {
      await taskProgressModel.deleteById(discordCompletedTask.id);
      removePoints += discordCompletedTask.loyaltyTask.points;
    }

    await questProgressModel.update({ ...questProgress, earnedPoints: questProgress.earnedPoints - removePoints });
  }
};

export const discordDisconnectUserService = async (investorId: number) => {
  const discordTokens = await discordTokenModel.getByInvestorId(investorId);
  if (!discordTokens) throw new Error('User does not have discord data');

  await clearDiscordProgresses(investorId);

  await discordTokenModel.delete(discordTokens);
};
