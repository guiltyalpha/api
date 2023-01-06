import { getRepository } from 'typeorm';

import { LoyaltyProjectProgress } from '../../../db/entity/LoyaltyProjectProgress';
import { LoyaltyProject } from '../../../db/entity/LoyaltyProject';
import { decryptData } from '../../../shared/crypto';
import { twitterTokenModel } from '../../../server/models/twitterTokenModel';
import { discordTokenModel } from '../../../server/models/discordTokenModel';

export const getLoyaltyProjectProgresses = async (id: LoyaltyProject['id']) => {
  let investors: any[] = [];
  const progresses = await getRepository(LoyaltyProjectProgress).find({
    where: { loyaltyProjectId: id },
    relations: ['investor'],
  });
  for (const progress of progresses) {
    const suggestionTasks: any[] = [];
    progress.completedLoyaltyTasks.forEach((task) => {
      if (task.body && task.body.email) {
        suggestionTasks.push({ Email: decryptData(task.body.email), description: task.body.description });
      }
    });

    const twitterToken = await twitterTokenModel.getByInvestorId(progress.investorId);
    const discordToken = await discordTokenModel.getByInvestorId(progress.investorId);

    const encodedWallet = (progress.investor.wallet || 'empty').split(':').length > 1;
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

  investors.sort((a, b) => a['Points earned'] - b['Points earned']);
  investors = investors.map((item, index) => {
    return { 'Scoreboard place': index + 1, ...item };
  });

  return investors;
};
