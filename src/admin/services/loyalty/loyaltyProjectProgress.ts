import { getRepository } from 'typeorm';

import { QuestProgress } from '../../../db/entity';
import { LoyaltyProject } from '../../../db/entity/LoyaltyProject';
import { TwitterToken } from '../../../db/entity/TwitterTokens';
import { DiscordToken } from '../../../db/entity/DiscordTokens';
import { decryptData } from '../../helpers/crypto';
import { taskProgressModel } from '../../../db/models';
import { LoyaltyTaskType } from '../../../db/types/interfaces/loyalty';
import { SuggestionTaskProgressBody } from '../../../db/types/interfaces/taskProgress/suggestion.types';

export const getLoyaltyProjectProgresses = async (id: LoyaltyProject['id']) => {
  let investors: any[] = [];

  const progresses = await getRepository(QuestProgress).find({
    where: { loyaltyProjectId: id },
    relations: ['investor', 'investor.walletUser'],
  });

  for (const progress of progresses) {
    const suggestionTasks: any[] = [];

    const suggestions = await taskProgressModel.getByConditionsWithRelations(
      {
        loyaltyTask: { type: LoyaltyTaskType.Suggestion },
        loyaltyProjectId: id,
        investorId: progress.investorId,
      },
      ['loyaltyTask'],
    );

    suggestions.forEach((task) => {
      const jsonBody = task.json as SuggestionTaskProgressBody;

      suggestionTasks.push({
        Email: jsonBody.email,
        description: jsonBody.description,
      });
    });

    const twitterToken = await getRepository(TwitterToken).findOne({ where: { investorId: progress.investorId } });
    const discordToken = await getRepository(DiscordToken).findOne({ where: { investorId: progress.investorId } });

    let encodedWallet;
    if (progress.investor.walletUser?.address) {
      encodedWallet = progress.investor.walletUser.address.split(':').length > 1;
    }

    const investorData = {
      username: progress.investor.username,
      wallet: encodedWallet
        ? decryptData(progress.investor.walletUser?.address)
        : progress.investor.walletUser?.address,
      suggestionTasks,
      earnedPoints: progress.earnedPoints,
      lastCompletedAt: new Date().getTime(),
    };

    if (twitterToken) {
      investorData['Twitter'] = twitterToken.twitterUsername || twitterToken.twitterId;
    }

    if (discordToken) {
      investorData['Discord'] = discordToken.discordUsername || discordToken.discordId;
    }

    investors.push(investorData);
  }

  investors.sort((a, b) => b['earnedPoints'] - a['earnedPoints'] || a['lastCompletedAt'] - b['lastCompletedAt']);

  investors = investors.map((item, index) => {
    return { 'Scoreboard place': index + 1, ...item };
  });

  return investors;
};
