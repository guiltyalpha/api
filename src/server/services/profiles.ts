import { In, getManager } from 'typeorm';
import { loyaltyRewardModel } from '../../db/models/loyaltyRewardModel';
import { ExperienceLevel, ExperienceProgress, ExperienceTask, Investor, LoyaltyReward } from '../../db/entity';
import { generateGetQuests } from '../../db/queries/getAllQuestsByInvestor';
import { getClaimingStatus } from './blockchain/reward/alphaTreasury';
import { RequestLogger } from './logger';
import { LoyaltyProjectFilterOptions } from '../../db/types/interfaces/loyalty';
import { experienceProgressModel } from '../../db/models/experienceProgress.model';
import dateFormat from 'dateformat';
import { experienceTaskModel } from '../../db/models/experienceTask.model';
import { NotFoundError, NotFoundErrorKeys } from '../errors';
import { ExperienceBodyType } from '../../db/types/interfaces/ExperienceDto';
import { investorModel } from '../../db/models';
import { experienceLevelModel } from '../../db/models/experienceLevelModel';
const logger = new RequestLogger();

export const getRewardsByInvestor = async (
  investorId: number,
  filterOptions: LoyaltyProjectFilterOptions,
  isClaimed: string | undefined,
): Promise<any> => {
  const investorQuests = await getQuestsByInvestor(investorId, filterOptions);
  const investorQuestIds = investorQuests.filter((quest) => quest.isWinner).map((quest) => quest.id);
  const investorRewards = await loyaltyRewardModel.getByConditionsWithRelations(
    {
      loyaltyProjectId: In(investorQuestIds),
    },
    ['contract', 'loyaltyProject'],
  );

  let rewards: (LoyaltyReward & { isClaimed: boolean })[] = [];
  for (let i = 0; i < investorRewards.length; i++) {
    const reward = {
      ...investorRewards[i],
      isClaimed: false,
    };

    try {
      reward.isClaimed = await getClaimingStatus(
        reward.contract.chainId,
        reward.loyaltyProjectId || 0,
        reward.id,
        investorId,
      );
    } catch (err) {
      logger.error(err);
    }

    rewards.push(reward);
  }

  if (isClaimed === 'true' || isClaimed === 'false') {
    const isClaimedBool = isClaimed === 'true';
    rewards = rewards.filter((reward) => reward.isClaimed === isClaimedBool);
  }

  return rewards;
};

export const getQuestsByInvestor = async (
  investorId: number,
  filterOptions: LoyaltyProjectFilterOptions,
  projetType = 'scoreboard,guaranteed,luckydraw',
): Promise<any> => {
  const status = filterOptions.status.map((value) => `'${value}'`).join(',') || `'expired','participating','win'`;
  const rewardTypes = filterOptions.reward.map((value) => `'${value}'`).join(',') || `'nft','token','whitelist','aq'`;
  const search = filterOptions.search;
  const visible = filterOptions.visible;
  const projectType = projetType.split(',');

  const manager = getManager();
  const loyaltyProjectWins = await manager.query(generateGetQuests(rewardTypes, status, search, visible), [investorId]);

  const quests: Array<object> = [];
  for (let i = 0; i < loyaltyProjectWins.length; i++) {
    const currElem = loyaltyProjectWins[i];
    if (!projectType.includes(currElem.projectType.toLocaleLowerCase())) {
      continue;
    }

    currElem.isWinner =
      currElem.isWinner || // lucky draw check
      currElem.threshold <= currElem.earnedPoints || // guaranteed check
      (currElem.startPlace <= currElem.place && currElem.endPlace >= currElem.place); // scoreboard check

    quests.push(currElem);
  }

  return quests;
};

export const getProfileExperience = async (investorId: number): Promise<any> => {
  const experienceLevels = await experienceLevelModel.findAll({});
  const investor = await investorModel.findOneByParams({ id: investorId }, ['experienceLevel']);

  if (!investor) {
    throw new NotFoundError(NotFoundErrorKeys.NotFound);
  }

  const levels: (ExperienceLevel & { isClaimed: boolean })[] = [];

  for (const experienceLevel of experienceLevels) {
    levels.push({
      ...experienceLevel,
      isClaimed: investor.experienceLevelId === experienceLevel.id,
    });
  }

  const experienceProgresses = await experienceProgressModel.findByParams({
    params: { investorId },
    relations: ['experienceTask'],
  });

  const allExperieceTasks = await experienceTaskModel.findByParams({});

  const dailyLoginExperieceTask = allExperieceTasks.find((elem) => elem.type === 'dailyLogin');
  const totalExpPoints = experienceProgresses.reduce((total, progress) => total + progress.earnedPoints, 0);

  const uniqueCompletedTypes: string[] = [
    ...new Set(experienceProgresses.map((progress) => progress.experienceTask.type)),
  ];

  const notCompletedExpTasks = allExperieceTasks.filter((exTask) => !uniqueCompletedTypes.includes(exTask.type));

  if (
    !dailyLoginExperieceTask ||
    !dailyLoginExperieceTask.body ||
    !dailyLoginExperieceTask.body.concurrentDailyLoginPoints
  ) {
    throw new NotFoundError(NotFoundErrorKeys.NotFound);
  }

  const consecutiveDays = await getConcurentLoginCount(investorId);
  const dailyLoginData: { points: number; completed: boolean }[] = [];

  for (let i = 0; i < Math.max(consecutiveDays, 7); i++) {
    dailyLoginData.push({
      points:
        i < 7
          ? dailyLoginExperieceTask.body.concurrentDailyLoginPoints[i]
          : dailyLoginExperieceTask.body.concurrentDailyLoginPoints[6],
      completed: i < consecutiveDays ? true : false,
    });
  }

  return {
    notCompletedExpTasks,
    dailyLoginData,
    totalExpPoints,
    levels,
  };
};

async function getConcurentLoginCount(investorId: number): Promise<number> {
  // получить count consecutive days достаточно
  const loginDates: ExperienceProgress[] = (
    await experienceProgressModel.findByParams({ params: { investorId, type: 'dailyLogin' } })
  ).map((experience) => dateFormat(experience.createdAt, 'yyyy-mm-dd'));

  let concurentDailyLoginCount = 0;
  const currentDate = new Date();

  while (loginDates.includes(dateFormat(currentDate, 'yyyy-mm-dd'))) {
    currentDate.setDate(currentDate.getDate() - 1);
    concurentDailyLoginCount++;
  }

  return concurentDailyLoginCount;
}
export const getExperienceHistory = async ({
  investorId,
  page = 1,
  perPage = 6,
}: {
  investorId: number;
  page?: number;
  perPage?: number;
}) => {
  const skip = (page - 1) * perPage;

  const data = await experienceProgressModel.findByParams({
    params: { investorId },
    relations: ['experienceTask'],
    take: perPage,
    skip,
  });

  return {
    data,
    totalCount: await experienceProgressModel.getCountByParams({ investorId }),
  };
};
