import { LoyaltyTask } from '../../../../../db/entity';
import { JoinDiscordLoyaltyTaskBody } from '../../../../../shared/interfaces/loyalty/tasks';
import { discordApiService } from '../../../../../shared/services/socials/discord';

export const isJoinDiscordLoyaltyTask = async (investorId: number, loyaltyTask: LoyaltyTask) => {
  const loyaltyTaskBody = loyaltyTask.body as JoinDiscordLoyaltyTaskBody;

  const usersGuilds = await discordApiService.fetchGuilds(investorId);

  const isUserJoined = !!usersGuilds.find((aGuild) => aGuild.id === loyaltyTaskBody.serverId);

  return isUserJoined;
};
