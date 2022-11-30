import { getRepository } from 'typeorm';

import { LoyaltyProjectProgress } from '../../../db/entity/LoyaltyProjectProgress';
import { LoyaltyProject } from '../../../db/entity/LoyaltyProject';
import { TwitterToken } from '../../../db/entity/TwitterTokens';
import { DiscordToken } from '../../../db/entity/DiscordTokens';
import { decryptData } from '../../../shared/crypto';

export const getLoyaltyProjectProgresses = async (id: LoyaltyProject['id']) => {
   let investors: any[] = [];
   const progrsses = await getRepository(LoyaltyProjectProgress).find({ where: { loyaltyProjectId: id },  relations: ['investor'] });
   for (const progrss of progrsses) {
    let seggestionTasks: any[] = [];
    progrss.completedLoyaltyTasks.forEach((task) => {
      if (task.body && task.body.email) {
        seggestionTasks.push( { Email: decryptData(task.body.email), description: task.body.description});
      }
    })

    console.log('investorId: ', progrss.investorId);
    const twitterToken = await getRepository(TwitterToken).findOne({ where: { investorId: progrss.investorId }});
    const discordToken = await getRepository(DiscordToken).findOne({ where: { investorId: progrss.investorId }});

     console.log('twitterToken: ', twitterToken);
      console.log('discordToken: ', discordToken);
    
    const encodedWallet = progrss.investor.wallet.split(':').length > 1;
    const investorData = {
      Wallet:  encodedWallet ? decryptData(progrss.investor.wallet) : progrss.investor.wallet,
      seggestionTasks,
      'Points earned': progrss.earnedPoints
    }

    if (twitterToken) {
      investorData['Twitter ID'] = twitterToken.twitterId;
    }

    if (discordToken) {
      investorData['Discord ID'] = discordToken.discordId;
    }

    investors.push(investorData);
  }

  investors.sort((a,b) => a['Points earned'] - b['Points earned']);
  investors = investors.map((item, index) =>  { return {'Scoreboard place': index + 1, ...item} } )

  return investors;
};
