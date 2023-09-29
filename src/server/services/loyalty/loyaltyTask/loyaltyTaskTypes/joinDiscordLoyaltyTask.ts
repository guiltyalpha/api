import {LoyaltyTask} from '../../../../../db/entity';
import {Logger} from '../../../logger'
import {JoinDiscordLoyaltyTaskBody} from '../../../../../db/types/interfaces/loyalty/tasks';
import {discordApiService} from '../../../apis/discordApiService';

const log = new Logger();

export const isJoinDiscordLoyaltyTask = async (investorId: number, loyaltyTask: LoyaltyTask) => {
  const loyaltyTaskBody = loyaltyTask.body as JoinDiscordLoyaltyTaskBody;

  log.warn(`pultik isJoinDiscordLoyaltyTask for investor ${investorId} and task ${loyaltyTask.id}`);

  const usersGuilds = await discordApiService.fetchGuilds(investorId);

  log.warn(`pultik guilds fetched: ${JSON.stringify(usersGuilds)}`);

  if (loyaltyTaskBody.serverId) {
    return !!usersGuilds.find((aGuild) => aGuild.id === loyaltyTaskBody.serverId);
  }

  const metaInfo = await discordApiService.getMetaInfoByInviteLink(extractInviteIdFromLink(loyaltyTaskBody.inviteLink));

  log.warn(`pultik metaInfo ${metaInfo}`);

  return !!usersGuilds.find((aGuild) => aGuild.id === metaInfo.guild.id);
};

const extractInviteIdFromLink = (inviteLink: string) => {
  const splinted = inviteLink.split('/');
  return splinted[splinted.length - 1];
};
