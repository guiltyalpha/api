import { getRepository } from 'typeorm';

import { QuestProgress, Suggestion } from '../../../db/entity';
import { LoyaltyProject } from '../../../db/entity/LoyaltyProject';
import { TwitterToken } from '../../../db/entity/TwitterTokens';
import { DiscordToken } from '../../../db/entity/DiscordTokens';
import { decryptData } from '../../../shared/crypto';

export const getLoyaltyProjectProgresses = async (id: LoyaltyProject['id']) => {
  let investors: any[] = [];

  const progresses = await getRepository(QuestProgress).find({
    where: { loyaltyProjectId: id },
    relations: ['investor'],
  });

  for (const progress of progresses) {
    const suggestionTasks: any[] = [];
    const suggestions = await getRepository(Suggestion).find({
      where: { loyaltyProjectProgressId: progress.id },
    });
    suggestions.forEach((task) => {
      console.log(progress.id);
      console.log(task.loyaltyProjectProgressId);
      console.log(task.loyaltyProjectProgressId == progress.id);
      if (task.loyaltyProjectProgressId == progress.id) {
        suggestionTasks.push({
          Email: task.email,
          description: task.description,
        });
      }
    });
    console.log(suggestionTasks);
    const twitterToken = await getRepository(TwitterToken).findOne({ where: { investorId: progress.investorId } });
    const discordToken = await getRepository(DiscordToken).findOne({ where: { investorId: progress.investorId } });

    let encodedWallet;
    if (progress.investor.wallet) {
      encodedWallet = progress.investor.wallet.split(':').length > 1;
    }

    const investorData = {
      id: progress.investor.id,
      Wallet: encodedWallet ? decryptData(progress.investor.wallet) : progress.investor.wallet,
      suggestionTasks,
      'Points earned': progress.earnedPoints,
    };

    if (twitterToken) {
      investorData['Twitter'] = twitterToken.twitterUsername || twitterToken.twitterId;
    }

    if (discordToken) {
      investorData['Discord'] = discordToken.discordUsername || discordToken.discordId;
    }

    investors.push(investorData);
  }

  investors.sort((a, b) => b['Points earned'] - a['Points earned']);

  investors = investors.map((item, index) => {
    return { 'Scoreboard place': index + 1, ...item };
  });

  return investors;
};
