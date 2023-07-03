import { logger } from '../logger';
import * as correlator from 'correlation-id';
import { generateS3Path } from '../generateS3Path';

import { constants } from '../../config/constants';
import { getLocalization } from '../localization';

import {
  investorModel,
  loyaltyProjectModel,
  loyaltyProjectTokensEarnRuleModel,
  partnerProjectModel,
  questProgressModel,
} from '../../../db/models';
import {
  LoyaltyProject,
  LoyaltyProjectTokensEarnRule,
  LoyaltyTask,
  QuestProgress,
  TaskProgress,
} from '../../../db/entity';

import { getTasksBody, isOnboardingTask } from './loyaltyTask';
import { getAQTokenRewardByPlace } from './loyaltyProjectTokensEarnRuleModel';
import { tokensStorageModel } from '../../../db/models/tokensStorageModel';

import {
  GetLoyaltyProject,
  GetLoyaltyProjectShort,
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
  StickyMenuInvestorInfo,
  StickyMenuInvestorInfoLuckDraw,
} from '../../types/interfaces/loyalty';

import { getCompletedTaskFromQuestProgress } from './loyaltyProjectProgress';
import { isClaimed } from './loyaltyProjectClaim';
import { trendingLoyaltyProjectsModel } from '../../../db/models/tradingLoyaltyProjectsModel';
import { taskProgressModel } from '../../../db/models/taskProgressModel';
import { DailyTaskBody, DailyTaskProgressBody, QuizLoyaltyTaskBody } from '../../types/interfaces/loyalty/tasks';
import { CreateLoyaltyProjectDto, UpdateLoyaltyProjectDto } from '../../types/dto/loyalty/LoyaltyProjectDto';
import { createRewards } from './rewards';
import { getConfig } from '../../config';
import { checkPartnerProjectOwnership } from './partnerProject';
import { getRewardByProject, getRewardKeyFromOfRewardBody } from '../../helpers/getters';
import { LoyaltyProjectBody, LuckyDrawRewards, QuestType } from '../../../db/types/interfaces/loyalty';
import { getLuckyDrawCurrentPrizePool, getUserLuckyDrawInfo } from './luckyDraw.service';
import { QuizProgressBody } from '../../../db/types/interfaces/taskProgress/quiz.types';
import { In, Raw } from 'typeorm';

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
  return {
    ...(await getBaseProjectInfo(await loyaltyProjectModel.getByLinkTitle(savedProject.linkTitle))),
    shortDescription: savedProject.shortDescription,
    projectDescription: savedProject.projectDescription,
    loyaltyTasks: savedProject.loyaltyTasks,
    fullRewards: savedProject.body,
  };
};

export const updateLoyaltyProject = async (data: UpdateLoyaltyProjectDto, linkTitle: string) => {
  const $log = log.child({ traceId: correlator.getId(), method: 'updateLoyaltyProject' });
  $log.trace({ props: { data, linkTitle } }, 'updateLoyaltyProject');

  const config = getConfig();

  const loyaltyProject = await loyaltyProjectModel.getByLinkTitle(linkTitle);

  if (!loyaltyProject) throw new Error('Project does not exist');

  const newBody: LoyaltyProjectBody =
    loyaltyProject.projectType === QuestType.Scoreboard
      ? {
          ...loyaltyProject.body,
          scoreboardRewards: {
            ...loyaltyProject.body.scoreboardRewards,
            minTokenAmount:
              data.tokensAmount || data.tokensAmount === 0
                ? data.tokensAmount
                : loyaltyProject.body.scoreboardRewards.minTokenAmount || 0,
          },
        }
      : {
          ...loyaltyProject.body,
          luckyDrawRewards: {
            ...loyaltyProject.body.luckyDrawRewards,
            minTokenAmount:
              data.tokensAmount || data.tokensAmount === 0
                ? data.tokensAmount
                : loyaltyProject.body.luckyDrawRewards.minTokenAmount || 0,
            eligibleUsersCount:
              data.eligibleUsersCount || data.eligibleUsersCount === 0
                ? data.eligibleUsersCount
                : loyaltyProject.body.luckyDrawRewards.eligibleUsersCount || 0,
            luckyDrawThreshold: getLuckyDrawThreshold(loyaltyProject.loyaltyTasks || []),
          },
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

  if (data.rewards?.length) {
    await createRewards(data.rewards, loyaltyProject.id);
  }

  const savedProject = await loyaltyProjectModel.getByLinkTitle(linkTitle);

  return {
    ...(await getBaseProjectInfo(savedProject)),
    shortDescription: savedProject.shortDescription,
    projectDescription: savedProject.projectDescription,
    loyaltyTasks: savedProject.loyaltyTasks,
    fullRewards: savedProject.body,
  };
};

export const checkLoyaltyProjectExistsByLinkTitle = async (loyaltyProjectLinkTitle: string) => {
  const loyaltyProject = await loyaltyProjectModel.getByLinkTitle(loyaltyProjectLinkTitle);
  if (!loyaltyProject) throw new Error('Project does not exist');

  return loyaltyProject;
};

export const checkLoyaltyProjectExistsById = async (loyaltyProjectId: number) => {
  const loyaltyProject = await loyaltyProjectModel.getById(loyaltyProjectId);
  if (!loyaltyProject) throw new Error('Project does not exist');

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
  if (!loyaltyProjectLinkTitle && !loyaltyProjectId) throw new Error('Project does not exist');

  let loyaltyProject: LoyaltyProject | undefined;

  if (loyaltyProjectLinkTitle) {
    loyaltyProject = await checkLoyaltyProjectExistsByLinkTitle(loyaltyProjectLinkTitle);
  }

  if (loyaltyProjectId) {
    loyaltyProject = await checkLoyaltyProjectExistsById(loyaltyProjectId);
  }

  if (!loyaltyProject) throw new Error('Project does not exist');

  const partnerProjectLinkTitle = loyaltyProject.partnerProjects[0]?.linkTitle;
  if (!partnerProjectLinkTitle) throw new Error('Project does not exist');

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
  page: number,
  searchTitle: string | undefined,
): Promise<GetLoyaltyProjectsResponse> => {
  const $log = log.child({ traceId: correlator.getId(), method: 'getLoyaltyProjects' });
  $log.trace('getLoyaltyProjects');

  const trendingProjectIds = await trendingLoyaltyProjectsModel.getProjectIds();

  const loyaltyProjects = await loyaltyProjectModel.getAllFiltered({
    filterOptions,
    page,
    searchTitle,
    trendingProjectIds,
    investorId,
  });

  const investor = await investorModel.getByInvestorId(investorId);

  const questProgressByInvestor = investor
    ? await questProgressModel.getByInvestorIdWithRelations(investor.id, ['questCompletedTasks'])
    : [];

  const dashboardProjectsSource: any[] = [];

  for (const loyaltyProject of loyaltyProjects.result) {
    const questProgressByInvestorProject = questProgressByInvestor.find(
      (aQuestProgress) => aQuestProgress.loyaltyProjectId === loyaltyProject.id,
    );

    dashboardProjectsSource.push(
      filterOptions.full
        ? {
            ...(await getBaseProjectInfo(loyaltyProject, questProgressByInvestorProject, true)),
            shortDescription: loyaltyProject.shortDescription,
            projectDescription: loyaltyProject.projectDescription,
            loyaltyTasks: loyaltyProject.loyaltyTasks,
          }
        : await getBaseProjectInfo(loyaltyProject, questProgressByInvestorProject, true),
    );
  }

  const paginationIndex = page <= 1 ? 0 : (page - 1) * 9;

  return {
    loyaltyProjects: dashboardProjectsSource,
    isShowMore: loyaltyProjects.total - paginationIndex - 9 > 0,
    projectsTitle: loyaltyProjects.result.filter((aProject) => aProject.title).map((aProject) => aProject.title),
    searchCount: searchTitle ? loyaltyProjects.total : null,
  };
};

export const getLoyaltyProject = async (
  linkTitle: LoyaltyProject['linkTitle'],
  investorId: number | undefined,
  language: string | undefined,
  full?: boolean,
) => {
  const $log = log.child({ traceId: correlator.getId(), method: 'getLoyaltyProject' });
  $log.trace({ props: { linkTitle } }, 'getLoyaltyProject');

  try {
    const loyaltyProject = await loyaltyProjectModel.getByLinkTitle(linkTitle, true);
    if (!loyaltyProject) throw new Error(`project doesn't exist`);

    if (full && investorId) {
      const partnerProjectLinkTitle = loyaltyProject.partnerProjects[0]?.linkTitle;
      if (!partnerProjectLinkTitle) throw new Error('Project does not exist');

      const partnerProject = await partnerProjectModel.getByLinkTitleAndInvestorId(partnerProjectLinkTitle, investorId);
      if (!partnerProject) throw new Error('Partner project not found');
    } // else if (!loyaltyProject.visible) throw new Error(`project doesn't exist`);

    const actualLoyaltyTasks = loyaltyProject.loyaltyTasks || [];

    const investor = await investorModel.getByInvestorId(investorId);

    const projectInvestorInfo = await generateInvestorInfo(loyaltyProject, investor?.id);

    if (!investor)
      return {
        ...(await getBaseProjectInfo(loyaltyProject)),
        claimingStartAt: loyaltyProject.claimingStartAt,
        claimingEndAt: loyaltyProject.claimingEndAt,
        shortDescription:
          (await getLocalization(loyaltyProject.localizationId, language, 'shortDescription')) ||
          loyaltyProject.shortDescription,
        projectDescription:
          (await getLocalization(loyaltyProject.localizationId, language, 'projectDescription')) ||
          loyaltyProject.projectDescription,
        socialDescription: loyaltyProject.socialDescription,
        tasks: await calculateProjectTasksCount(actualLoyaltyTasks, undefined),
        loyaltyTasks: await mappingLoyaltyTasks(actualLoyaltyTasks, undefined, undefined),
        projectInvestorInfo,
        participants: loyaltyProject.questProgresses.length,
      };

    const questProgressByInvestor = await questProgressModel.getByInvestorIdAndProjectIdWithRelations(
      investor.id,
      loyaltyProject.id,
      ['questCompletedTasks'],
    );

    const taskProgressByInvestor = await taskProgressModel.getByInvestorAndProjectId(investorId, loyaltyProject.id);

    const loyaltyTasks = await mappingLoyaltyTasks(
      actualLoyaltyTasks,
      questProgressByInvestor,
      investor?.id,
      taskProgressByInvestor,
    );

    const response: GetLoyaltyProject = {
      ...(await getBaseProjectInfo(loyaltyProject, questProgressByInvestor)),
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
      participants: loyaltyProject.questProgresses.length,
    };

    if (full) {
      response.fullRewards = loyaltyProject.body;
    }

    return response;
  } catch (e) {
    log.error(e, 'ERROR');
    return null;
  }
};

export async function getBaseProjectInfo(
  loyaltyProject: LoyaltyProject,
  questProgressByInvestorProject?: QuestProgress | undefined,
  common?: boolean,
): Promise<GetLoyaltyProjectShort> {
  const partnerProjects: PartnerProject[] = [];

  const allTasksDoneStatus = await calculateProjectTasksCount(
    loyaltyProject.loyaltyTasks || [],
    questProgressByInvestorProject,
  );

  loyaltyProject.partnerProjects.forEach((partnerProject) => {
    partnerProjects.push({
      linkTitle: partnerProject.linkTitle,
      logo: generateS3Path(partnerProject.logo),
      verificationIcon: partnerProject.verificationIcon,
      name: partnerProject.name,
    });
  });

  const project: GetLoyaltyProjectShort = {
    id: loyaltyProject.id,
    linkTitle: loyaltyProject.linkTitle,
    title: loyaltyProject.title,
    name: loyaltyProject.projectName,
    startAt: loyaltyProject.startAt,
    endAt: loyaltyProject.endAt,
    sortOrder: loyaltyProject.sortOrder,
    status: defineProjectStatus(loyaltyProject, allTasksDoneStatus),
    rewards: getProjectRewards(loyaltyProject, common),
    partnerProjects: partnerProjects,
    featured: loyaltyProject.featured,
    visible: loyaltyProject.visible,
    preview_img: loyaltyProject.preview_img,
    projectType: loyaltyProject.projectType,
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

async function calculateProjectTasksCount(actualLoyaltyTasks: LoyaltyTask[], questProgress: QuestProgress | undefined) {
  const countOfCompletedTasks = await calculateCountOfCompletedTasks(questProgress);

  return {
    total: actualLoyaltyTasks.length,
    done: countOfCompletedTasks,
  };
}

export async function calculateActiveQuests(questProgresses: QuestProgress[]) {
  let value = 0;

  for (const progress of questProgresses) {
    const allTasksDoneStatus = await calculateProjectTasksCount(progress.loyaltyProject.loyaltyTasks || [], progress);

    const projectStatus = defineProjectStatus(progress.loyaltyProject, allTasksDoneStatus);

    if (
      progress.loyaltyProject.loyaltyTasks?.length === allTasksDoneStatus.done ||
      projectStatus === LoyaltyProjectStatuses.Expired ||
      projectStatus === LoyaltyProjectStatuses.Soon
    ) {
      continue;
    }
    value += 1;
  }

  return value;
}

export function calculateTotalQuests(questProgresses: QuestProgress[]) {
  return questProgresses.length;
}

export async function calculateCountOfCompletedTasks(questProgress: QuestProgress | undefined) {
  if (!questProgress) return 0;

  const questCompletedQuizTasks = await taskProgressModel.getCount(
    {
      investorId: questProgress.investorId,
      loyaltyProjectId: questProgress.loyaltyProjectId,
      loyaltyTask: {
        type: LoyaltyTaskType.Quiz,
      },
    },
    ['loyaltyTask'],
  );

  const questCompletedTwitterUnlimitedTasks = await taskProgressModel.getCount(
    {
      investorId: questProgress.investorId,
      loyaltyProjectId: questProgress.loyaltyProjectId,
      loyaltyTask: {
        type: Raw(taskProgressModel.getTwitterUnlimitedTasksQuery),
      },
    },
    ['loyaltyTask'],
  );

  const questCompletedOnChainTasks = await taskProgressModel.getCount(
    {
      investorId: questProgress.investorId,
      loyaltyProjectId: questProgress.loyaltyProjectId,
      loyaltyTask: {
        type: In([
          LoyaltyTaskType.Token,
          LoyaltyTaskType.NFT,
          LoyaltyTaskType.BlockchainUser,
          LoyaltyTaskType.ValueHolder,
          LoyaltyTaskType.NativeHolder,
        ]),
      },
    },
    ['loyaltyTask'],
  );

  return (
    (questProgress?.questCompletedTasks?.length || 0) +
    questCompletedQuizTasks +
    questCompletedTwitterUnlimitedTasks +
    questCompletedOnChainTasks
  );
}

export async function mappingLoyaltyTasks(
  actualLoyaltyTasks: LoyaltyTask[],
  questProgressByInvestor: QuestProgress | undefined,
  investorId?: number,
  taskProgress?: TaskProgress[] | undefined,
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
      const taskProgressOfTask = taskProgress
        ? taskProgress.find((taskProgress) => taskProgress.loyaltyTaskId === aTask.id)
        : undefined;

      return {
        id: aTask.id,
        title: title,
        points: aTask.points,
        startAt: aTask.startAt,
        endAt: aTask.endAt,
        type: aTask.type,
        isOnboardingTask: isOnboardingTask(aTask),
        body: await getTasksBody(aTask, investorId, questProgressByInvestor, taskProgressOfTask, language),
        status: await getStatus(aTask, questProgressByInvestor, taskProgressOfTask),
      };
    }),
  );
}

async function generateInvestorInfo(
  loyaltyProject: LoyaltyProject,
  investorId: number | undefined,
): Promise<StickyMenuInvestorInfo> {
  const loyaltyProjectTokensEarnRules = await loyaltyProjectTokensEarnRuleModel.getAll();

  let rewardsTable: RewardTable[];

  const reward = getRewardByProject(loyaltyProject);

  if (reward.minTokenAmount == 0) {
    rewardsTable = getRewardsTable(reward.rewards);
  } else {
    rewardsTable = getRewardsTableWithAQ(reward.rewards, loyaltyProjectTokensEarnRules, reward.minTokenAmount);
  }

  let investorProgress;

  if (!investorId) {
    investorProgress = { place: 0, earnedPoints: 0, wallet: '', scoreboard: [] };
  } else {
    investorProgress = await questProgressModel.getStatsByProjectIdAndInvestorId(loyaltyProject.id, investorId);
  }

  const currentPrizePool =
    loyaltyProject.projectType === QuestType.LuckyDraw
      ? await getLuckyDrawCurrentPrizePool(loyaltyProject, investorId)
      : getRewardsCurrentPrizePool(loyaltyProject, investorProgress.place, loyaltyProjectTokensEarnRules);

  const nextPrizePool = { pointsToNextLevel: '', rewards: '' };

  let alreadyClaimed;

  let luckyDraw: StickyMenuInvestorInfoLuckDraw | null = null;

  if (investorId) {
    const tokenStorage = await tokensStorageModel.getByInvestorId(investorId);
    alreadyClaimed = await isClaimed(tokenStorage.id, loyaltyProject.id);
  }

  if (loyaltyProject.projectType === QuestType.LuckyDraw && investorId) {
    luckyDraw = await getUserLuckyDrawInfo(investorId, loyaltyProject);
  }

  return {
    rewardsTable,
    place: investorProgress.place,
    earnedPoints: investorProgress.earnedPoints,
    currentPrizePool,
    nextPrizePool,
    isClaimed: alreadyClaimed || undefined,
    luckyDraw,
  };
}

async function getStatus(
  task: LoyaltyTask,
  questProgressByInvestor: QuestProgress | undefined,
  taskProgress: TaskProgress | undefined,
) {
  const NOW = new Date();

  const completedTask = await getCompletedTaskFromQuestProgress(task, questProgressByInvestor);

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

  if (completedTask) {
    const completedTaskJson = (completedTask as TaskProgress).json;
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

  return LoyaltyTaskStatus.Active;
}

function getProjectRewards(loyaltyProject: LoyaltyProject, common?: boolean) {
  const rewards: Rewards = {
    tokens: [],
  };
  const reward = getRewardByProject(loyaltyProject);

  const rewardsBody = loyaltyProject.body[getRewardKeyFromOfRewardBody(loyaltyProject)];

  const computeAmountOfReward = (amount: number, reward: LoyaltyProjectScoreboardReward) => {
    if (common) {
      return loyaltyProject.projectType === QuestType.LuckyDraw
        ? amount * loyaltyProject.body.luckyDrawRewards.eligibleUsersCount
        : amount * (reward.endPlace - reward.startPlace + 1);
    }
    return loyaltyProject.projectType === QuestType.LuckyDraw
      ? amount
      : amount * (reward.endPlace - reward.startPlace + 1);
  };

  if (reward.minTokenAmount > 0) {
    rewards.tokens.push({
      symbol: constants.defaultAQtoken.symbol,
      amount:
        reward.minTokenAmount *
        (loyaltyProject.projectType === QuestType.Scoreboard
          ? 1
          : common
          ? (rewardsBody as LuckyDrawRewards).eligibleUsersCount
          : 1),
      logo: null,
    });
  }

  rewardsBody.rewards.forEach((reward) => {
    if (reward.whitelisting === true) {
      rewards.whitelisting = true;
    }

    reward.tokens.forEach((tokenAmountReward) => {
      const tokenIndex = rewards.tokens.findIndex((token) => token.symbol === tokenAmountReward.token.symbol);
      if (tokenIndex != -1) {
        rewards.tokens[tokenIndex].amount += computeAmountOfReward(tokenAmountReward.amount, reward);
      } else {
        rewards.tokens.push({
          symbol: tokenAmountReward.token.symbol,
          amount: computeAmountOfReward(tokenAmountReward.amount, reward),
          logo: tokenAmountReward.token.logo || null,
        });
      }
    });
  });
  return rewards;
}

function getRewardsTableWithAQ(
  rewards: LoyaltyProjectScoreboardReward[],
  loyaltyProjectTokensEarnRules: LoyaltyProjectTokensEarnRule[],
  tokensAmount: number,
): RewardTable[] {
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
  if (rewardData.length == 0 || rewardData.reduce((acc, item) => acc + item.placeRewards.length, 0) === 0) {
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

function getRewardsTable(rewards: LoyaltyProjectScoreboardReward[]): RewardTable[] {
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

export function getRewardsCurrentPrizePool(
  loyaltyProject: LoyaltyProject,
  currentPlace: number,
  loyaltyProjectTokensEarnRules: LoyaltyProjectTokensEarnRule[],
): Rewards {
  const initRewardPool: Rewards = {
    tokens: [],
  };

  const projectEnded = loyaltyProject.endAt < new Date(Date.now());

  const reward = getRewardByProject(loyaltyProject);

  if (reward.rewards.length > 0) {
    reward.rewards.forEach((reward) => {
      if (!projectEnded && reward.whitelisting) {
        initRewardPool.whitelisting = true;
      }
      reward.tokens.forEach((tokenAmountReward) => {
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
  const currentReward = reward.rewards.find(
    (reward) => reward.startPlace <= currentPlace && reward.endPlace >= currentPlace,
  );
  if (currentReward) {
    if (currentReward.whitelisting) {
      initRewardPool.whitelisting = true;
    }
    currentReward.tokens.forEach((tokenAmountReward) => {
      const tokenIndex = initRewardPool.tokens.findIndex((token) => token.symbol === tokenAmountReward.token.symbol);
      if (tokenIndex != -1) {
        initRewardPool.tokens[tokenIndex].amount = tokenAmountReward.amount;
      }
    });
  }

  if (reward.minTokenAmount > 0) {
    const aqAmount = getAQTokenRewardByPlace(loyaltyProjectTokensEarnRules, currentPlace, reward.minTokenAmount);
    initRewardPool.tokens.push({ symbol: constants.defaultAQtoken.symbol, amount: aqAmount, logo: null });
  }

  return initRewardPool;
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
