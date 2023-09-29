import { LoyaltyTask } from '../../../../../db/entity';
import { JoinDiscordLoyaltyTaskBody } from '../../../../../db/types/interfaces/loyalty/tasks';
import { discordApiService } from '../../../apis/discordApiService';
import { getDiscordMetaInfoAndUpdateTaskBody } from '../loyaltyTaskBody';

export const isJoinDiscordLoyaltyTask = async (investorId: number, loyaltyTask: LoyaltyTask) => {
  const loyaltyTaskBody = loyaltyTask.body as JoinDiscordLoyaltyTaskBody;

  const usersGuilds = await discordApiService.fetchGuilds(investorId);

  if (loyaltyTaskBody.serverId) {
    return { status: !!usersGuilds.find((aGuild) => aGuild.id === loyaltyTaskBody.serverId) };
  }

  const metaInfo = await getDiscordMetaInfoAndUpdateTaskBody(loyaltyTask);

  const isUserJoined = !!usersGuilds.find((aGuild) => aGuild.id === metaInfo.guild.id);

  return { status: isUserJoined };
};
