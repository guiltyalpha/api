import { logger } from '../../../shared/logger';
import * as correlator from 'correlation-id';
import { generateS3Path } from '../generateS3Path';

import { constants } from '../../../shared/constants';
import { getLocalization } from '../../../shared/services/localization';

import {
  investorModel,
  loyaltyProjectModel,
  loyaltyProjectTokensEarnRuleModel,
  questProgressModel,
} from '../../../db/models';
import { LoyaltyProject, LoyaltyProjectTokensEarnRule, LoyaltyTask, QuestProgress, Reward } from '../../../db/entity';

import { getActiveLoyaltyTask, getTasksBody, isOnboardingTask } from './loyaltyTask';
import { getLoyaltyProjectsScoreboardByProject } from './loyaltyProjectScoreboard';
import { getAQTokenRewardByPlace } from './loyaltyProjectTokensEarnRuleModel';
import { tokensStorageModel } from '../../../db/models/tokensStorageModel';

import {
  GetLoyaltyProject,
  GetLoyaltyProjectShort,
  GetLoyaltyProjectsResponse,
  LoyaltyProjectCampaign,
  LoyaltyProjectFilterOptions,
  LoyaltyProjectsScoreboardResponse,
  LoyaltyProjectStatuses,
  LoyaltyTaskDashboard,
  LoyaltyTaskStatus,
  LoyaltyTaskType,
  NextPrizePool,
  PartnerProject,
  Rewards,
  RewardTable,
  StickyMenuInvestorInfo,
} from '../../../shared/types/interfaces/loyalty';

import { getCompletedTaskFromQuestProgress } from './loyaltyProjectProgress';
import {
  filterFeaturedProject,
  filterRewardsProjects,
  filterStatusProjects,
  filterCampaignProjects,
  filterVisibleProject,
} from './loyaltyProjectFilters';
import { isClaimed } from './loyaltyProjectClaim';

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
    if (filterOptions.all) dashboardProjects = filterVisibleProject(dashboardProjects, filterOptions.visible);
    else {
      if (filterOptions.campaign.length)
        dashboardProjects = await filterCampaignProjects(dashboardProjects, filterOptions.campaign);

      if (filterOptions.reward.length)
        dashboardProjects = filterRewardsProjects(dashboardProjects, filterOptions.reward);
      if (filterOptions.status.length)
        dashboardProjects = filterStatusProjects(dashboardProjects, filterOptions.status);
      if (filterOptions.featured) dashboardProjects = filterFeaturedProject(dashboardProjects, filterOptions.featured);
      if (filterOptions.visible) dashboardProjects = filterVisibleProject(dashboardProjects, filterOptions.visible);

      if (filterOptions.trending)
        dashboardProjects = await filterCampaignProjects(dashboardProjects, [LoyaltyProjectCampaign.Trending]);
    }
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

    const loyaltyTasks = await mappingLoyaltyTasks(actualLoyaltyTasks, questProgressByInvestor, investor?.id);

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
    visible: loyaltyProject.visible,
    featured: loyaltyProject.featured,
    preview_img: loyaltyProject.preview_img,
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

export function calculateActiveQuests(questProgresses: QuestProgress[]) {
  return questProgresses.reduce((prevVal, progress) => {
    const allTasksDoneStatus = calculateProjectTasksCount(progress.loyaltyProject.loyaltyTasks || [], progress);

    const projectStatus = defineProjectStatus(progress.loyaltyProject, allTasksDoneStatus);

    if (
      progress.loyaltyProject.loyaltyTasks?.length === allTasksDoneStatus.done ||
      projectStatus === LoyaltyProjectStatuses.Expired ||
      projectStatus === LoyaltyProjectStatuses.Soon
    ) {
      return prevVal;
    }
    return prevVal + 1;
  }, 0);
}

export function calculateTotalQuests(questProgresses: QuestProgress[]) {
  return questProgresses.length;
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
      const title = isOnboardingTask(aTask)
        ? await getLocalization(aTask.localizationId, language, 'title').then((data) => {
            if (data) return data;
            else return aTask.title;
          })
        : aTask.title;
      return {
        id: aTask.id,
        title: title,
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
  const scoreboardInfo = await getLoyaltyProjectsScoreboardByProject(loyaltyProject, investorId, {
    usePagination: false,
  });

  const loyaltyProjectTokensEarnRules = await loyaltyProjectTokensEarnRuleModel.getAll();

  let rewardsTable: RewardTable[];
  if (loyaltyProject.tokensAmount == 0) {
    rewardsTable = getRewardsTable(loyaltyProject.rewards);
  } else {
    rewardsTable = getRewardsTableWithAQ(
      loyaltyProject.rewards,
      loyaltyProjectTokensEarnRules,
      loyaltyProject.tokensAmount,
    );
  }

  const currentPrizePool = getRewardsCurrentPrizePool(
    loyaltyProject,
    scoreboardInfo.userInfo?.place || 0,
    loyaltyProjectTokensEarnRules,
  );

  const nextPrizePool = getRewardsNextPrizePool(rewardsTable, scoreboardInfo);

  let alreadyClaimed;
  if (investorId) {
    const tokenStorage = await tokensStorageModel.getByInvestorId(investorId);

    alreadyClaimed = await isClaimed(tokenStorage.id, loyaltyProject.id);
  }

  return {
    scoreboard: scoreboardInfo.scoreboard,
    rewardsTable,
    place: scoreboardInfo.userInfo?.place || 0,
    earnedPoints: scoreboardInfo.userInfo?.earnedPoints || 0,
    currentPrizePool,
    nextPrizePool,
    isClaimed: alreadyClaimed || undefined,
  };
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

function getRewardsTableWithAQ(
  rewards: Reward[],
  loyaltyProjectTokensEarnRules: LoyaltyProjectTokensEarnRule[],
  tokensAmount: number,
): RewardTable[] {
  const rewardsMap = new Map<number, string>();

  rewards.forEach((reward) => {
    const { startPlace, endPlace, tokenAmountRewards } = reward;
    let rewardsString = '';
    if (tokenAmountRewards) {
      rewardsString = tokenAmountRewards.map((t) => `${t.amount}${t.token.symbol}`).join(' + ');
    }
    if (reward.whitelisting) {
      if (rewardsString.length > 0) rewardsString += ' + WL';
      else rewardsString += 'WL';
    }

    for (let i = startPlace; i <= endPlace; i++) {
      rewardsMap.set(i, rewardsString);
    }
  });

  let rewardData: RewardTable[] = [];

  rewardsMap.forEach((placeRewards, place) => {
    rewardData.push({ place: place.toString(), placeRewards });
  });

  rewardData = addAQTokens(rewardData, tokensAmount, loyaltyProjectTokensEarnRules);
  rewardData = groupRewardByPlace(rewardData);
  return rewardData;
}

function addAQTokens(
  rewardData: RewardTable[],
  aqTokens: number,
  loyaltyProjectTokensEarnRules: LoyaltyProjectTokensEarnRule[],
): RewardTable[] {
  if (rewardData.length == 0) {
    for (let i = 1; i < loyaltyProjectTokensEarnRules[loyaltyProjectTokensEarnRules.length - 1].endPlace; i++) {
      const aqCount = getAQTokenRewardByPlace(loyaltyProjectTokensEarnRules, i, aqTokens);
      rewardData.push({ place: `${i}`, placeRewards: `${aqCount}${constants.defaultAQtoken.symbol}` });
    }
  } else {
    rewardData.forEach((reward) => {
      const aqCount = getAQTokenRewardByPlace(loyaltyProjectTokensEarnRules, parseInt(reward.place), aqTokens);
      if (aqCount > 0) {
        reward.placeRewards += ` + ${aqCount}${constants.defaultAQtoken.symbol}`;
      }
    });
    if (loyaltyProjectTokensEarnRules[loyaltyProjectTokensEarnRules.length - 1].endPlace > rewardData.length) {
      for (
        let i = rewardData.length;
        i < loyaltyProjectTokensEarnRules[loyaltyProjectTokensEarnRules.length - 1].endPlace;
        i++
      ) {
        const aqCount = getAQTokenRewardByPlace(loyaltyProjectTokensEarnRules, i + 1, aqTokens);
        rewardData.push({ place: `${i + 1}`, placeRewards: `${aqCount}${constants.defaultAQtoken.symbol}` });
      }
    }
  }

  return rewardData;
}

// function GroupRewardByPlace(rewards: RewardTable[]) RewardTable[] which groups elements with same placeRewards to one element in format place: startPace-endPlace,
// for example: [{place: 1, placeRewards: '1 AQ'}, {place: 2, placeRewards: '1 AQ'}, {place: 3, placeRewards: '1 AQ'}] => [{place: 1-3, placeRewards: '1 AQ'}]

function groupRewardByPlace(rewards: RewardTable[]): RewardTable[] {
  const groupedRewards: RewardTable[] = [];
  let startPlace = 0;
  let endPlace = 0;
  let placeRewards = '';
  rewards
    .sort((a, b) => parseInt(a.place) - parseInt(b.place))
    .forEach((reward) => {
      if (placeRewards === '') {
        startPlace = parseInt(reward.place);
        endPlace = parseInt(reward.place);
        placeRewards = reward.placeRewards;
      } else if (placeRewards === reward.placeRewards) {
        endPlace = parseInt(reward.place);
      } else {
        if (startPlace === endPlace) {
          groupedRewards.push({ place: `${startPlace}`, placeRewards });
        } else {
          groupedRewards.push({ place: `${startPlace}-${endPlace}`, placeRewards });
        }
        startPlace = parseInt(reward.place);
        endPlace = parseInt(reward.place);
        placeRewards = reward.placeRewards;
      }
    });
  groupedRewards.push({ place: `${startPlace}-${endPlace}`, placeRewards });
  return groupedRewards;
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
        if (placeRewards.length > 0) placeRewards += ' + WL';
        else placeRewards += 'WL';
      }

      rewardTable.push({ place, placeRewards });
    });
  return rewardTable;
}

function getRewardsNextPrizePool(
  rewardsTable: RewardTable[],
  scoreboardInfo: LoyaltyProjectsScoreboardResponse,
): NextPrizePool {
  const nextPrizePool: NextPrizePool = {
    pointsToNextLevel: '',
    rewards: '',
  };
  if (scoreboardInfo.userInfo && scoreboardInfo.userInfo?.place && scoreboardInfo.userInfo?.place > 1) {
    const currentPlace = scoreboardInfo.userInfo?.place || 0;
    const currentRewardIndex = rewardsTable.findIndex((reward) => {
      if (reward.place.includes('-'))
        return (
          parseInt(reward.place.split('-')[0]) <= currentPlace && parseInt(reward.place.split('-')[1]) >= currentPlace
        );
      else return parseInt(reward.place) === currentPlace;
    }, {});

    if (currentRewardIndex > -1) {
      const nextReward = rewardsTable[currentRewardIndex - 1];
      if (nextReward) {
        const pointsToNextLevel = scoreboardInfo.scoreboard.find((scoreboardField) => {
          if (nextReward.place.includes('-')) return scoreboardField.place === parseInt(nextReward.place.split('-')[1]);
          else return scoreboardField.place === parseInt(nextReward.place);
        });
        if (pointsToNextLevel) {
          nextPrizePool.pointsToNextLevel = `${
            pointsToNextLevel?.earnedPoints - scoreboardInfo.userInfo?.earnedPoints + 1
          }`;
          nextPrizePool.rewards = `${nextReward.placeRewards.replace(/\+/g, '|')}`;
        }
      }
    }
  }
  return nextPrizePool;
}

// function getRewardsNextPrizePool(
//   loyaltyProject: LoyaltyProject,
//   scoreboardInfo: LoyaltyProjectsScoreboardResponse,
//   loyaltyProjectTokensEarnRules: LoyaltyProjectTokensEarnRule[],
// ): NextPrizePool | undefined {
//   let nextPrizePool;
//   console.log('scoreboardInfo.userInfo?', scoreboardInfo.userInfo);
//   if (scoreboardInfo.userInfo && scoreboardInfo.userInfo?.place && scoreboardInfo.userInfo?.place > 1) {
//     const currentPlace = scoreboardInfo.userInfo?.place || 0;
//     const currentRewardIndex = loyaltyProject.rewards.findIndex(
//       (reward) => reward.startPlace <= currentPlace && reward.endPlace >= currentPlace,
//     );
//     console.log('loyaltyProject.rewards', loyaltyProject.rewards);
//     console.log('currentRewardIndex', currentRewardIndex);
//     const stringRewardsArray: string[] = [];
//
//     const nextReward =
//       currentRewardIndex > 0
//         ? loyaltyProject.rewards[currentRewardIndex - 1]
//         : loyaltyProject.rewards[loyaltyProject.rewards.length - 1];
//     if (nextReward) {
//       const nextRewardInvestor = scoreboardInfo.scoreboard.find((scoreboardField) => {
//         return scoreboardField.place === nextReward.endPlace;
//       });
//       if (nextRewardInvestor) {
//         nextReward.tokenAmountRewards.forEach((tokenAmountReward) => {
//           stringRewardsArray.push(`${tokenAmountReward.amount} ${tokenAmountReward.token.symbol}`);
//
//           if (nextReward.whitelisting) {
//             stringRewardsArray.push(`WL`);
//           }
//         });
//
//         const aqAmount = getAQTokenRewardByPlace(
//           loyaltyProjectTokensEarnRules,
//           nextReward.endPlace,
//           loyaltyProject.tokensAmount,
//         );
//         if (aqAmount > 0) {
//           stringRewardsArray.push(`${aqAmount} ${constants.defaultAQtoken.symbol}`);
//         }
//
//         nextPrizePool = {
//           pointsToNextLevel: `${(nextRewardInvestor?.earnedPoints - scoreboardInfo.userInfo?.earnedPoints + 1).toFixed(
//             2,
//           )} pnts`,
//           rewards: stringRewardsArray.join(' | '),
//         };
//       }
//     }
//   }
//   return nextPrizePool;
// }

function getRewardsCurrentPrizePool(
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
    if (currentReward.whitelisting) {
      initRewardPool.whitelisting = true;
    }
    currentReward.tokenAmountRewards.forEach((tokenAmountReward) => {
      const tokenIndex = initRewardPool.tokens.findIndex((token) => token.symbol === tokenAmountReward.token.symbol);
      if (tokenIndex != -1) {
        initRewardPool.tokens[tokenIndex].amount = tokenAmountReward.amount;
      }
    });
  }

  if (loyaltyProject.tokensAmount > 0) {
    const aqAmount = getAQTokenRewardByPlace(loyaltyProjectTokensEarnRules, currentPlace, loyaltyProject.tokensAmount);
    initRewardPool.tokens.push({ symbol: constants.defaultAQtoken.symbol, amount: aqAmount, logo: null });
  }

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
    if (projectA.sortOrder === null && projectB.sortOrder !== null) {
      return 1;
    } else if (projectA.sortOrder !== null && projectB.sortOrder === null) {
      return -1;
    } else if (typeof projectA.sortOrder === 'number' && typeof projectB.sortOrder === 'number') {
      return projectA.sortOrder - projectB.sortOrder;
    } else {
      return 0;
    }
  });

  return orderedDashboardProjects;
};
