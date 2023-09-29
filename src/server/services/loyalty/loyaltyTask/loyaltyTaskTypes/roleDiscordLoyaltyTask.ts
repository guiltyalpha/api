import { LoyaltyTask } from '../../../../../db/entity';
import { RoleDiscordLoyaltyTaskBody } from '../../../../../db/types/interfaces/loyalty/tasks';
import { discordApiService } from '../../../apis/discordApiService';
import { getDiscordMetaInfoAndUpdateTaskBody } from '../loyaltyTaskBody';

export const isRoleDiscordLoyaltyTask = async (investorId: number, loyaltyTask: LoyaltyTask) => {
  const loyaltyTaskBody = loyaltyTask.body as RoleDiscordLoyaltyTaskBody;

  if (loyaltyTaskBody.serverId) {
    const guildRoles = await discordApiService.fetchGuildRoles(investorId, loyaltyTaskBody.serverId);
    const isUserHasRole = !!guildRoles.find((aRoleId) => aRoleId === loyaltyTaskBody.roleId);
    return { status: isUserHasRole };
  }

  const getMetaInfoByInviteLink = await getDiscordMetaInfoAndUpdateTaskBody(loyaltyTask);
  const guildRoles = await discordApiService.fetchGuildRoles(investorId, getMetaInfoByInviteLink.guild_id);
  const isUserHasRole = !!guildRoles.find((aRoleId) => aRoleId === loyaltyTaskBody.roleId);
  return { status: isUserHasRole };
};
