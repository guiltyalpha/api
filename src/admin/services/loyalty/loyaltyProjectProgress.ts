import { getRepository } from 'typeorm';

import { LoyaltyProject } from '../../../db/entity/LoyaltyProject';
import { TwitterToken } from '../../../db/entity/TwitterTokens';
import { DiscordToken } from '../../../db/entity/DiscordTokens';
import { decryptData } from '../../helpers/crypto';
import { taskProgressModel } from '../../../db/models';
import { LoyaltyTaskType } from '../../../db/types/interfaces/loyalty';
import { SuggestionTaskProgressBody } from '../../../db/types/interfaces/taskProgress/suggestion.types';

export const getLoyaltyProjectProgresses = async (id: LoyaltyProject['id']) => {
  const taskProgresses = await taskProgressModel.getByConditionsWithRelations({ loyaltyProjectId: id }, [
    'investor',
    'investor.walletUser',
    'loyaltyTask',
  ]);

  const investors: {
    [investorId: number | string]: {
      username: string | null;
      wallet?: string;
      suggestionTasks: { Email: string; description: string }[];
      earnedPoints: number;
      lastCompletedAt: number;
      Twitter?: string | null;
      Discord?: string;
    };
  } = {};

  for (const taskProgress of taskProgresses) {
    if (!investors[taskProgress.investorId]) {
      const suggestionTasks: { Email: string; description: string }[] = [];

      if (taskProgress.loyaltyTask.type === LoyaltyTaskType.Suggestion) {
        const jsonBody = taskProgress.json as SuggestionTaskProgressBody;

        suggestionTasks.push({
          Email: jsonBody.email,
          description: jsonBody.description,
        });
      }

      let isWalletEncoded;
      if (taskProgress.investor.walletUser?.address) {
        isWalletEncoded = taskProgress.investor.walletUser.address.split(':').length > 1;
      }

      const twitterToken = await getRepository(TwitterToken).findOne({
        where: { investorId: taskProgress.investorId },
      });
      const discordToken = await getRepository(DiscordToken).findOne({
        where: { investorId: taskProgress.investorId },
      });

      investors[taskProgress.investorId] = {
        username: taskProgress.investor.username,
        wallet: isWalletEncoded
          ? decryptData(taskProgress.investor.walletUser?.address)
          : taskProgress.investor.walletUser?.address,
        suggestionTasks,
        earnedPoints: taskProgress.earnedPoints,
        lastCompletedAt: taskProgress.completedAt?.getTime() || taskProgress.createdDate.getTime(),
      };

      if (twitterToken) {
        investors[taskProgress.investorId]['Twitter'] = twitterToken.twitterUsername || twitterToken.twitterId;
      }

      if (discordToken) {
        investors[taskProgress.investorId]['Discord'] = discordToken.discordUsername || discordToken.discordId;
      }
    } else {
      if (taskProgress.loyaltyTask.type === LoyaltyTaskType.Suggestion) {
        const jsonBody = taskProgress.json as SuggestionTaskProgressBody;

        investors[taskProgress.investorId].suggestionTasks.push({
          Email: jsonBody.email,
          description: jsonBody.description,
        });
      }
      if (
        investors[taskProgress.investorId].lastCompletedAt <
        (taskProgress.completedAt?.getTime() || taskProgress.createdDate.getTime())
      ) {
        investors[taskProgress.investorId].lastCompletedAt =
          taskProgress.completedAt?.getTime() || taskProgress.createdDate.getTime();
      }

      investors[taskProgress.investorId].earnedPoints += taskProgress.earnedPoints;
    }
  }

  const investorsAsArray = Object.values(investors).sort(
    (a, b) => b['earnedPoints'] - a['earnedPoints'] || a['lastCompletedAt'] - b['lastCompletedAt'],
  );

  return investorsAsArray.map((item, index) => {
    return { 'Scoreboard place': index + 1, ...item };
  });
};
