import { LoyaltyTask } from '../../../../../db/entity';
import { JoinDiscordLoyaltyTaskBody } from '../../../../../db/types/interfaces/loyalty/tasks';
import { discordApiService } from '../../../apis/discordApiService';

export const isJoinDiscordLoyaltyTask = async (investorId: number, loyaltyTask: LoyaltyTask) => {
  const loyaltyTaskBody = loyaltyTask.body as JoinDiscordLoyaltyTaskBody;

  const usersGuilds = await discordApiService.fetchGuilds(investorId);

  const metaInfo = await discordApiService.getMetaInfoByInviteLink(extractInviteIdFromLink(loyaltyTaskBody.inviteLink));

  const isUserJoined = !!usersGuilds.find((aGuild) => aGuild.id === metaInfo.guild.id);

  return isUserJoined;
};

const extractInviteIdFromLink = (inviteLink: string) => {
  const splinted = inviteLink.split('/');
  return splinted[splinted.length - 1];
};
