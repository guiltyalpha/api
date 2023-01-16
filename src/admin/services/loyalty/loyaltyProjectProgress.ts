import { getRepository } from 'typeorm';

import { decryptData } from '../../../shared/crypto';
import { DiscordToken, LoyaltyProject, LoyaltyProjectProgress, TwitterToken } from '../../../db/entity';

export const getLoyaltyProjectProgresses = async (id: LoyaltyProject['id']) => {
  let investors: any[] = [];

  const progresses = await getRepository(LoyaltyProjectProgress).find({
    where: { loyaltyProjectId: id },
    relations: ['investor', 'suggestions'],
  });
  for (const progress of progresses) {
    const suggestionTasks: any[] = [];
    progress.suggestions.forEach((task) => {
      const encodedEmail = !!progress.investor.wallet ? progress.investor.wallet.split(':').length > 1 : false;
      suggestionTasks.push({
        Email: encodedEmail ? decryptData(task.email) : task.email,
        description: task.description,
      });
    });

    const twitterToken = await getRepository(TwitterToken).findOne({ where: { investorId: progress.investorId } });
    const discordToken = await getRepository(DiscordToken).findOne({ where: { investorId: progress.investorId } });

    const encodedWallet = !!progress.investor.wallet ? progress.investor.wallet.split(':').length > 1 : false;
    const investorData = {
      Wallet: encodedWallet ? decryptData(progress.investor.wallet) : progress.investor.wallet,
      suggestionTasks: suggestionTasks,
      'Points earned': progress.earnedPoints,
    };

    if (twitterToken) {
      investorData['Twitter ID'] = twitterToken.twitterId;
    }

    if (discordToken) {
      investorData['Discord ID'] = discordToken.discordId;
    }

    investors.push(investorData);
  }

  investors.sort((a, b) => b['Points earned'] - a['Points earned']);

  investors = investors.map((item, index) => {
    return { 'Scoreboard place': index + 1, ...item };
  });

  return investors;
};
