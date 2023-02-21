import { logger } from '../../../shared/logger';
import * as correlator from 'correlation-id';
import { generateS3Path } from '../generateS3Path';

import { constants } from '../../../shared/constants';
import { getLocalization } from '../localization';

import { loyaltyProjectModel, investorModel, questProgressModel } from '../../../db/models';
import { LoyaltyProject, LoyaltyTask, QuestProgress, Reward } from '../../../db/entity';

import { getActiveLoyaltyTask, getTasksBody, isOnboardingTask } from './loyaltyTask';
import { getLoyaltyProjectsScoreboardByProject } from './loyaltyProjectScoreboard';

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
} from '../../../shared/types/interfaces/loyalty';

import { getCompletedTaskFromQuestProgress } from './loyaltyProjectProgress';
import { filterRewardsProjects, filterStatusProjects, filterTrendingProjects } from './loyaltyProjectFilters';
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

  let dashboardProjects: GetLoyaltyProjectShort[] = (
    searchTitle
      ? loyaltyProjects.filter((aProject) => aProject.title.toLowerCase().includes(searchTitle.toLowerCase()))
      : loyaltyProjects
  ).map((loyaltyProject) => {
    const questProgressByInvestorProject = questProgressByInvestor.find(
      (aQuestProgress) => aQuestProgress.loyaltyProjectId === loyaltyProject.id,
    );

    return getBaseProjectInfo(loyaltyProject, questProgressByInvestorProject);
  });

  if (filterOptions) {
    if (filterOptions.trending.length)
      dashboardProjects = await filterTrendingProjects(dashboardProjects, filterOptions.trending);
    if (filterOptions.reward.length) dashboardProjects = filterRewardsProjects(dashboardProjects, filterOptions.reward);
    if (filterOptions.status.length) dashboardProjects = filterStatusProjects(dashboardProjects, filterOptions.status);
  }

  const paginationIndex = page === 1 ? 0 : (page - 1) * 9;

  return {
    loyaltyProjects: dashboardProjects.slice(paginationIndex, paginationIndex + 9),
    isShowMore: dashboardProjects.length - paginationIndex > paginationIndex + 9,
    projectsTitle: loyaltyProjects.filter((aProject) => aProject.title).map((aProject) => aProject.title),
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
        shortDescription: await getLocalization(loyaltyProject.localizationId, language, 'shortDescription').then(
          (data) => {
            if (data != null && data != undefined) {
              return data;
            } else {
              return loyaltyProject.shortDescription;
            }
          },
        ),
        projectDescription: await getLocalization(loyaltyProject.localizationId, language, 'projectDescription').then(
          (data) => {
            if (data != null && data != undefined) {
              return data;
            } else {
              return loyaltyProject.projectDescription;
            }
          },
        ),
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
      projectDescription:
        (await getLocalization(loyaltyProject.localizationId, language)) || loyaltyProject.projectDescription,
      // tasks: calculateProjectTasksCount(actualLoyaltyTasks, questProgressByInvestor),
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

  const rewardsTable: RewardTable[] = getRewardsTable(loyaltyProject.rewards);
  const projectEnded = loyaltyProject.endAt < new Date(Date.now());
  const curentPrizePool = getRewardsCurrentPizePool(
    loyaltyProject.rewards,
    scoreboardInfo.userInfo?.place,
    projectEnded,
  );

  const resounse: StickyMenuInvestorInfo = {
    scoreboard: scoreboardInfo.scoreboard,
    rewardsTable,
    place: scoreboardInfo.userInfo?.place || 0,
    earnedPoints: scoreboardInfo.userInfo?.earnedPoints || 0,
    curentPrizePool,
  };

  return resounse;
}

// function calculateTotalPoints(tasks: LoyaltyTask[] | undefined) {
//   return tasks?.reduce((previousValue, aTask) => previousValue + aTask.points, 0) || 0;
// }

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

// function getTasksTypes(tasks: LoyaltyTask[] | undefined): string[] {
//   let types;
//   if (tasks) {
//     types = [...new Set(tasks.map((item) => CommonLoyaltyTaskType[item.type]))];
//   }
//   return types || [];
// }

function getProjectRewards(loyaltyProject) {
  const rewards: Rewards = {
    tokens: [],
  };

  if (loyaltyProject.tokensAmount > 0) {
    rewards.tokens.push({ symbol: constants.defaultALtoken.symbol, amount: loyaltyProject.tokensAmount });
  }

  loyaltyProject.rewards.forEach((reward) => {
    if (reward.whitelisting === true) {
      rewards.whitelisting = true;
    }

    reward.tokenAmountRewards.forEach((tokenAmountReward) => {
      const tokenIndex = rewards.tokens.findIndex((token) => token.symbol === tokenAmountReward.token.symbol);
      if (tokenIndex != -1) {
        rewards.tokens[tokenIndex].amount += tokenAmountReward.amount;
      } else {
        rewards.tokens.push({ symbol: tokenAmountReward.token.symbol, amount: tokenAmountReward.amount });
      }
    });
  });
  return rewards;
}

function getRewardsTable(rewards: Reward[]): RewardTable[] {
  const rewardTable: RewardTable[] = [];
  rewards.forEach((reward) => {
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

function getRewardsCurrentPizePool(rewards: Reward[], currentPlace, projectrEnded: boolean): Rewards {
  const initRewardPool: Rewards = {
    tokens: [],
  };

  if (rewards.length > 0) {
    rewards.forEach((reward) => {
      if (!projectrEnded && reward.whitelisting) {
        initRewardPool.whitelisting = true;
      }
      reward.tokenAmountRewards.forEach((tokenAmountReward) => {
        const tokenIndex = initRewardPool.tokens.findIndex((token) => token.symbol === tokenAmountReward.token.symbol);
        if (tokenIndex === -1) {
          initRewardPool.tokens.push({ symbol: tokenAmountReward.token.symbol, amount: 0 });
        }
      });
    });
  }
  const currentReward = rewards.find((reward) => reward.startPlace <= currentPlace && reward.endPlace >= currentPlace);
  if (currentReward) {
    currentReward.tokenAmountRewards.forEach((tokenAmountReward) => {
      const tokenIndex = initRewardPool.tokens.findIndex((token) => token.symbol === tokenAmountReward.token.symbol);
      if (tokenIndex != -1) {
        initRewardPool.tokens[tokenIndex].amount = tokenAmountReward.amount;
      }
    });
  }
  return initRewardPool;
}
