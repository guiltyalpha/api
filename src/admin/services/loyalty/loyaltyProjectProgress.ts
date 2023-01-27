import { getRepository, In } from 'typeorm';

import { LoyaltyProjectProgress } from '../../../db/entity/LoyaltyProjectProgress';
import { LoyaltyProject } from '../../../db/entity/LoyaltyProject';
import { TwitterToken } from '../../../db/entity/TwitterTokens';
import { DiscordToken } from '../../../db/entity/DiscordTokens';
import { decryptData } from '../../../shared/crypto';
import { AdditionalProgramProgress } from '../../../shared/interfaces/loyalty';
import { CheckedTwitterUsers } from '../../../db/entity';
import { convertToCSV } from '../../../shared/helpers/objectToCsv';
import { purgeAdditionalProgramStatsUsers } from '../../../shared/services/additionalProgram/updateProgress/purge';
import { getLoyaltyProjectProgressWithAdditionalProgram } from '../../../shared/services/additionalProgram/updateProgress/loyaltyProjectProgress';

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

export const purgeUnlimitedProgressByProjectId = async (loyaltyProjectId: number) => {
  const progresses = await getLoyaltyProjectProgressWithAdditionalProgram();
  console.log(`found progresses for purge: ${progresses.length}`);
  const filteredProgress = progresses.filter((progress) => progress.loyaltyProjectId === loyaltyProjectId);
  console.log(`filtered ${filteredProgress.length}`);
  await purgeAdditionalProgramStatsUsers(filteredProgress);
  console.log(`purged`);
  return { success: true };
};
