import { LoyaltyTask } from '../../../../../db/entity';
import { Logger } from '../../../logger';
import { JoinDiscordLoyaltyTaskBody } from '../../../../../db/types/interfaces/loyalty/tasks';
import { discordApiService } from '../../../apis/discordApiService';

const log = new Logger();

export const isJoinDiscordLoyaltyTask = async (investorId: number, loyaltyTask: LoyaltyTask) => {
  const loyaltyTaskBody = loyaltyTask.body as JoinDiscordLoyaltyTaskBody;

  log.warn(`pultik isJoinDiscordLoyaltyTask for investor ${investorId} and task ${loyaltyTask.id}`);

  const usersGuilds = await discordApiService.fetchGuilds(investorId);

  return { status: !!usersGuilds.find((aGuild) => aGuild.id === loyaltyTaskBody.serverId) };
};
