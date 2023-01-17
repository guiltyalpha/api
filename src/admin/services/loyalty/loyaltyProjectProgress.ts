import { getRepository } from 'typeorm';

import { LoyaltyProjectProgress } from '../../../db/entity/LoyaltyProjectProgress';
import { LoyaltyProject } from '../../../db/entity/LoyaltyProject';
import { TwitterToken } from '../../../db/entity/TwitterTokens';
import { DiscordToken } from '../../../db/entity/DiscordTokens';
import { decryptData } from '../../../shared/crypto';

export const getLoyaltyProjectProgresses = async (id: LoyaltyProject['id']) => {
  let investors: any[] = [];
  const progrsses = await getRepository(LoyaltyProjectProgress).find({
    where: { loyaltyProjectId: id },
    relations: ['investor', 'suggestions'],
  });
  for (const progrss of progrsses) {
    const seggestionTasks: any[] = [];
    progrss.suggestions.forEach((task) => {
      console.log(task);
      if (task.loyaltyProjectProgressId === progrss.id) {
        const encodedEmail = progrss.investor.wallet.split(':').length > 1;
        seggestionTasks.push({
          Email: encodedEmail ? decryptData(task.email) : task.email,
          description: task.description,
        });
      }
    });

    const twitterToken = await getRepository(TwitterToken).findOne({ where: { investorId: progrss.investorId } });
    const discordToken = await getRepository(DiscordToken).findOne({ where: { investorId: progrss.investorId } });

    console.log(progrss.investor);
    const encodedWallet = progrss.investor.wallet.split(':').length > 1;
    const investorData = {
      Wallet: encodedWallet ? decryptData(progrss.investor.wallet) : progrss.investor.wallet,
      seggestionTasks,
      'Points earned': progrss.earnedPoints,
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
