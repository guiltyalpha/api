import { getRepository, Repository } from 'typeorm';

import { QuestProgress } from '../../../db/entity';
import { TwitterToken } from '../../../db/entity/TwitterTokens';
import { DiscordToken } from '../../../db/entity/DiscordTokens';
import { decryptData } from '../../../shared/crypto';

export class QuestProjectProgressService {
  constructor(private readonly questProgress: Repository<QuestProgress>) {}

  async getQuestProjectProgresses(id) {
    let users: any[] = [];

    const progresses = await this.questProgress.find({
      where: { loyaltyProjectId: id },
      relations: ['investor', 'suggestions'],
    });

    for (const progress of progresses) {
      const suggestionTasks: any[] = [];
      // progress.suggestions?.forEach((task) => {
      //   suggestionTasks.push({
      //     Email: task.email,
      //     description: task.description,
      //   });
      // });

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

      users.push(investorData);
    }

    users.sort((a, b) => b['Points earned'] - a['Points earned']);

    users = users.map((item, index) => {
      return { 'Scoreboard place': index + 1, ...item };
    });

    return users;
  }
}

export const questProjectProgressService = new QuestProjectProgressService(getRepository(QuestProgress));
