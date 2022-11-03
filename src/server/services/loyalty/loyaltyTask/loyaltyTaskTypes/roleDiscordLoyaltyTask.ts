import { LoyaltyTask } from '../../../../../db/entity';
import { RoleDiscordLoyaltyTaskBody } from '../../../../../shared/interfaces/loyalty/tasks';
import { discordGetGuildMemberService } from '../../../../../shared/services/socials/discord';

export const isRoleDiscordLoyaltyTask = async (wallet: string, loyaltyTask: LoyaltyTask) => {
  const loyaltyTaskBody = loyaltyTask.body as RoleDiscordLoyaltyTaskBody;

  const guildRoles = await discordGetGuildMemberService(wallet, loyaltyTaskBody.serverId);
  const isUserHasRole = !!guildRoles.find((aRoleId) => aRoleId === loyaltyTaskBody.roleId);
  return isUserHasRole;
};
