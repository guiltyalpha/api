import { logger } from '../../../shared/logger';
import * as correlator from 'correlation-id';
import { generateS3Path } from '../generateS3Path';

import { constants } from '../../../shared/constants';

import {
  loyaltyProjectModel,
  investorModel,
  questProgressModel,
  loyaltyProjectTokensEarnRuleModel,
} from '../../../db/models';
import { LoyaltyProject, LoyaltyTask, QuestProgress, Reward, LoyaltyProjectTokensEarnRule } from '../../../db/entity';

import { getActiveLoyaltyTask, getTasksBody } from './loyaltyTask';
import { getLoyaltyProjectsScoreboardByProject } from './loyaltyProjectScoreboard';
import { getAQTokenRewardByPlace } from './loyaltyProjectTokensEarnRuleModel';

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
  NextPrizePool,
  LoyaltyProjectsScoreboardResponse,
} from '../../../shared/types/interfaces/loyalty';

import { getCompletedTaskFromQuestProgress } from './loyaltyProjectProgress';
const log = logger(__filename);

export const getLoyaltyProjects = async (investorId: number | undefined): Promise<GetLoyaltyProjectShort[]> => {
  const $log = log.child({ traceId: correlator.getId(), method: 'getLoyaltyProjects' });
  $log.trace('getLoyaltyProjects');

  const response: GetLoyaltyProjectShort[] = [];
  const loyaltyProjects = await loyaltyProjectModel.getAllFull();

  const investor = await investorModel.getByInvestorId(investorId);

  const questProgressByInvestor = investor
    ? await questProgressModel.getByInvestorIdWithRelations(investor.id, [
        'questCompletedTasks',
        'questCompletedFulfilledTasks',
        'suggestions',
        'questCompletedTwitterUnlimitedTasks',
      ])
    : [];

  loyaltyProjects.forEach((loyaltyProject) => {
    const questProgressByInvestorProject = questProgressByInvestor.find(
      (aQuestProgress) => aQuestProgress.loyaltyProjectId === loyaltyProject.id,
    );

    const dashboardProject = getBaseProjectInfo(loyaltyProject, questProgressByInvestorProject);

    response.push(dashboardProject);
  });
  return response;
};

export const getLoyaltyProject = async (linkTitle: LoyaltyProject['linkTitle'], investorId: number | undefined) => {
  const $log = log.child({ traceId: correlator.getId(), method: 'getLoyaltyProject' });
  $log.trace({ props: { linkTitle } }, 'getLoyaltyProject');

  try {
    const loyaltyProject = await loyaltyProjectModel.getByLinkTitle(linkTitle);
    if (!loyaltyProject) throw new Error(`project doesn't exist`);
    const actualLoyaltyTasks = getActiveLoyaltyTask(loyaltyProject.loyaltyTasks);

    const investor = await investorModel.getByInvestorId(investorId);

    const projectInvestorInfo = await generateInvestorInfo(loyaltyProject, investor?.id);

    if (!investor)
      return {
        ...getBaseProjectInfo(loyaltyProject),
        claimingStartAt: loyaltyProject.claimingStartAt,
        claimingEndAt: loyaltyProject.claimingEndAt,
        shortDescription: loyaltyProject.shortDescription,
        projectDescription: loyaltyProject.projectDescription,
        tasks: calculateProjectTasksCount(actualLoyaltyTasks, undefined),
        loyaltyTasks: await mappingLoyaltyTasks(actualLoyaltyTasks, undefined, undefined),
        projectInvestorInfo,
      };

    const questProgressByInvestor = await questProgressModel.getByInvestorIdAndProjectIdWithRelations(
      investor.id,
      loyaltyProject.id,
      ['questCompletedTasks', 'questCompletedFulfilledTasks', 'suggestions', 'questCompletedTwitterUnlimitedTasks'],
    );

    const response: GetLoyaltyProject = {
      ...getBaseProjectInfo(loyaltyProject, questProgressByInvestor),
      claimingStartAt: loyaltyProject.claimingStartAt,
      claimingEndAt: loyaltyProject.claimingEndAt,
      projectDescription: loyaltyProject.projectDescription,
      loyaltyTasks: await mappingLoyaltyTasks(actualLoyaltyTasks, investor?.id, questProgressByInvestor),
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

function defineProjectStatus(loyaltyProject: LoyaltyProject, allTasksDoneStatus): LoyaltyProjectStatuses {
  const now = new Date(Date.now());
  let status: LoyaltyProjectStatuses = LoyaltyProjectStatuses.Soon;
  if (loyaltyProject.startAt == null || loyaltyProject.startAt > now) {
    status = LoyaltyProjectStatuses.Soon;
  } else if (loyaltyProject.endAt <= now && allTasksDoneStatus.total == allTasksDoneStatus.done) {
    status = LoyaltyProjectStatuses.Done;
  } else if (loyaltyProject.endAt <= now && !allTasksDoneStatus.total == allTasksDoneStatus.done) {
    status = LoyaltyProjectStatuses.Expired;
  } else if (loyaltyProject.startAt <= now && now <= loyaltyProject.endAt && allTasksDoneStatus.length > 0) {
    status = LoyaltyProjectStatuses.Participating;
  } else if (loyaltyProject.startAt <= now && now <= loyaltyProject.endAt && allTasksDoneStatus.length === 0) {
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

async function mappingLoyaltyTasks(
  actualLoyaltyTasks: LoyaltyTask[],
  investorId: number | undefined,
  questProgressByInvestor: QuestProgress | undefined,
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
        body: await getTasksBody(aTask, investorId, questProgressByInvestor),
        status: getStatus(aTask, questProgressByInvestor),
      };
    }),
  );
}

async function generateInvestorInfo(
  loyaltyProject: LoyaltyProject,
  investorId: number | undefined,
): Promise<StickyMenuInvestorInfo> {
  const socreboardInfo = await getLoyaltyProjectsScoreboardByProject(loyaltyProject, investorId);

  const loyaltyProjectTokensEarnRules = await loyaltyProjectTokensEarnRuleModel.getAll();

  const rewardsTable: RewardTable[] = getRewardsTable(loyaltyProject.rewards);

  const curentPrizePool = getRewardsCurrentPizePool(
    loyaltyProject,
    socreboardInfo.userInfo?.place || 0,
    loyaltyProjectTokensEarnRules,
  );

  const nextPrizePool = getRewardsNextPrizePool(loyaltyProject, socreboardInfo, loyaltyProjectTokensEarnRules);

  const resounse: StickyMenuInvestorInfo = {
    socreboard: socreboardInfo.scoreboard,
    rewardsTable,
    place: socreboardInfo.userInfo?.place || 0,
    earnedPoints: socreboardInfo.userInfo?.earnedPoints || 0,
    curentPrizePool,
    nextPrizePool,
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
    rewards.tokens.push({ symbol: constants.defaultAQtoken.symbol, amount: loyaltyProject.tokensAmount });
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

function getRewardsNextPrizePool(
  loyaltyProject: LoyaltyProject,
  socreboardInfo: LoyaltyProjectsScoreboardResponse,
  loyaltyProjectTokensEarnRules: LoyaltyProjectTokensEarnRule[],
): NextPrizePool | undefined {
  let nextPrizePool;
  if (socreboardInfo.userInfo && socreboardInfo.userInfo?.place && socreboardInfo.userInfo?.place > 1) {
    const currentPlace = socreboardInfo.userInfo?.place || 0;
    const currentRewardIndex = loyaltyProject.rewards.findIndex(
      (reward) => reward.startPlace <= currentPlace && reward.endPlace >= currentPlace,
    );
    if (currentRewardIndex > 0) {
      const nextReward = loyaltyProject.rewards[currentRewardIndex - 1];

      const nextRawardInvestor = socreboardInfo.scoreboard.find((socreboardFied) => {
        socreboardFied.place === nextReward.endPlace;
      });

      if (nextRawardInvestor && nextReward) {
        const strinfRewardsArray: string[] = [];
        nextReward.tokenAmountRewards.forEach((tokenAmountReward) => {
          const tokenIndex = nextPrizePool.tokens.findIndex((token) => token.symbol === tokenAmountReward.token.symbol);
          if (tokenIndex === -1) {
            strinfRewardsArray.push(`${tokenAmountReward.amount} ${tokenAmountReward.token.symbol}`);
          }

          const aqAmount = getAQTokenRewardByPlace(
            loyaltyProjectTokensEarnRules,
            nextReward.endPlace,
            loyaltyProject.tokensAmount,
          );
          strinfRewardsArray.push(`${aqAmount} ${constants.defaultAQtoken.symbol}`);
          if (nextReward.whitelisting) {
            nextPrizePool.whitelisting = true;
            strinfRewardsArray.push(`WL`);
          }
        });
        nextPrizePool = {
          pointsToNextLevel: nextRawardInvestor?.earnedPoints - socreboardInfo.userInfo?.earnedPoints + ' pnts',
          rewards: strinfRewardsArray.join(' | '),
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
          initRewardPool.tokens.push({ symbol: tokenAmountReward.token.symbol, amount: 0 });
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
  initRewardPool.tokens.push({ symbol: constants.defaultAQtoken.symbol, amount: aqAmount });

  return initRewardPool;
}
