import { logger } from '../logger';
import * as correlator from 'correlation-id';
import { generateS3Path } from '../generateS3Path';

import { constants } from '../../config/constants';
import { getLocalization } from '../localization';

import { loyaltyProjectModel, partnerProjectModel } from '../../../db/models';
import {
  LoyaltyProject,
  LoyaltyProjectTokensEarnRule,
  LoyaltyReward,
  LoyaltyTask,
  TaskProgress,
  Token,
} from '../../../db/entity';

import { getTasksBody, isOnboardingTask } from './loyaltyTask';
import { getAQTokenRewardByPlace } from './loyaltyProjectTokensEarnRuleModel';
import { tokensStorageModel } from '../../../db/models/tokensStorageModel';
import {
  GetLoyaltyProjectsResponse,
  LoyaltyProjectFilterOptions,
  LoyaltyProjectScoreboardReward,
  LoyaltyProjectStatuses,
  LoyaltyTaskDashboard,
  LoyaltyTaskStatus,
  LoyaltyTaskType,
  PartnerProject,
  Rewards,
  RewardTable,
  RewardToken,
  StickyMenuInvestorInfo,
  StickyMenuInvestorInfoLuckDraw,
} from '../../../db/types/interfaces/loyalty';

import { isClaimed } from './loyaltyProjectClaim';
import { trendingLoyaltyProjectsModel } from '../../../db/models/tradingLoyaltyProjectsModel';
import { taskProgressModel } from '../../../db/models/taskProgressModel';
import { DailyTaskBody, DailyTaskProgressBody, QuizLoyaltyTaskBody } from '../../../db/types/interfaces/loyalty/tasks';
import {
  CreateLoyaltyProjectDto,
  UpdateLoyaltyProjectDto,
} from '../../../db/types/interfaces/loyalty/LoyaltyProjectDto';
import { getConfig } from '../../config';
import { checkPartnerProjectOwnership } from './partnerProject';
import { LoyaltyProjectBody, QuestType, TokenType } from '../../../db/types/interfaces/loyalty';
import { getUserLuckyDrawInfo } from './luckyDraw.service';
import { QuizProgressBody } from '../../../db/types/interfaces/taskProgress/quiz.types';
import { MoreThan } from 'typeorm';
import { loyaltyTaskModel } from '../../../db/models/loyaltyTaskModel';
import { loyaltyRewardModel } from '../../../db/models/loyaltyRewardModel';
import { luckyDrawProgressModel } from '../../../db/models/luckyDrawProgress.model';
import { fixNumber } from '../../helpers/common.utils';
import { NotFoundError, NotFoundErrorKeys } from '../../errors/NotFoundError';

const log = logger(__filename);

const dataToLoyaltyProject = async (data: CreateLoyaltyProjectDto, partnerProjectId?: number) => {
  const project = new LoyaltyProject();
  const config = getConfig();

  project.projectName = data.projectName;
  project.title = data.projectName;
  project.projectDescription = data.projectDescription;
  project.shortDescription = data.shortDescription;
  project.socialDescription = data.socialDescription;
  project.linkTitle = data.linkTitle;
  project.startAt = data.startAt;
  project.endAt = data.endAt;
  project.visible = false;
  project.preview_img = data.previewImage || config.DEFAULT_LOYALTY_PROJECT_PREVIEW_IMAGE;
  project.projectType = data.projectType ?? QuestType.Scoreboard;

  if (partnerProjectId) {
    project.partnerProjects = await partnerProjectModel.getByIds([partnerProjectId]);
  }

  return project;
};

export const createLoyaltyProject = async (data: CreateLoyaltyProjectDto, partnerProjectId: number) => {
  const $log = log.child({ traceId: correlator.getId(), method: 'createLoyaltyProject' });
  $log.trace({ props: { data, partnerProjectId } }, 'createLoyaltyProject');

  const loyaltyProject = await dataToLoyaltyProject(data, partnerProjectId);
  const savedProject = await loyaltyProjectModel.create(loyaltyProject);

  const rewards = await loyaltyRewardModel.getAllByProjectId(loyaltyProject.id);
  const fullRewards: Array<LoyaltyReward & { tokenType?: TokenType }> = [];

  for (let i = 0; i < rewards.length; i++) {
    const reward: LoyaltyReward & { tokenType?: TokenType } = rewards[i];
    reward.tokenType = reward.token.type;
    fullRewards.push(reward);
  }

  return {
    ...(await getBaseProjectInfo(await loyaltyProjectModel.getByLinkTitle(savedProject.linkTitle))),
    shortDescription: savedProject.shortDescription,
    projectDescription: savedProject.projectDescription,
    loyaltyTasks: savedProject.loyaltyTasks,
    fullRewards,
  };
};

export const updateLoyaltyProject = async (data: UpdateLoyaltyProjectDto, linkTitle: string) => {
  const $log = log.child({ traceId: correlator.getId(), method: 'updateLoyaltyProject' });
  $log.trace({ props: { data, linkTitle } }, 'updateLoyaltyProject');

  const config = getConfig();

  const loyaltyProject = await loyaltyProjectModel.getByLinkTitle(linkTitle);

  if (!loyaltyProject) throw new NotFoundError(NotFoundErrorKeys.NotFound, 'Project does not exist');

  const newBody: LoyaltyProjectBody = {
    ...loyaltyProject.body,
  };

  const updatedProject = {
    ...loyaltyProject,
    ...data,
    title: data.projectName || loyaltyProject.title || loyaltyProject.projectName,
    body: newBody,
  } as LoyaltyProject;

  updatedProject.preview_img =
    data.previewImage || loyaltyProject.preview_img || config.DEFAULT_LOYALTY_PROJECT_PREVIEW_IMAGE;

  await loyaltyProjectModel.update(updatedProject);

  const savedProject = await loyaltyProjectModel.getByLinkTitle(linkTitle);

  const rewards = await loyaltyRewardModel.getAllByProjectId(loyaltyProject.id);
  const fullRewards: Array<LoyaltyReward & { tokenType?: TokenType }> = [];

  for (let i = 0; i < rewards.length; i++) {
    const reward: LoyaltyReward & { tokenType?: TokenType } = rewards[i];
    reward.tokenType = reward.token.type;
    fullRewards.push(reward);
  }

  return {
    ...(await getBaseProjectInfo(savedProject)),
    shortDescription: savedProject.shortDescription,
    projectDescription: savedProject.projectDescription,
    loyaltyTasks: savedProject.loyaltyTasks,
    fullRewards,
  };
};

export const checkLoyaltyProjectExistsByLinkTitle = async (loyaltyProjectLinkTitle: string) => {
  const loyaltyProject = await loyaltyProjectModel.getByLinkTitle(loyaltyProjectLinkTitle);
  if (!loyaltyProject) throw new NotFoundError(NotFoundErrorKeys.NotFound, 'Project does not exist');

  return loyaltyProject;
};

export const checkLoyaltyProjectExistsById = async (loyaltyProjectId: number) => {
  const loyaltyProject = await loyaltyProjectModel.getById(loyaltyProjectId);
  if (!loyaltyProject) throw new NotFoundError(NotFoundErrorKeys.NotFound, 'Project does not exist');

  return loyaltyProject;
};

export const checkLoyaltyProjectOwnership = async ({
  investorId,
  loyaltyProjectLinkTitle,
  loyaltyProjectId,
}: {
  investorId: number;
  loyaltyProjectLinkTitle?: string;
  loyaltyProjectId?: number;
}) => {
  if (!loyaltyProjectLinkTitle && !loyaltyProjectId)
    throw new NotFoundError(NotFoundErrorKeys.NotFound, 'Project does not exist');

  let loyaltyProject: LoyaltyProject | undefined;

  if (loyaltyProjectLinkTitle) {
    loyaltyProject = await checkLoyaltyProjectExistsByLinkTitle(loyaltyProjectLinkTitle);
  }

  if (loyaltyProjectId) {
    loyaltyProject = await checkLoyaltyProjectExistsById(loyaltyProjectId);
  }

  if (!loyaltyProject) throw new NotFoundError(NotFoundErrorKeys.NotFound, 'Project does not exist');

  const partnerProjectLinkTitle = loyaltyProject.partnerProjects[0]?.linkTitle;
  if (!partnerProjectLinkTitle) throw new NotFoundError(NotFoundErrorKeys.NotFound, 'Project does not exist');

  const partnerProject = await checkPartnerProjectOwnership(partnerProjectLinkTitle, investorId);

  return { loyaltyProject, partnerProject };
};

export const deleteById = (id: number) => loyaltyProjectModel.delete(id);

export const getFullByLinkTitle = async (linkTitle: string) => {
  const loyaltyProject = await loyaltyProjectModel.getByLinkTitle(linkTitle);

  return {
    ...(await getBaseProjectInfo(loyaltyProject)),
    shortDescription: loyaltyProject.shortDescription,
    projectDescription: loyaltyProject.projectDescription,
    loyaltyTasks: loyaltyProject.loyaltyTasks,
    fullRewards: loyaltyProject.body,
  };
};

export const getLoyaltyProjects = async (
  investorId: number | undefined,
  filterOptions: LoyaltyProjectFilterOptions,
): Promise<GetLoyaltyProjectsResponse> => {
  const $log = log.child({ traceId: correlator.getId(), method: 'getLoyaltyProjects' });
  $log.trace('getLoyaltyProjects');

  const trendingProjectIds = await trendingLoyaltyProjectsModel.getProjectIds();

  const loyaltyProjects = await loyaltyProjectModel.getAllFiltered({
    filterOptions,
    trendingProjectIds,
    investorId,
  });

  const paginationIndex = filterOptions.page <= 1 ? 0 : (filterOptions.page - 1) * 9;

  return {
    loyaltyProjects: loyaltyProjects.result,
    isShowMore: loyaltyProjects.total - paginationIndex - 9 > 0,
    projectsTitle: loyaltyProjects.result.map((aProject) => aProject.title),
    searchCount: filterOptions.search ? loyaltyProjects.total : null,
  };
};

export const getLoyaltyProject = async (
  linkTitle: LoyaltyProject['linkTitle'],
  investorId: number | undefined,
  language?: string,
) => {
  const $log = log.child({ traceId: correlator.getId(), method: 'getLoyaltyProject' });
  $log.trace({ props: { linkTitle } }, 'getLoyaltyProject');

  try {
    const loyaltyProject = await loyaltyProjectModel.getByLinkTitleFull({ linkTitle, investorId, language });
    if (!loyaltyProject) throw new NotFoundError(NotFoundErrorKeys.NotFound, `project doesn't exist`);
    const rewards = await loyaltyRewardModel.getAllByProjectId(loyaltyProject.id);
    const fullRewards: Array<LoyaltyReward & { tokenType?: TokenType }> = [];

    for (let i = 0; i < rewards.length; i++) {
      const reward: LoyaltyReward & { tokenType?: TokenType } = rewards[i];
      reward.tokenType = reward.token.type;
      fullRewards.push(reward);
    }

    loyaltyProject.fullRewards = {
      rewards: fullRewards,
    };
    return loyaltyProject;
  } catch (e) {
    log.error(e, 'ERROR');
    return null;
  }
};

export async function getBaseProjectInfo(loyaltyProject: LoyaltyProject, investorId?: number, common?: boolean) {
  const partnerProjects: PartnerProject[] = [];

  const allTasksDoneStatus = await calculateProjectTasksCount(loyaltyProject.id, investorId);

  loyaltyProject.partnerProjects.forEach((partnerProject) => {
    partnerProjects.push({
      linkTitle: partnerProject.linkTitle,
      logo: generateS3Path(partnerProject.logo),
      verificationIcon: partnerProject.verificationIcon,
      name: partnerProject.name,
    });
  });

  const project = {
    id: loyaltyProject.id,
    linkTitle: loyaltyProject.linkTitle,
    title: loyaltyProject.title || loyaltyProject.projectName,
    startAt: loyaltyProject.startAt,
    endAt: loyaltyProject.endAt,
    sortOrder: loyaltyProject.sortOrder,
    status: defineProjectStatus(loyaltyProject, allTasksDoneStatus),
    rewards: await getProjectRewards(loyaltyProject, common),
    partnerProjects: partnerProjects,
    featured: loyaltyProject.featured,
    visible: loyaltyProject.visible,
    preview_img: loyaltyProject.preview_img,
    projectType: loyaltyProject.projectType,
    threshold: loyaltyProject.threshold,
    eligibleUsersCount: loyaltyProject.eligibleUsersCount,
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

async function calculateProjectTasksCount(loyaltyProjectId: number, investorId?: number) {
  const countOfCompletedTasks = await calculateCountOfCompletedTasks(loyaltyProjectId, investorId);

  return {
    total: await loyaltyTaskModel.getCount(loyaltyProjectId),
    done: countOfCompletedTasks,
  };
}

export async function calculateActiveQuests(investorId: number) {
  const taskProgresses = await taskProgressModel.getWithUniqueLoyaltyProjectIds(investorId);

  let value = 0;

  for (const progress of taskProgresses) {
    const allTasksDoneStatus = await calculateProjectTasksCount(progress.loyaltyProjectId, progress.investorId);

    const projectStatus = defineProjectStatus(progress.loyaltyProject, allTasksDoneStatus);

    if (
      allTasksDoneStatus.total === allTasksDoneStatus.done ||
      projectStatus === LoyaltyProjectStatuses.Expired ||
      projectStatus === LoyaltyProjectStatuses.Soon
    ) {
      continue;
    }
    value += 1;
  }

  return value;
}

export function calculateTotalQuests(investorId: number) {
  return taskProgressModel.getCountWithUniqueLoyaltyProjectIds(investorId);
}

export async function calculateCountOfCompletedTasks(loyaltyProjectId: number, investorId?: number) {
  if (!investorId) return 0;

  const questCompletedTasksCount = await taskProgressModel.getCount({
    investorId: investorId,
    loyaltyProjectId: loyaltyProjectId,
    earnedPoints: MoreThan(0),
  });

  return questCompletedTasksCount;
}

export async function mappingLoyaltyTasks({
  actualLoyaltyTasks,
  investorId,
  language,
}: {
  actualLoyaltyTasks: LoyaltyTask[];
  investorId?: number;
  language?: string;
}): Promise<LoyaltyTaskDashboard[]> {
  return Promise.all(
    actualLoyaltyTasks.map(async (aTask) => {
      const title = isOnboardingTask(aTask)
        ? await getLocalization(aTask.localizationId, language, 'title').then((data) => {
            if (data) return data;
            else return aTask.title;
          })
        : aTask.title;
      const taskProgress = await taskProgressModel.getOneByConditionsWithRelations({
        investorId,
        loyaltyTaskId: aTask.id,
      });

      return {
        id: aTask.id,
        title,
        points: aTask.points,
        startAt: aTask.startAt,
        endAt: aTask.endAt,
        type: aTask.type,
        isOnboardingTask: isOnboardingTask(aTask),
        body: await getTasksBody(aTask, investorId, taskProgress, language),
        status: await getStatus(aTask, taskProgress),
      };
    }),
  );
}

export async function generateInvestorInfo(
  projectLinkTitle: string,
  investorId: number | undefined,
): Promise<StickyMenuInvestorInfo> {
  const loyaltyProject = await loyaltyProjectModel.getByLinkTitleShort(projectLinkTitle);

  const rewardsTable: RewardTable[] = [];
  const rewards: LoyaltyReward[] = await loyaltyRewardModel.getAllByProjectId(loyaltyProject.id);

  if (loyaltyProject.projectType === QuestType.Guaranteed) {
    const placeRewards = rewards.reduce((acc: string, reward) => {
      const prefix = acc.length ? ' + ' : '';
      switch (reward.token.type) {
        case 'token':
          acc += `${prefix}${fixNumber(reward.amount)}${reward.token.symbol}`;
          break;
        case 'whitelist':
          acc += `${prefix}WL`;
          break;
        case 'nft':
          acc += `${prefix}${fixNumber(reward.amount)}${reward.token.symbol} NFT`;
          break;
        case 'aq':
          acc += `${prefix}${fixNumber(reward.amount)} AQ`;
          break;
      }
      return acc;
    }, '');
    rewardsTable.push({
      place: 'For each',
      placeRewards,
    });
  } else {
    const values: any = rewards;

    values.sort(function (a, b) {
      if (a.endPlace == b.endPlace) {
        return a.startPlace - b.startPlace;
      }
      return a.endPlace - b.endPlace;
    });

    for (let i = 0; i < values.length; i++) {
      values[i].rewards = `${fixNumber(values[i].amount)} ${values[i].token.symbol}`;

      for (let j = i + 1; j < values.length; j++) {
        if (i != j && values[i].startPlace == values[j].startPlace) {
          values[i].rewards += ` + ${fixNumber(values[j].amount)} ${values[j].token.symbol}`;

          values[j].startPlace = Number(values[i].endPlace) + 1;
        }
      }
    }
    values.forEach((value) => {
      if (value.startPlace <= value.endPlace) {
        const currElem = {
          place: `${value.startPlace} - ${value.endPlace}`,
          placeRewards: `${value.rewards}`,
        };

        if (value.startPlace == value.endPlace) {
          currElem.place = value.startPlace;
        }

        rewardsTable.push(currElem);
      }
    });
  }

  const uniqueTokensArray: Token[] = [];
  rewards.forEach((reward: LoyaltyReward) => {
    const existingToken = uniqueTokensArray.find((token) => token.id === reward.token.id);
    if (!existingToken) {
      uniqueTokensArray.push(reward.token);
    }
  });

  let investorProgress;

  if (!investorId) {
    investorProgress = { place: 0, earnedPoints: 0, wallet: '', scoreboard: [] };
  } else {
    investorProgress = await taskProgressModel.getInvestorScoreboardInfo(loyaltyProject.id, investorId);
  }

  const currentPrizePool: Rewards = {
    tokens: [],
  };

  const rewardsForCurrentPrizePool = await loyaltyRewardModel.getAllByProjectId(loyaltyProject.id);
  switch (loyaltyProject.projectType) {
    case QuestType.Scoreboard:
      for (const reward of rewardsForCurrentPrizePool) {
        const amount =
          reward.startPlace &&
          reward.endPlace &&
          reward.startPlace <= investorProgress.place &&
          reward.endPlace >= investorProgress.place
            ? reward.amount
            : 0;

        currentPrizePool.tokens.push({
          symbol: reward.token.symbol,
          amount: fixNumber(+amount),
          logo: reward.token.logo,
        });
      }
      break;
    case QuestType.Guaranteed:
      if (loyaltyProject.threshold) {
        for (const reward of rewardsForCurrentPrizePool) {
          const amount = loyaltyProject.threshold <= investorProgress.earnedPoints ? reward.amount : 0;

          currentPrizePool.tokens.push({
            symbol: reward.token.symbol,
            amount: fixNumber(+amount),
            logo: reward.token.logo,
          });
        }
      }
      break;
    case QuestType.LuckyDraw:
      if (loyaltyProject.threshold && investorId) {
        const isWinner = await luckyDrawProgressModel.getByInvestorIdAndLoyaltyProjectId(
          investorId as number,
          loyaltyProject.id,
        );
        isWinner &&
          rewardsForCurrentPrizePool.forEach((reward) => {
            const amount = (loyaltyProject.threshold as number) <= investorProgress.earnedPoints ? reward.amount : 0;

            currentPrizePool.tokens.push({
              symbol: reward.token.symbol,
              amount: fixNumber(+amount),
              logo: reward.token.logo,
            });
          });
      }
      break;
  }
  currentPrizePool.tokens = getUniqueTokens(currentPrizePool.tokens);

  const nextPrizePool = { pointsToNextLevel: '', rewards: '' };

  let alreadyClaimed;

  let luckyDraw: StickyMenuInvestorInfoLuckDraw | null = null;

  if (investorId) {
    const tokenStorage = await tokensStorageModel.getByInvestorId(investorId);
    alreadyClaimed = await isClaimed(tokenStorage.id, loyaltyProject.id);
  }

  if (loyaltyProject.projectType === QuestType.LuckyDraw && investorId) {
    luckyDraw = await getUserLuckyDrawInfo(
      investorId,
      loyaltyProject.endAt,
      loyaltyProject.completed || false,
      loyaltyProject.id,
      loyaltyProject.threshold || 0,
    );
  }

  return {
    rewardsTable,
    place: investorProgress.place,
    earnedPoints: investorProgress.earnedPoints,
    currentPrizePool,
    nextPrizePool,
    isClaimed: alreadyClaimed || undefined,
    luckyDraw,
    guaranteed: {
      status: investorProgress.earnedPoints >= (loyaltyProject.threshold || 0) ? 'winner' : 'participant',
    },
  };
}

async function getStatus(task: LoyaltyTask, taskProgress?: TaskProgress) {
  const NOW = new Date();

  if (task.type === LoyaltyTaskType.Daily) {
    const lastSubTask = (task.body as DailyTaskBody).subTasks[(task.body as DailyTaskBody).subTasks.length - 1];

    if (taskProgress) {
      const lastProgressSubTask = (taskProgress?.json as DailyTaskProgressBody[])[
        (taskProgress?.json as DailyTaskProgressBody[]).length - 1
      ];

      if (
        (lastProgressSubTask && lastProgressSubTask.id === lastSubTask.id) ||
        (taskProgress?.json as DailyTaskProgressBody[]).length === (task.body as DailyTaskBody).subTasks.length
      ) {
        return (taskProgress?.json as DailyTaskProgressBody[]).some((subTask) => subTask.status === 'confirmed')
          ? LoyaltyTaskStatus.Done
          : LoyaltyTaskStatus.Expired;
      }

      if (new Date().getTime() >= new Date(lastSubTask.endAt).getTime()) {
        return (taskProgress?.json as DailyTaskProgressBody[]).some((subTask) => subTask.status === 'confirmed')
          ? LoyaltyTaskStatus.Done
          : LoyaltyTaskStatus.Expired;
      }
    } else if (new Date().getTime() >= new Date(lastSubTask.endAt).getTime()) {
      return LoyaltyTaskStatus.Expired;
    }

    return LoyaltyTaskStatus.Active;
  }

  if (task.type === LoyaltyTaskType.Quiz) {
    if (taskProgress) {
      if (taskProgress.completedAt) return LoyaltyTaskStatus.Done;
      return (task.body as QuizLoyaltyTaskBody).maxAnswers > (taskProgress.json as QuizProgressBody[]).length
        ? LoyaltyTaskStatus.Active
        : LoyaltyTaskStatus.Expired;
    }

    if (task.endAt && new Date().getTime() >= new Date(task.endAt).getTime()) return LoyaltyTaskStatus.Expired;

    return LoyaltyTaskStatus.Active;
  }

  if (task.type === LoyaltyTaskType.ImageUpload) {
    if (taskProgress) {
      if (taskProgress.completedAt) return LoyaltyTaskStatus.Done;
      return LoyaltyTaskStatus.Active;
    }

    if (task.endAt && new Date().getTime() >= new Date(task.endAt).getTime()) return LoyaltyTaskStatus.Expired;

    return LoyaltyTaskStatus.Active;
  }

  if (taskProgress) {
    const completedTaskJson = taskProgress.json;
    if (completedTaskJson && 'unlimitedEndAt' in completedTaskJson && completedTaskJson.unlimitedEndAt) {
      if (NOW > new Date(completedTaskJson.unlimitedEndAt)) return LoyaltyTaskStatus.Done;
      return LoyaltyTaskStatus.AdditionalProgram;
    }
    return LoyaltyTaskStatus.Done;
  }

  if (task.endAt && NOW > new Date(task.endAt)) return LoyaltyTaskStatus.Expired;

  if (task.type === LoyaltyTaskType.CustomWebhook && taskProgress) {
    return LoyaltyTaskStatus.Done;
  }

  if (task.type === LoyaltyTaskType.Invite && taskProgress) {
    return LoyaltyTaskStatus.Done;
  }

  return LoyaltyTaskStatus.Active;
}

export async function getProjectRewards(loyaltyProject: LoyaltyProject, common?: boolean) {
  const rewards: Rewards = {
    tokens: [],
  };

  const loyaltyRewards = await loyaltyRewardModel.getAllByProjectId(loyaltyProject.id);
  for (const loyaltyReward of loyaltyRewards) {
    const existingRewardIndex = rewards.tokens.findIndex((token) => token.symbol === loyaltyReward.token.symbol);
    if (existingRewardIndex !== -1) {
      const count =
        loyaltyReward.endPlace === loyaltyReward.startPlace
          ? 1
          : loyaltyReward?.endPlace - loyaltyReward?.startPlace + 1;
      rewards.tokens[existingRewardIndex].amount += loyaltyReward.amount * count;
    } else {
      rewards.tokens.push({
        symbol: loyaltyReward.token.symbol,
        amount: loyaltyReward.amount,
        logo: loyaltyReward.token.logo,
      });
    }
  }

  return rewards;
}

async function getRewardsTableWithAQ(
  rewards: LoyaltyProjectScoreboardReward[],
  loyaltyProjectTokensEarnRules: LoyaltyProjectTokensEarnRule[],
  tokensAmount: number,
  loyaltyProject?: LoyaltyProject,
): Promise<RewardTable[]> {
  if (loyaltyProject?.projectType === QuestType.Guaranteed) {
    let rewardsString = '';
    let rewardData: RewardTable[] = [];

    rewards.forEach((reward) => {
      const { tokens } = reward;
      if (tokens) {
        rewardsString = tokens.map((t) => `${t.amount}${t.token.symbol}`).join(' + ');
      }

      if (reward.whitelisting) {
        if (rewardsString.length > 0) rewardsString += ' + WL';
        else rewardsString += 'WL';
      }

      rewardData = [
        {
          place: 'For each',
          placeRewards:
            rewardsString +
            (loyaltyProject?.body?.guaranteedRewards?.minTokenAmount
              ? ' + ' + loyaltyProject.body.guaranteedRewards.minTokenAmount + `AG`
              : ''),
        },
      ];
    });
    if (rewardData.length) {
      rewardData[0].placeRewards += ' + ' + tokensAmount + `AQ`;
    } else {
      rewardData = [
        {
          place: 'For each',
          placeRewards: tokensAmount + `AQ`,
        },
      ];
    }

    return rewardData;
  }

  const rewardsMap = new Map<number, string>();

  rewards.forEach((reward) => {
    const { startPlace, endPlace, tokens } = reward;
    let rewardsString = '';
    if (tokens) {
      rewardsString = tokens.map((t) => `${t.amount}${t.token.symbol}`).join(' + ');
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
        reward.placeRewards += !reward.placeRewards.length
          ? `${aqCount}${constants.defaultAQtoken.symbol}`
          : ` + ${aqCount}${constants.defaultAQtoken.symbol}`;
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

async function getRewardsTable(
  rewards: LoyaltyProjectScoreboardReward[],
  loyaltyProject?: LoyaltyProject,
): Promise<RewardTable[]> {
  if (loyaltyProject?.projectType === QuestType.Guaranteed) {
    const rewardTable: RewardTable[] = [];
    let placeRewards = '';

    for (const reward of rewards) {
      if (reward.tokens) {
        placeRewards = reward.tokens.map((v) => `${v.amount}${v.token.symbol}`).join(' + ');
      }

      if (reward.whitelisting) {
        if (placeRewards.length > 0) placeRewards += ' + WL';
        else placeRewards += 'WL';
      }
    }
    rewardTable.push({ place: 'For each', placeRewards });
    return rewardTable;
  }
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

      if (reward.tokens) {
        placeRewards = reward.tokens.map((v) => `${v.amount}${v.token.symbol}`).join(' + ');
      }

      if (reward.whitelisting) {
        if (placeRewards.length > 0) placeRewards += ' + WL';
        else placeRewards += 'WL';
      }

      rewardTable.push({ place, placeRewards });
    });
  return rewardTable;
}

const getLuckyDrawThreshold = (loyaltyTasks: LoyaltyTask[]) =>
  loyaltyTasks.reduce((acc, item) => {
    if (item.type === LoyaltyTaskType.Daily && (item.body as DailyTaskBody).subTasks) {
      const taskBody = item.body as DailyTaskBody;
      const points = taskBody.subTasks.reduce((subTaskAcc, subTask) => subTaskAcc + subTask.points, 0);
      acc += points;
    } else {
      acc += item.points;
    }

    return acc;
  }, 0);

function getUniqueTokens(tokens): RewardToken[] {
  const uniqueTokens: { [symbol: string]: RewardToken } = {};

  tokens.forEach((token) => {
    if (!uniqueTokens[token.symbol]) {
      uniqueTokens[token.symbol] = {
        symbol: token.symbol,
        amount: token.amount,
        logo: token.logo,
      };
    } else {
      uniqueTokens[token.symbol].amount += token.amount;
    }
  });

  return Object.values(uniqueTokens);
}
