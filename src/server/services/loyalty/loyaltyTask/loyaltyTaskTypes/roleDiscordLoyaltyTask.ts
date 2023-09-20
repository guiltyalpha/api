import { LoyaltyTask } from '../../../../../db/entity';
import { RoleDiscordLoyaltyTaskBody } from '../../../../../db/types/interfaces/loyalty/tasks';
import { discordApiService } from '../../../apis/discordApiService';

export const isRoleDiscordLoyaltyTask = async (investorId: number, loyaltyTask: LoyaltyTask) => {
  const loyaltyTaskBody = loyaltyTask.body as RoleDiscordLoyaltyTaskBody;

  if (loyaltyTaskBody.serverId) {
    const guildRoles = await discordApiService.fetchGuildRoles(investorId, loyaltyTaskBody.serverId);
    const isUserHasRole = !!guildRoles.find((aRoleId) => aRoleId === loyaltyTaskBody.roleId);
    return { status: isUserHasRole };
  }

  const getMetaInfoByInviteLink = await discordApiService.getMetaInfoByInviteLink(
    extractInviteIdFromLink(loyaltyTaskBody.inviteLink as string),
  );
  const guildRoles = await discordApiService.fetchGuildRoles(investorId, getMetaInfoByInviteLink.guild_id);
  const isUserHasRole = !!guildRoles.find((aRoleId) => aRoleId === loyaltyTaskBody.roleId);
  return { status: isUserHasRole };
};

const extractInviteIdFromLink = (inviteLink: string) => {
  const splinted = inviteLink.split('/');
  return splinted[splinted.length - 1];
};
