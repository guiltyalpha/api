import { In } from 'typeorm';
import { loyaltyRewardModel } from '../../db/models/loyaltyRewardModel';
import { ExperienceLevel, LoyaltyProject, LoyaltyReward } from '../../db/entity';
import { getClaimingStatus } from './blockchain/reward/alphaTreasury';
import { RequestLogger } from './logger';
import { LoyaltyProjectFilterOptions } from '../../db/types/interfaces/loyalty';
import { experienceProgressModel } from '../../db/models/experienceProgress.model';
import { experienceTaskModel } from '../../db/models/experienceTask.model';
import { NotFoundError, NotFoundErrorKeys } from '../errors';
import { investorModel, loyaltyProjectModel } from '../../db/models';
import { experienceLevelModel } from '../../db/models/experienceLevelModel';
import { getConcurentVisitCount } from './experience';
import { LoyaltyProjectRewards } from '../../db/types/interfaces/loyalty';
import { getCurrentPrizePool, getInvestorProgress } from './loyalty/loyaltyProject';
const logger = new RequestLogger();

interface IGetQuestsByInvestor extends LoyaltyReward {
  isClaimed: boolean;
  loyaltyProject: LoyaltyProject;
}

export const getRewardsByInvestor = async (
  investorId: number,
  filterOptions: LoyaltyProjectFilterOptions,
  isClaimed: string | undefined,
): Promise<IGetQuestsByInvestor[]> => {
  // TODO: should be refactored
  const search = filterOptions.search;
  filterOptions.search = '';

  filterOptions.reward =
    filterOptions.reward.length == 0
      ? [LoyaltyProjectRewards.NFT, LoyaltyProjectRewards.Token, LoyaltyProjectRewards.Whitelist]
      : filterOptions.reward;
  const investorQuests = await getQuestsByInvestor(investorId, filterOptions);
  const investorQuestIds = investorQuests.filter((quest) => quest.isWinner).map((quest) => quest.id);

  const investorRewards = await loyaltyRewardModel.getByConditionsWithRelations(
    {
      loyaltyProjectId: In(investorQuestIds),
    },
    ['contract', 'loyaltyProject'],
  );

  let rewards: IGetQuestsByInvestor[] = [];
  for (let i = 0; i < investorRewards.length; i++) {
    const projectRewards = await loyaltyRewardModel.getAllByProjectId(investorRewards[i].loyaltyProject.id, true);
    const investorProgress = await getInvestorProgress(investorRewards[i].loyaltyProject.id, investorId);

    const currentPrizePool = await getCurrentPrizePool({
      rewards: projectRewards,
      investorPlace: investorProgress.place,
      earnedPoints: investorProgress.earnedPoints,
      questType: investorRewards[i].loyaltyProject.projectType,
    });

    const reward = {
      ...investorRewards[i],
      isClaimed: false,
      currentPrizePool,
    };

    if (!reward.contract.name.toLocaleLowerCase().includes(search.toLocaleLowerCase())) {
      continue;
    }

    if ((filterOptions.reward as string[]).includes(reward.contract.type)) {
      rewards = [
        ...rewards,
        ...(await Promise.all(
          currentPrizePool.rewards.map(async (reward) => ({
            ...reward,
            loyaltyProject: investorRewards[i].loyaltyProject,
            isClaimed: !!(await getClaimingStatus(
              reward.contract.chainId,
              reward.loyaltyProjectId || 0,
              reward.id,
              investorId,
            ).catch(logger.error)),
          })),
        )),
      ];
    }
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
  const status = filterOptions.status.map((value) => `'${value}'`).join(',') || ``;
  const rewardTypes = filterOptions.reward.map((value) => `'${value}'`).join(',') || `'nft','token','whitelist','aq'`;
  const search = filterOptions.search;
  const visible = filterOptions.visible;
  const projectType = projetType.split(',');

  const loyaltyProjectWins = await loyaltyProjectModel.getWonProjectsByInvestorId({
    investorId,
    rewardTypes,
    search,
    visible,
  });

  const quests: Array<object> = [];
  for (let i = 0; i < loyaltyProjectWins.length; i++) {
    const currElem = loyaltyProjectWins[i];
    if (!projectType.includes(currElem.projectType.toLocaleLowerCase())) {
      continue;
    }

    currElem.isWinner =
      (currElem.isWinner || // lucky draw check
        (currElem.threshold && currElem.threshold <= currElem.earnedPoints) || // guaranteed check
        (currElem.startPlace <= Number(currElem.place) && Number(currElem.endPlace >= currElem.place))) &&
      currElem.endAt <= new Date(); // scoreboard check

    // TODO: should be refactored for sure
    if (currElem.isWinner) {
      currElem.status = 'win';
    }

    if (status && status.includes(currElem.status)) {
      quests.push(currElem);
    } else if (!status) {
      quests.push(currElem);
    }
  }

  return quests;
};

export const getProfileExperience = async (investorId: number): Promise<any> => {
  const experienceLevels = await experienceLevelModel.findAll({});
  const investor = await investorModel.findOneByParams({ id: investorId }, ['experienceLevel']);

  if (!investor) {
    throw new NotFoundError(NotFoundErrorKeys.NotFound, `investor ${investorId} do not have experienceLevel`);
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

  const dailyVisitExperieceTask = allExperieceTasks.find((elem) => elem.type === 'dailyVisit');
  const totalExpPoints = experienceProgresses.reduce((total, progress) => total + progress.earnedPoints, 0);
  const dailyExperienceProgresses = experienceProgresses.filter((progress) => progress.type == 'dailyVisit');

  experienceProgresses;
  const uniqueCompletedTypes: string[] = [
    ...new Set(experienceProgresses.map((progress) => progress.experienceTask.type)),
  ];

  const notCompletedExpTasks = allExperieceTasks.filter((exTask) => !uniqueCompletedTypes.includes(exTask.type));

  if (
    !dailyVisitExperieceTask ||
    !dailyVisitExperieceTask.body ||
    !dailyVisitExperieceTask.body.concurrentDailyVisitPoints
  ) {
    throw new NotFoundError(NotFoundErrorKeys.NotFound);
  }

  const consecutiveDays = await getConcurentVisitCount(investorId);
  const dailyVisitData: { points: number; completed: boolean; isClaimed: boolean }[] = [];

  for (let i = 0; i < Math.max(consecutiveDays, 7); i++) {
    dailyVisitData.push({
      points:
        i < 7
          ? dailyVisitExperieceTask.body.concurrentDailyVisitPoints[i]
          : dailyVisitExperieceTask.body.concurrentDailyVisitPoints[6],
      completed: i < consecutiveDays ? true : false,
      isClaimed: dailyExperienceProgresses[i] ? dailyExperienceProgresses[i].earnedPoints != 0 : false,
    });
  }

  return {
    notCompletedExpTasks,
    dailyVisitData,
    totalExpPoints,
    levels,
  };
};
