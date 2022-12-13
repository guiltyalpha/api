import { LoyaltyTask } from '../../../../../db/entity';
import { JoinDiscordLoyaltyTaskBody } from '../../../../../shared/interfaces/loyalty/tasks';
import { discordGetGuildsService } from '../../../../../shared/services/socials/discord';

export const isJoinDiscordLoyaltyTask = async (investorId: number, loyaltyTask: LoyaltyTask) => {
  const loyaltyTaskBody = loyaltyTask.body as JoinDiscordLoyaltyTaskBody;

  const usersGuilds = await discordGetGuildsService(investorId);

  const isUserJoined = !!usersGuilds.find((aGuild) => aGuild.id === loyaltyTaskBody.serverId);

  return isUserJoined;
};
