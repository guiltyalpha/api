import { logger } from '../../../shared/logger';
import * as correlator from 'correlation-id';
import { generateS3Path } from '../generateS3Path';

import { constants } from '../../../shared/constants';
import { getLocalization } from '../localization';

import {
  loyaltyProjectModel,
  investorModel,
  questProgressModel,
  loyaltyProjectTokensEarnRuleModel,
} from '../../../db/models';
import { LoyaltyProject, LoyaltyTask, QuestProgress, Reward, LoyaltyProjectTokensEarnRule } from '../../../db/entity';

import { getActiveLoyaltyTask, getTasksBody, isOnboardingTask } from './loyaltyTask';
import { getLoyaltyProjectsScoreboardByProject } from './loyaltyProjectScoreboard';
import { getAQTokenRewardByPlace } from './loyaltyProjectTokensEarnRuleModel';
import { tokensStorageModel } from '../../../db/models/tokensStorageModel';

import {
  GetLoyaltyProjectShort,
  GetLoyaltyProject,
  LoyaltyTaskDashboard,
  LoyaltyTaskStatus,
  LoyaltyProjectStatuses,
  LoyaltyTaskType,
  PartnerProject,
  Rewards,
  RewardTable,
  StickyMenuInvestorInfo,
  LoyaltyProjectFilterOptions,
  GetLoyaltyProjectsResponse,
  NextPrizePool,
  LoyaltyProjectsScoreboardResponse,
} from '../../../shared/types/interfaces/loyalty';

import { getCompletedTaskFromQuestProgress } from './loyaltyProjectProgress';
import { filterRewardsProjects, filterStatusProjects, filterTrendingProjects } from './loyaltyProjectFilters';
import { isClaimed } from './loyaltyProjectClaim';
import { ProjectStatus } from '../../types/interfaces';

const log = logger(__filename);

export const getLoyaltyProjects = async (
  investorId: number | undefined,
  filterOptions: LoyaltyProjectFilterOptions,
  page: number,
  searchTitle: string | undefined,
): Promise<GetLoyaltyProjectsResponse> => {
  const $log = log.child({ traceId: correlator.getId(), method: 'getLoyaltyProjects' });
  $log.trace('getLoyaltyProjects');

  const loyaltyProjects = await loyaltyProjectModel.getAll();

  const investor = await investorModel.getByInvestorId(investorId);

  const questProgressByInvestor = investor
    ? await questProgressModel.getByInvestorIdWithRelations(investor.id, [
        'questCompletedTasks',
        'questCompletedFulfilledTasks',
        'suggestions',
        'questCompletedTwitterUnlimitedTasks',
      ])
    : [];

  const dashboardProjectsSource: GetLoyaltyProjectShort[] = (
    searchTitle
      ? loyaltyProjects.filter((aProject) => aProject.title.toLowerCase().includes(searchTitle.toLowerCase()))
      : loyaltyProjects
  ).map((loyaltyProject) => {
    const questProgressByInvestorProject = questProgressByInvestor.find(
      (aQuestProgress) => aQuestProgress.loyaltyProjectId === loyaltyProject.id,
    );

    return getBaseProjectInfo(loyaltyProject, questProgressByInvestorProject);
  });

  let dashboardProjects = defaultSortingProjects(dashboardProjectsSource);

  if (filterOptions) {
    if (filterOptions.trending.length)
      dashboardProjects = await filterTrendingProjects(dashboardProjects, filterOptions.trending);
    if (filterOptions.reward.length) dashboardProjects = filterRewardsProjects(dashboardProjects, filterOptions.reward);
    if (filterOptions.status.length) dashboardProjects = filterStatusProjects(dashboardProjects, filterOptions.status);
  }

  const paginationIndex = page <= 1 ? 0 : (page - 1) * 9;

  let resultLoyaltyProjects = dashboardProjects.slice(paginationIndex, paginationIndex + 9);

  if (resultLoyaltyProjects.length === 0) resultLoyaltyProjects = dashboardProjects.slice(-9);

  return {
    loyaltyProjects: resultLoyaltyProjects,
    isShowMore: dashboardProjects.length - paginationIndex - 9 > 0,
    projectsTitle: loyaltyProjects.filter((aProject) => aProject.title).map((aProject) => aProject.title),
    searchCount: searchTitle ? dashboardProjects.length : null,
  };
};

export const getLoyaltyProject = async (
  linkTitle: LoyaltyProject['linkTitle'],
  investorId: number | undefined,
  language: string | undefined,
) => {
  const $log = log.child({ traceId: correlator.getId(), method: 'getLoyaltyProject' });
  $log.trace({ props: { linkTitle } }, 'getLoyaltyProject');

  try {
    const loyaltyProject = await loyaltyProjectModel.getByLinkTitle(linkTitle);
    if (!loyaltyProject) throw new Error(`project doesn't exist`);

    loyaltyProject.projectDescription = await getLocalization(
      loyaltyProject.localizationId,
      language,
      'projectDescription',
    ).then((data) => {
      if (data != null && data != undefined) {
        return data;
      } else {
        return loyaltyProject.projectDescription;
      }
    });
    const actualLoyaltyTasks = getActiveLoyaltyTask(loyaltyProject.loyaltyTasks);

    const investor = await investorModel.getByInvestorId(investorId);

    const projectInvestorInfo = await generateInvestorInfo(loyaltyProject, investor?.id);

    if (!investor)
      return {
        ...getBaseProjectInfo(loyaltyProject),
        claimingStartAt: loyaltyProject.claimingStartAt,
        claimingEndAt: loyaltyProject.claimingEndAt,
        shortDescription:
          (await getLocalization(loyaltyProject.localizationId, language, 'shortDescription')) ||
          loyaltyProject.shortDescription,
        projectDescription:
          (await getLocalization(loyaltyProject.localizationId, language, 'projectDescription')) ||
          loyaltyProject.projectDescription,
        socialDescription: loyaltyProject.socialDescription,
        tasks: calculateProjectTasksCount(actualLoyaltyTasks, undefined),
        loyaltyTasks: await mappingLoyaltyTasks(actualLoyaltyTasks, undefined, undefined),
        projectInvestorInfo,
      };

    const questProgressByInvestor = await questProgressModel.getByInvestorIdAndProjectIdWithRelations(
      investor.id,
      loyaltyProject.id,
      ['questCompletedTasks', 'questCompletedFulfilledTasks', 'suggestions', 'questCompletedTwitterUnlimitedTasks'],
    );

    const loyaltyTasks = await mappingLoyaltyTasks(actualLoyaltyTasks, questProgressByInvestor, investor?.id, language);

    const response: GetLoyaltyProject = {
      ...getBaseProjectInfo(loyaltyProject, questProgressByInvestor),
      claimingStartAt: loyaltyProject.claimingStartAt,
      claimingEndAt: loyaltyProject.claimingEndAt,
      shortDescription:
        (await getLocalization(loyaltyProject.localizationId, language, 'shortDescription')) ||
        loyaltyProject.shortDescription,
      projectDescription:
        (await getLocalization(loyaltyProject.localizationId, language, 'projectDescription')) ||
        loyaltyProject.projectDescription,
      socialDescription: loyaltyProject.socialDescription,
      loyaltyTasks,
      projectInvestorInfo,
    };

    return response;
  } catch (e) {
    log.error(e, 'ERROR');
    return null;
  }
};

function getBaseProjectInfo(
  loyaltyProject: LoyaltyProject,
  questProgressByInvestorProject?: QuestProgress | undefined,
) {
  const partnerProjects: PartnerProject[] = [];

  const allTasksDoneStatus = calculateProjectTasksCount(
    loyaltyProject.loyaltyTasks || [],
    questProgressByInvestorProject,
  );

  loyaltyProject.partnerProjects.forEach((partnerProject) => {
    partnerProjects.push({
      logo: generateS3Path(partnerProject.logo),
      verificationIcon: partnerProject.verificationIcon,
      name: partnerProject.name,
    });
  });

  const project = {
    id: loyaltyProject.id,
    linkTitle: loyaltyProject.linkTitle,
    title: loyaltyProject.title,
    name: loyaltyProject.projectName,
    startAt: loyaltyProject.startAt,
    endAt: loyaltyProject.endAt,
    sortOrder: loyaltyProject.sortOrder,
    status: defineProjectStatus(loyaltyProject, allTasksDoneStatus),
    rewards: getProjectRewards(loyaltyProject),
    partnerProjects: partnerProjects,
  };

  return project;
}

function defineProjectStatus(
  loyaltyProject: LoyaltyProject,
  allTasksDoneStatus: { total: number; done: number },
): LoyaltyProjectStatuses {
  const now = new Date(Date.now());
  let status: LoyaltyProjectStatuses = LoyaltyProjectStatuses.Soon;
  if (loyaltyProject.startAt == null || loyaltyProject.startAt > now) {
    status = LoyaltyProjectStatuses.Soon;
  } else if (loyaltyProject.endAt <= now) {
    status = LoyaltyProjectStatuses.Expired;
  } else if (loyaltyProject.startAt <= now && now <= loyaltyProject.endAt && allTasksDoneStatus.done > 0) {
    status = LoyaltyProjectStatuses.Participating;
  } else if (loyaltyProject.startAt <= now && now <= loyaltyProject.endAt && allTasksDoneStatus.done === 0) {
    status = LoyaltyProjectStatuses.Active;
  }
  return status;
}

function calculateProjectTasksCount(actualLoyaltyTasks: LoyaltyTask[], questProgress: QuestProgress | undefined) {
  const countOfCompletedTasks = calculateCountOfCompletedTasks(questProgress);

  return {
    total: actualLoyaltyTasks.length,
    done: countOfCompletedTasks,
  };
}

export function calculateTotalCountOfCompletedTasks(questProgresses: QuestProgress[]) {
  return questProgresses.reduce((prevVal, process) => {
    return prevVal + calculateCountOfCompletedTasks(process);
  }, 0);
}

export function calculateCountOfCompletedTasks(questProgress: QuestProgress | undefined) {
  return (
    (questProgress?.questCompletedTasks?.length || 0) +
    (questProgress?.questCompletedFulfilledTasks?.length || 0) +
    (questProgress?.questCompletedTwitterUnlimitedTasks?.length || 0)
  );
}

export async function mappingLoyaltyTasks(
  actualLoyaltyTasks: LoyaltyTask[],
  questProgressByInvestor: QuestProgress | undefined,
  investorId?: number,
  language?: string,
): Promise<LoyaltyTaskDashboard[]> {
  return Promise.all(
    actualLoyaltyTasks.map(async (aTask) => {
      return {
        id: aTask.id,
        title: aTask.title,
        points: aTask.points,
        startAt: aTask.startAt,
        endAt: aTask.endAt,
        type: aTask.type,
        isOnboardingTask: isOnboardingTask(aTask),
        body: await getTasksBody(aTask, investorId, questProgressByInvestor, language),
        status: getStatus(aTask, questProgressByInvestor),
      };
    }),
  );
}

async function generateInvestorInfo(
  loyaltyProject: LoyaltyProject,
  investorId: number | undefined,
): Promise<StickyMenuInvestorInfo> {
  const scoreboardInfo = await getLoyaltyProjectsScoreboardByProject(loyaltyProject, investorId);

  const loyaltyProjectTokensEarnRules = await loyaltyProjectTokensEarnRuleModel.getAll();

  const rewardsTable: RewardTable[] = getRewardsTable(loyaltyProject.rewards);

  const curentPrizePool = getRewardsCurrentPizePool(
    loyaltyProject,
    scoreboardInfo.userInfo?.place || 0,
    loyaltyProjectTokensEarnRules,
  );

  const nextPrizePool = getRewardsNextPrizePool(loyaltyProject, scoreboardInfo, loyaltyProjectTokensEarnRules);

  let alreadyClaimed;
  if (investorId) {
    const tokenStorage = await tokensStorageModel.getByInvestorId(investorId);

    alreadyClaimed = await isClaimed(tokenStorage.id, loyaltyProject.id);
  }

  const resounse: StickyMenuInvestorInfo = {
    scoreboard: scoreboardInfo.scoreboard,
    rewardsTable,
    place: scoreboardInfo.userInfo?.place || 0,
    earnedPoints: scoreboardInfo.userInfo?.earnedPoints || 0,
    curentPrizePool,
    nextPrizePool,
    isClaimed: alreadyClaimed || undefined,
  };

  return resounse;
}

function getStatus(task: LoyaltyTask, questProgressByInvestor: QuestProgress | undefined) {
  const NOW = new Date();

  const completedTask = getCompletedTaskFromQuestProgress(task, questProgressByInvestor);

  if (task.type === LoyaltyTaskType.MultipleSuggestion) {
    if (!completedTask && task.endAt && NOW > new Date(task.endAt)) return LoyaltyTaskStatus.Expired;
    return LoyaltyTaskStatus.MultipleDone;
  }

  if (completedTask) {
    if ('unlimitedEndAt' in completedTask && completedTask.unlimitedEndAt) {
      if (NOW > new Date(completedTask.unlimitedEndAt)) return LoyaltyTaskStatus.Done;
      return LoyaltyTaskStatus.AdditionalProgram;
    }
    return LoyaltyTaskStatus.Done;
  }

  if (task.endAt && NOW > new Date(task.endAt)) return LoyaltyTaskStatus.Expired;

  return LoyaltyTaskStatus.Active;
}

function getProjectRewards(loyaltyProject) {
  const rewards: Rewards = {
    tokens: [],
  };

  if (loyaltyProject.tokensAmount > 0) {
    rewards.tokens.push({ symbol: constants.defaultAQtoken.symbol, amount: loyaltyProject.tokensAmount, logo: null });
  }

  loyaltyProject.rewards.forEach((reward) => {
    if (reward.whitelisting === true) {
      rewards.whitelisting = true;
    }

    reward.tokenAmountRewards.forEach((tokenAmountReward) => {
      const tokenIndex = rewards.tokens.findIndex((token) => token.symbol === tokenAmountReward.token.symbol);
      if (tokenIndex != -1) {
        rewards.tokens[tokenIndex].amount += tokenAmountReward.amount * (reward.endPlace - reward.startPlace + 1);
      } else {
        rewards.tokens.push({
          symbol: tokenAmountReward.token.symbol,
          amount: tokenAmountReward.amount * (reward.endPlace - reward.startPlace + 1),
          logo: tokenAmountReward.token.logo || null,
        });
      }
    });
  });
  return rewards;
}

function getRewardsTable(rewards: Reward[]): RewardTable[] {
  const rewardTable: RewardTable[] = [];
  rewards
    .sort((a, b) => a.startPlace - b.startPlace)
    .forEach((reward) => {
      let place;
      if (reward.startPlace === reward.endPlace) {
        place = `${reward.startPlace}`;
      } else {
        place = `${reward.startPlace}-${reward.endPlace}`;
      }
      let placeRewards = '';

      if (reward.tokenAmountRewards) {
        placeRewards = reward.tokenAmountRewards.map((v) => `${v.amount}${v.token.symbol}`).join(' + ');
      }

      if (reward.whitelisting) {
        placeRewards += ' + WL';
      }

      rewardTable.push({ place, placeRewards });
    });
  return rewardTable;
}

function getRewardsNextPrizePool(
  loyaltyProject: LoyaltyProject,
  socreboardInfo: LoyaltyProjectsScoreboardResponse,
  loyaltyProjectTokensEarnRules: LoyaltyProjectTokensEarnRule[],
): NextPrizePool | undefined {
  let nextPrizePool;
  console.log('socreboardInfo.userInfo?', socreboardInfo.userInfo);
  if (socreboardInfo.userInfo && socreboardInfo.userInfo?.place && socreboardInfo.userInfo?.place > 1) {
    const currentPlace = socreboardInfo.userInfo?.place || 0;
    const currentRewardIndex = loyaltyProject.rewards.findIndex(
      (reward) => reward.startPlace <= currentPlace && reward.endPlace >= currentPlace,
    );
    console.log('loyaltyProject.rewards', loyaltyProject.rewards);
    console.log('currentRewardIndex', currentRewardIndex);
    const stringRewardsArray: string[] = [];
    if (currentRewardIndex > 0) {
      const nextReward = loyaltyProject.rewards[currentRewardIndex - 1];

      const nextRawardInvestor = socreboardInfo.scoreboard.find((socreboardFied) => {
        socreboardFied.place === nextReward.endPlace;
      });
      if (nextRawardInvestor) {
        console.log('nextRawardInvestor', nextRawardInvestor);
        console.log('nextReward', nextReward);
        if (nextReward) {
          nextReward.tokenAmountRewards.forEach((tokenAmountReward) => {
            const tokenIndex = nextPrizePool.tokens.findIndex(
              (token) => token.symbol === tokenAmountReward.token.symbol,
            );
            if (tokenIndex === -1) {
              stringRewardsArray.push(`${tokenAmountReward.amount} ${tokenAmountReward.token.symbol}`);
            }
            if (nextReward.whitelisting) {
              nextPrizePool.whitelisting = true;
              stringRewardsArray.push(`WL`);
            }
          });
        }

        const aqAmount = getAQTokenRewardByPlace(
          loyaltyProjectTokensEarnRules,
          nextReward.endPlace,
          loyaltyProject.tokensAmount,
        );
        stringRewardsArray.push(`${aqAmount} ${constants.defaultAQtoken.symbol}`);

        nextPrizePool = {
          pointsToNextLevel: nextRawardInvestor?.earnedPoints - socreboardInfo.userInfo?.earnedPoints + 1 + ' pnts',
          rewards: stringRewardsArray.join(' | '),
        };
      }
    }
  }
  return nextPrizePool;
}

function getRewardsCurrentPizePool(
  loyaltyProject: LoyaltyProject,
  currentPlace: number,
  loyaltyProjectTokensEarnRules: LoyaltyProjectTokensEarnRule[],
): Rewards {
  const initRewardPool: Rewards = {
    tokens: [],
  };

  const projectEnded = loyaltyProject.endAt < new Date(Date.now());

  if (loyaltyProject.rewards.length > 0) {
    loyaltyProject.rewards.forEach((reward) => {
      if (!projectEnded && reward.whitelisting) {
        initRewardPool.whitelisting = true;
      }
      reward.tokenAmountRewards.forEach((tokenAmountReward) => {
        const tokenIndex = initRewardPool.tokens.findIndex((token) => token.symbol === tokenAmountReward.token.symbol);
        if (tokenIndex === -1) {
          initRewardPool.tokens.push({
            symbol: tokenAmountReward.token.symbol,
            amount: 0,
            logo: tokenAmountReward.token.logo || null,
          });
        }
      });
    });
  }
  const currentReward = loyaltyProject.rewards.find(
    (reward) => reward.startPlace <= currentPlace && reward.endPlace >= currentPlace,
  );
  if (currentReward) {
    currentReward.tokenAmountRewards.forEach((tokenAmountReward) => {
      const tokenIndex = initRewardPool.tokens.findIndex((token) => token.symbol === tokenAmountReward.token.symbol);
      if (tokenIndex != -1) {
        initRewardPool.tokens[tokenIndex].amount = tokenAmountReward.amount;
      }
    });
  }

  const aqAmount = getAQTokenRewardByPlace(loyaltyProjectTokensEarnRules, currentPlace, loyaltyProject.tokensAmount);
  initRewardPool.tokens.push({ symbol: constants.defaultAQtoken.symbol, amount: aqAmount, logo: null });

  return initRewardPool;
}

const defaultSortingProjects = (dashboardProjectsSource: GetLoyaltyProjectShort[]) => {
  const activeDashboardProjects = dashboardProjectsSource
    .filter(
      (aProject) =>
        aProject.status === LoyaltyProjectStatuses.Active || aProject.status === LoyaltyProjectStatuses.Participating,
    )
    .sort((projectA, projectB) => {
      let projectADiff = 0;
      let projectBDiff = 0;
      if (projectA.endAt && projectA.startAt) {
        projectADiff = projectA.endAt.getTime() - Date.now();
      }
      if (projectB.endAt && projectB.startAt) {
        projectBDiff = projectB.endAt.getTime() - Date.now();
      }

      return projectADiff - projectBDiff;
    });

  const soonWithDatesDashboardProjects = dashboardProjectsSource
    .filter((aProject) => aProject.startAt && aProject.status === LoyaltyProjectStatuses.Soon)
    .sort((projectA, projectB) => {
      return (projectA.startAt?.getTime() || 0) - (projectB.startAt?.getTime() || 0);
    });
  const soonWithOutDatesDashboardProjects = dashboardProjectsSource
    .filter((aProject) => !aProject.startAt && aProject.status === LoyaltyProjectStatuses.Soon)
    .sort((projectA, projectB) => {
      return projectA.id - projectB.id;
    });

  const expiredDashboardProjects = dashboardProjectsSource
    .filter((aProject) => aProject.status === LoyaltyProjectStatuses.Expired)
    .sort((projectA, projectB) => {
      return (projectB.endAt?.getTime() || 0) - (projectA.endAt?.getTime() || 0);
    });

  const orderedDashboardProjects = [
    ...activeDashboardProjects,
    ...soonWithDatesDashboardProjects,
    ...soonWithOutDatesDashboardProjects,
    ...expiredDashboardProjects,
  ];

  orderedDashboardProjects.sort((projectA, projectB) => {
    if(projectA.sortOrder === null && projectB.sortOrder !== null) {
      return 1
    } else if(projectA.sortOrder !== null && projectB.sortOrder === null) {
      return -1
    } else if(typeof projectA.sortOrder === 'number' && typeof projectB.sortOrder === 'number') {
      return projectA.sortOrder - projectB.sortOrder;
    } else {
      return 0;
    } 
  });

  return orderedDashboardProjects;
};
