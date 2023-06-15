import { getRepository } from 'typeorm';

import { QuestProgress } from '../../../db/entity';
import { LoyaltyProject } from '../../../db/entity/LoyaltyProject';
import { TwitterToken } from '../../../db/entity/TwitterTokens';
import { DiscordToken } from '../../../db/entity/DiscordTokens';
import { decryptData } from '../../../shared/crypto';

export const getLoyaltyProjectProgresses = async (id: LoyaltyProject['id']) => {
  let investors: any[] = [];

  const progresses = await getRepository(QuestProgress).find({
    where: { loyaltyProjectId: id },
    relations: ['investor', 'suggestions'],
  });

  for (const progress of progresses) {
    const suggestionTasks: any[] = [];
    progress.suggestions?.forEach((task) => {
      suggestionTasks.push({
        Email: task.email,
        description: task.description,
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
      lastCompletedAt: progress.lastCompletedAt?.getTime() || progress.updatedDate.getTime(),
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
