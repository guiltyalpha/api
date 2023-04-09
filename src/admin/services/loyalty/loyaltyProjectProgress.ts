import { getRepository } from 'typeorm';

import { QuestCompletedTasks, QuestCompletedTwitterUnlimitedTasks, QuestProgress } from '../../../db/entity';
import { LoyaltyProject } from '../../../db/entity/LoyaltyProject';
import { TwitterToken } from '../../../db/entity/TwitterTokens';
import { DiscordToken } from '../../../db/entity/DiscordTokens';
import { decryptData } from '../../../shared/crypto';

export const addLastCompletedAt = async () => {
  const progresses = await getRepository(QuestProgress)
    .createQueryBuilder('questProgress')
    .leftJoinAndSelect('questProgress.questCompletedTwitterUnlimitedTasks', 'twitterTasks')
    .where('twitterTasks.unlimitedEndAt > NOW()')
    .getMany();
  for (const progress of progresses) {
    let completedTaskTime: Date | undefined = new Date(0);
    let completedTwitterUnlimitedTaskTime: Date | undefined = new Date(0);
    let completedFulfilledTaskTime: Date | undefined = new Date(0);
    let lastCompletedAt = new Date(0);

    if (progress.questCompletedTasks && progress.questCompletedTasks[0]) {
      completedTaskTime = await getRepository(QuestCompletedTasks)
        .createQueryBuilder('completedTask')
        .select('MAX(completedTask.completedAt)', 'maxCompletedAt')
        .where('completedTask.questProgressId = :questProgressId', { questProgressId: progress.id })
        .getRawOne();
    }

    if (progress.questCompletedTwitterUnlimitedTasks && progress.questCompletedTwitterUnlimitedTasks[0]) {
      completedTwitterUnlimitedTaskTime = await getRepository(QuestCompletedTwitterUnlimitedTasks)
        .createQueryBuilder('completedTwitterUnlimitedTask')
        .select('MAX(completedTwitterUnlimitedTask.completedAt)', 'maxCompletedAt')
        .where('completedTwitterUnlimitedTask.questProgressId = :questProgressId', { questProgressId: progress.id })
        .getRawOne();
    }

    if (progress.questCompletedFulfilledTasks && progress.questCompletedFulfilledTasks[0]) {
      completedFulfilledTaskTime = await getRepository(QuestCompletedTwitterUnlimitedTasks)
        .createQueryBuilder('completedFulfilledTask')
        .select('MAX(completedFulfilledTask.completedAt)', 'maxCompletedAt')
        .where('completedFulfilledTask.questProgressId = :questProgressId', { questProgressId: progress.id })
        .getRawOne();
    }

    if (completedTaskTime) {
      if (completedTaskTime > lastCompletedAt) lastCompletedAt = completedTaskTime;
    }

    if (completedTwitterUnlimitedTaskTime) {
      if (completedTwitterUnlimitedTaskTime > lastCompletedAt) lastCompletedAt = completedTwitterUnlimitedTaskTime;
    }

    if (completedFulfilledTaskTime) {
      if (completedFulfilledTaskTime > lastCompletedAt) lastCompletedAt = completedFulfilledTaskTime;
    }

    if (progress.lastCompletedAt !== lastCompletedAt) {
      progress.lastCompletedAt = lastCompletedAt;
      await getRepository(QuestProgress).save(progress);
    }
  }
};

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
