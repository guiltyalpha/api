import { LoyaltyTask } from '../../../../../db/entity';
import { RoleDiscordLoyaltyTaskBody } from '../../../../../shared/interfaces/loyalty/tasks';
import { discordApiService } from '../../../../../shared/services/socials/discord';

export const isRoleDiscordLoyaltyTask = async (investorId: number, loyaltyTask: LoyaltyTask) => {
  const loyaltyTaskBody = loyaltyTask.body as RoleDiscordLoyaltyTaskBody;

  const guildRoles = await discordApiService.fetchGuildRoles(investorId, loyaltyTaskBody.serverId);
  const isUserHasRole = !!guildRoles.find((aRoleId) => aRoleId === loyaltyTaskBody.roleId);
  return isUserHasRole;
};
