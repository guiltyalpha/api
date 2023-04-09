import { getRepository } from 'typeorm';

import { QuestProgress } from '../../../db/entity';
import { LoyaltyProject } from '../../../db/entity/LoyaltyProject';
import { TwitterToken } from '../../../db/entity/TwitterTokens';
import { DiscordToken } from '../../../db/entity/DiscordTokens';
import { decryptData } from '../../../shared/crypto';

export const addLastCompletedAt = async () => {
  const progresses = await getRepository(QuestProgress)
    .createQueryBuilder('questProgress')
    .leftJoinAndSelect('questProgress.questCompletedTasks', 'completedTask')
    .leftJoinAndSelect('questProgress.questCompletedTwitterUnlimitedTasks', 'completedTwitterUnlimitedTask')
    .leftJoinAndSelect('questProgress.questCompletedFulfilledTasks', 'completedFulfilledTask')
    .andWhere((qb) => {
      const subQuery = qb
        .subQuery()
        .select('MAX(completedTask.completedAt)', 'maxCompletedTask')
        .from('quest_completed_tasks', 'completedTaskInner')
        .where('completedTaskInner.questProgressId = questProgress.id')
        .getQuery();
      return `completedTask.completedAt = (${subQuery})`;
    })
    .andWhere((qb) => {
      const subQuery = qb
        .subQuery()
        .select('MAX(completedTwitterUnlimitedTask.completedAt)', 'maxCompletedTwitterUnlimitedTask')
        .from('quest_completed_twitter_unlimited_tasks', 'completedTwitterUnlimitedTaskInner')
        .where('completedTwitterUnlimitedTaskInner.questProgressId = questProgress.id')
        .getQuery();
      return `completedTwitterUnlimitedTask.completedAt = (${subQuery})`;
    })
    .andWhere((qb) => {
      const subQuery = qb
        .subQuery()
        .select('MAX(completedFulfilledTask.completedAt)', 'maxCompletedFulfilledTask')
        .from('quest_completed_fulfilled_tasks', 'completedFulfilledTaskInner')
        .where('completedFulfilledTaskInner.questProgressId = questProgress.id')
        .getQuery();
      return `completedFulfilledTask.completedAt = (${subQuery})`;
    })
    .andWhere('completedTwitterUnlimitedTask.unlimitedEndAt > NOW()')
    .getMany();

  for (const progress of progresses) {
    let completedTaskTime = new Date(0);
    let completedTwitterUnlimitedTaskTime = new Date(0);
    let completedFulfilledTaskTime = new Date(0);
    let lastCompletedAt = new Date(0);

    if (progress.questCompletedTasks && progress.questCompletedTasks[0]) {
      completedTaskTime = progress.questCompletedTasks[0].completedAt;
    }

    if (progress.questCompletedTwitterUnlimitedTasks && progress.questCompletedTwitterUnlimitedTasks[0]) {
      completedTwitterUnlimitedTaskTime = progress.questCompletedTwitterUnlimitedTasks[0].completedAt;
    }

    if (progress.questCompletedFulfilledTasks && progress.questCompletedFulfilledTasks[0]) {
      completedFulfilledTaskTime = progress.questCompletedFulfilledTasks[0].completedAt;
    }

    if (completedTaskTime > lastCompletedAt) {
      lastCompletedAt = completedTaskTime;
    }

    if (completedTwitterUnlimitedTaskTime > lastCompletedAt) {
      lastCompletedAt = completedTwitterUnlimitedTaskTime;
    }

    if (completedFulfilledTaskTime > lastCompletedAt) {
      lastCompletedAt = completedFulfilledTaskTime;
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
