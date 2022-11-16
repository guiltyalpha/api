import { getRepository } from 'typeorm';

import { LoyaltyProjectProgress } from '../../../db/entity/LoyaltyProjectProgress';
import { LoyaltyProject } from '../../../db/entity/LoyaltyProject';
import { TwitterToken } from '../../../db/entity/TwitterTokens';
import { DiscordToken } from '../../../db/entity/DiscordTokens';
import { decryptData } from '../../../shared/crypto';

export const getLoyaltyProjectProgresses = async (id: LoyaltyProject['id']) => {
   const investors: any[] = [];
   const progrsses = await getRepository(LoyaltyProjectProgress).find({ where: { loyaltyProjectId: id },  relations: ['investor'] });
   for (const progrss of progrsses) {
    let seggestionTasks: any[] = [];
    progrss.completedLoyaltyTasks.forEach((task) => {
      if (task.body && task.body.email) {
        seggestionTasks.push( { email: decryptData(task.body.email), description: task.body.description});
      }
    })

    const twitterToken = await getRepository(TwitterToken).findOne({ where: { id: progrss.investorId }});
    const discordToken = await getRepository(DiscordToken).findOne({ where: { id: progrss.investorId }});
    
    const encodedWallet = progrss.investor.wallet.split(':').length > 1;
    const investorData = {
      wallet:  encodedWallet ? decryptData(progrss.investor.wallet) : progrss.investor.wallet,
      seggestionTasks,
      twitterToken: twitterToken?.twitterId,
      discordToken: discordToken?.discordId
    }
    investors.push(investorData);
  }
  
  return investors;
};
