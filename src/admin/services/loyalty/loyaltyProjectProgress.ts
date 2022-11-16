import { getRepository } from 'typeorm';

import { LoyaltyProjectProgress } from '../../../db/entity/LoyaltyProjectProgress';
import { LoyaltyProject } from '../../../db/entity/LoyaltyProject';
import { TwitterToken } from '../../../db/entity/TwitterTokens';
import { DiscordToken } from '../../../db/entity/DiscordTokens';
import { decryptData } from '../../../shared/crypto';

export const getLoyaltyProjectProgresses = async (id: LoyaltyProject['id']) => {
   const investors: any[] = [];
   console.log('START GENERATE REPORT');
   const progrsses = await getRepository(LoyaltyProjectProgress).find({ where: { loyaltyProjectId: id },  relations: ['investor'] });
   for (const progrss of progrsses) {
    let seggestionTasks: any[] = [];
    progrss.completedLoyaltyTasks.forEach((task) => {
      console.log('BODY-', JSON.stringify(task.body))
      if (task.body && task.body.email) {
        console.log('TRY DECODE EMAIl -', JSON.stringify(task.body.email))
        seggestionTasks.push( { email: decryptData(task.body.email), description: task.body.description});
      }
    })

    const twitterToken = await getRepository(TwitterToken).findOne({ where: { id: progrss.investorId }});
    const discordToken = await getRepository(DiscordToken).findOne({ where: { id: progrss.investorId }});
    
    console.log('TRY DECODE WALLLET -', progrss.investor.wallet)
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
