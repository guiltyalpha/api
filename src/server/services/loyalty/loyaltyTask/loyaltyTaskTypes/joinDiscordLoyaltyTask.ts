import { QuestTask } from '../../../../../db/entity';
import { JoinDiscordLoyaltyTaskBody } from '../../../../types/interfaces/loyalty/tasks';
import { discordApiService } from '../../../apis/discordApiService';

export const isJoinDiscordLoyaltyTask = async (investorId: number, loyaltyTask: QuestTask) => {
  const loyaltyTaskBody = loyaltyTask.body as unknown as JoinDiscordLoyaltyTaskBody;

  const usersGuilds = await discordApiService.fetchGuilds(investorId);

  const isUserJoined = !!usersGuilds.find((aGuild) => aGuild.id === loyaltyTaskBody.serverId);

  return isUserJoined;
};
