import { getRepository, In } from 'typeorm';

import { LoyaltyProjectProgress, Suggestion } from '../../../db/entity';
import { LoyaltyProject } from '../../../db/entity/LoyaltyProject';
import { TwitterToken } from '../../../db/entity/TwitterTokens';
import { DiscordToken } from '../../../db/entity/DiscordTokens';
import { decryptData } from '../../../shared/crypto';
import { AdditionalProgramProgress } from '../../../shared/interfaces/loyalty';
import { CheckedTwitterUsers } from '../../../db/entity';
import { convertToCSV } from '../../../shared/helpers/objectToCsv';
import { purgeAdditionalProgramStatsUsers } from '../../../shared/services/additionalProgram/updateProgress/purge';

export const getLoyaltyProjectProgresses = async (id: LoyaltyProject['id']) => {
  let investors: any[] = [];
  const progrsses = await getRepository(LoyaltyProjectProgress).find({
    where: { loyaltyProjectId: id },
    relations: ['investor'],
  });
  for (const progress of progrsses) {
    const seggestionTasks: any[] = [];
    const suggestions = await getRepository(Suggestion).find({
      where: { loyaltyProjectProgressId: progress.id },
    });
    suggestions.forEach((task) => {
      console.log(progress.id);
      console.log(task.loyaltyProjectProgressId);
      console.log(task.loyaltyProjectProgressId == progress.id);
      if (task.loyaltyProjectProgressId == progress.id) {
        seggestionTasks.push({
          Email: task.email,
          description: task.description,
        });
      }
    });
    console.log(seggestionTasks);
    const twitterToken = await getRepository(TwitterToken).findOne({ where: { investorId: progress.investorId } });
    const discordToken = await getRepository(DiscordToken).findOne({ where: { investorId: progress.investorId } });

    const encodedWallet = progress.investor.wallet.split(':').length > 1;
    const investorData = {
      id: progress.investor.id,
      Wallet: encodedWallet ? decryptData(progress.investor.wallet) : progress.investor.wallet,
      seggestionTasks,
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

  investors.sort((a, b) => b['Points earned'] - a['Points earned']);
  investors = investors.map((item, index) => {
    return { 'Scoreboard place': index + 1, ...item };
  });

  return investors;
};

export const getUnlimitedUserStatsByProjectId = async (loyaltyProjectId: number) => {
  const progresses = await getRepository(LoyaltyProjectProgress).find({
    where: { loyaltyProjectId },
    relations: ['investor'],
    order: {
      earnedPoints: 'DESC',
    },
    take: 10,
  });

  const response: any = [];

  for (const progress of progresses) {
    const unlimitedTasks = progress.completedLoyaltyTasks
      .filter((clt) => clt.body.additionalProgram)
      .map((clt) => clt.body.additionalProgram);

    const unlimitedTasksStats = await Promise.allSettled(
      unlimitedTasks.map((unlimitedTask) =>
        unlimitedTask ? calculateUnlimitedTaskStats(unlimitedTask) : Promise.resolve(),
      ),
    );
    const result = {
      investorId: progress.investorId,
      wallet: progress.investor.wallet,
      unlimitedTasksStats,
    };
    response.push(result);
  }

  return response;
};

const calculateUnlimitedTaskStats = async (unlimitedTask: AdditionalProgramProgress) => {
  if (typeof unlimitedTask.likes === 'number') return {};
  const likeUsers = unlimitedTask.likes?.users || [];
  const reTweetUsers = unlimitedTask.likes?.users || [];
  const botometerStatsLikes = await getRepository(CheckedTwitterUsers).find({
    where: {
      twitterId: In(likeUsers),
    },
    order: {
      score: 'ASC',
    },
  });
  const botometerStatsReTweets = await getRepository(CheckedTwitterUsers).find({
    where: {
      twitterId: In(reTweetUsers),
    },
    order: {
      score: 'ASC',
    },
  });

  return {
    botometerStatsLikes: convertToCSV(
      botometerStatsLikes.map((stat) => {
        return {
          twitterId: stat.twitterId,
          score: stat.score,
          checkedAt: stat.createdAt.toISOString(),
        };
      }),
    ),
    botometerStatsReTweets: convertToCSV(
      botometerStatsReTweets.map((stat) => {
        return {
          twitterId: stat.twitterId,
          score: stat.score,
          checkedAt: stat.createdAt.toISOString(),
        };
      }),
    ),
  };
};

export const purgeUnlimitedProgress = async () => {
  await purgeAdditionalProgramStatsUsers();
  console.log(`purged`);
  return { success: true };
};
