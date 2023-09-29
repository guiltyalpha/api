import { getRepository, In, Raw } from 'typeorm';
import { discordTokenModel, taskProgressModel } from '../../db/models';
import { LoyaltyTaskType } from '../../db/types/interfaces/loyalty';
import { discordApiService } from './apis/discordApiService';
import { LoyaltyTask } from '../../db/entity';
import { loyaltyTaskModel } from '../../db/models/loyaltyTaskModel';
import { NotFoundError, NotFoundErrorKeys } from '../../server/errors/NotFoundError';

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

export const setAllDiscordServerIDs = async (): Promise<LoyaltyTask[]> => {
  const tasksWithoutServerID = await getRepository(LoyaltyTask)
    .find({
      where: [
        {
          type: LoyaltyTaskType.JoinDiscord,
        },
        {
          type: LoyaltyTaskType.RoleDiscord,
        },
      ],
    })
    .then((res) => res.filter((item) => item.body && (item.body as any).inviteLink && !(item.body as any).serverId));

  const updatedTasks = await Promise.all(
    tasksWithoutServerID.map(async (task) => {
      const metaInfo = await discordApiService._getMetaInfoByInviteLink(
        extractInviteIdFromLink((task.body as any).inviteLink as string),
      );
      if (metaInfo && metaInfo.guild_id) {
        const _task = (await loyaltyTaskModel.getByLoyaltyTaskId(task.id)) as LoyaltyTask;
        _task.body = {
          ..._task.body,
          serverId: metaInfo.guild_id,
        } as any;
        await loyaltyTaskModel.update(_task);
      }
      return task;
    }),
  );

  const delayedPromises = updatedTasks.map((task, index) => {
    return new Promise<LoyaltyTask>((resolve) => {
      setTimeout(() => {
        resolve(task);
      }, 5000 * index);
    });
  });

  return Promise.all(delayedPromises);
};

export const setDiscordServerIDByTaskId = async (id: number): Promise<LoyaltyTask> => {
  const task = (await loyaltyTaskModel.getByLoyaltyTaskId(id)) as LoyaltyTask;

  if (!task) throw new NotFoundError(NotFoundErrorKeys.NotFound);

  const metaInfo = await discordApiService._getMetaInfoByInviteLink(
    extractInviteIdFromLink((task.body as any).inviteLink as string),
  );
  if (metaInfo && metaInfo.guild_id) {
    const _task = (await loyaltyTaskModel.getByLoyaltyTaskId(task.id)) as LoyaltyTask;
    _task.body = {
      ..._task.body,
      serverId: metaInfo.guild_id,
    } as any;
    await loyaltyTaskModel.update(_task);
  }
  return task;
};

const extractInviteIdFromLink = (inviteLink: string) => {
  const splinted = inviteLink.split('/');
  return splinted[splinted.length - 1];
};
