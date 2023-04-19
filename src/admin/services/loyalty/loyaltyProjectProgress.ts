import { getRepository } from 'typeorm';

import { QuestProgress } from '../../../db/entity';
import { QuestProject } from '../../../db/entity/QuestProject';
import { TwitterToken } from '../../../db/entity/TwitterTokens';
import { DiscordToken } from '../../../db/entity/DiscordTokens';
import { decryptData } from '../../../shared/crypto';

export const getLoyaltyProjectProgresses = async (id: QuestProject['id']) => {
  let investors: any[] = [];

  const progresses = await getRepository(QuestProgress).find({
    where: { loyaltyProjectId: id },
    relations: ['investor', 'suggestions'],
  });

  for (const progress of progresses) {
    const suggestionTasks: any[] = [];
    progress.body.completedTasks?.forEach((task) => {
      suggestionTasks.push({
        Email: task.email,
        description: task.description,
      });
    });

    const twitterToken = await getRepository(TwitterToken).findOne({ where: { investorId: progress.userId } });
    const discordToken = await getRepository(DiscordToken).findOne({ where: { investorId: progress.userId } });

    let encodedWallet;
    if (progress.user.wallet) {
      encodedWallet = progress.user.wallet.split(':').length > 1;
    }

    const investorData = {
      id: progress.user.id,
      Wallet: encodedWallet ? decryptData(progress.user.wallet) : progress.user.wallet,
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
