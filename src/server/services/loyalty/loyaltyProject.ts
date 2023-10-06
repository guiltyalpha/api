import { Logger } from '../logger';
import { generateS3Path } from '../generateS3Path';

import { getLocalization } from '../localization';

import { loyaltyProjectModel, partnerProjectModel } from '../../../db/models';
import { LoyaltyProject, LoyaltyReward, LoyaltyTask, TaskProgress } from '../../../db/entity';

import { getTasksBody, isOnboardingTask } from './task';
import {
  GetLoyaltyProjectsResponse,
  LoyaltyProjectFilterOptions,
  LoyaltyProjectStatuses,
  LoyaltyTaskDashboard,
  LoyaltyTaskStatus,
  LoyaltyTaskType,
  PartnerProject,
  Rewards,
  RewardTable,
  StickyMenuInvestorInfo,
  QuestType,
  TokenType,
  PrizePool,
} from '../../../db/types/interfaces/loyalty';
import { trendingLoyaltyProjectsModel } from '../../../db/models/tradingLoyaltyProjectsModel';
import { taskProgressModel } from '../../../db/models';
import { DailyTaskBody, DailyTaskProgressBody, QuizLoyaltyTaskBody } from '../../../db/types/interfaces/loyalty/tasks';
import {
  CreateLoyaltyProjectDto,
  UpdateLoyaltyProjectDto,
} from '../../../db/types/interfaces/loyalty/LoyaltyProjectDto';
import { getConfig } from '../../config';
import { checkPartnerProjectOwnership } from './partnerProject';
import { QuizProgressBody } from '../../../db/types/interfaces/taskProgress/quiz.types';
import { MoreThan } from 'typeorm';
import { loyaltyTaskModel } from '../../../db/models/loyaltyTaskModel';
import { loyaltyRewardModel } from '../../../db/models/loyaltyRewardModel';
import { luckyDrawProgressModel } from '../../../db/models/luckyDrawProgress.model';
import { fixNumber } from '../../helpers/common.utils';
import { NotFoundError, NotFoundErrorKeys } from '../../errors/NotFoundError';
import { getClaimingDates } from '../../../db/helpers/claimingDates';
import { TokenStandardDto } from '../../../db/types/interfaces/contractDto';

const log = new Logger();

const dataToLoyaltyProject = async (data: CreateLoyaltyProjectDto, partnerProjectId?: number) => {
  const project = new LoyaltyProject();
  const config = getConfig();

  project.projectName = data.projectName;
  project.title = data.projectName;
  project.description = data.description;
  project.socialDescription = data.socialDescription;
  project.linkTitle = data.linkTitle;
  project.startAt = data.startAt;
  project.endAt = data.endAt;
  project.visible = false;
  project.featured = !!data.featured;
  project.preview_img = data.previewImage || config.DEFAULT_LOYALTY_PROJECT_PREVIEW_IMAGE;
  project.projectType = data.projectType ?? QuestType.Scoreboard;

  const claimDates = getClaimingDates({
    claimingDates: { start: data.claimingStartAt, end: data.claimingEndAt },
    questEndAt: project.endAt,
  });

  project.claimingStartAt = claimDates.start;
  project.claimingEndAt = claimDates.end;

  if (partnerProjectId) {
    project.partnerProjects = await partnerProjectModel.getByIds([partnerProjectId]);
  }

  return project;
};

export const createLoyaltyProject = async (data: CreateLoyaltyProjectDto, partnerProjectId: number) => {
  log.info(`createLoyaltyProject: ${{ data, partnerProjectId }}`);

  const loyaltyProject = await dataToLoyaltyProject(data, partnerProjectId);
  const savedProject = await loyaltyProjectModel.create(loyaltyProject);

  const rewards = await loyaltyRewardModel.getAllByProjectId(loyaltyProject.id);
  const fullRewards: Array<LoyaltyReward & { tokenType?: TokenType }> = [];

  for (let i = 0; i < rewards.length; i++) {
    const reward: LoyaltyReward & { tokenType?: TokenType } = rewards[i];
    reward.tokenType = reward.contract.type;
    fullRewards.push(reward);
  }

  return {
    ...(await getBaseProjectInfo(await loyaltyProjectModel.getByLinkTitle(savedProject.linkTitle))),
    description: savedProject.description,
    loyaltyTasks: savedProject.loyaltyTasks,
    fullRewards,
  };
};

export const updateLoyaltyProject = async (data: UpdateLoyaltyProjectDto, linkTitle: string) => {
  log.info(`updateLoyaltyProject ${{ data, linkTitle }}`);

  const config = getConfig();

  const loyaltyProject = await loyaltyProjectModel.getByLinkTitle(linkTitle);

  if (!loyaltyProject) throw new NotFoundError(NotFoundErrorKeys.NotFound, 'Project does not exist');

  const claimingDates = getClaimingDates({
    claimingDates: { start: data.claimingStartAt, end: data.claimingEndAt },
    oldClaimingDates: { start: loyaltyProject.claimingStartAt, end: loyaltyProject.claimingEndAt },
    questEndAt: data.endAt || loyaltyProject.endAt,
  });

  const updatedProject = {
    ...loyaltyProject,
    ...data,
    eligibleUsersCount: loyaltyProject.eligibleUsersCount || data.eligibleUsersCount || 0,
    claimingStartAt: claimingDates.start,
    claimingEndAt: claimingDates.end,
    title: data.projectName || loyaltyProject.title || loyaltyProject.projectName,
  } as LoyaltyProject;

  updatedProject.preview_img =
    data.previewImage || loyaltyProject.preview_img || config.DEFAULT_LOYALTY_PROJECT_PREVIEW_IMAGE;

  await loyaltyProjectModel.update(updatedProject);

  const savedProject = await loyaltyProjectModel.getByLinkTitle(linkTitle);

  const rewards = await loyaltyRewardModel.getAllByProjectId(loyaltyProject.id);
  const fullRewards: Array<LoyaltyReward & { tokenType?: TokenType }> = [];

  for (let i = 0; i < rewards.length; i++) {
    const reward: LoyaltyReward & { tokenType?: TokenType } = rewards[i];
    reward.tokenType = reward.contract.type;
    fullRewards.push(reward);
  }

  return {
    ...(await getBaseProjectInfo(savedProject)),
    description: savedProject.description,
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
    description: loyaltyProject.description,
    loyaltyTasks: loyaltyProject.loyaltyTasks,
    // fullRewards: loyaltyProject.body,
  };
};

export const getLoyaltyProjects = async (
  investorId: number | undefined,
  filterOptions: LoyaltyProjectFilterOptions,
): Promise<GetLoyaltyProjectsResponse> => {
  log.info('getLoyaltyProjects');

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
  log.info(`getLoyaltyProject ${{ linkTitle }}`);

  let isOwner = false;

  if (investorId) {
    try {
      await checkLoyaltyProjectOwnership({ investorId, loyaltyProjectLinkTitle: linkTitle });
      isOwner = true;
    } catch (error) {
      isOwner = false;
    }
  }

  try {
    const loyaltyProject = await loyaltyProjectModel.getByLinkTitleFull({ linkTitle, investorId, language, isOwner });
    if (!loyaltyProject) throw new NotFoundError(NotFoundErrorKeys.NotFound, `project doesn't exist`);
    const rewards = await loyaltyRewardModel.getAllByProjectId(loyaltyProject.id);
    const fullRewards: Array<LoyaltyReward & { tokenType?: TokenType }> = [];

    for (let i = 0; i < rewards.length; i++) {
      const reward: LoyaltyReward & { tokenType?: TokenType } = rewards[i];
      reward.tokenType = reward.contract.type;
      fullRewards.push(reward);
    }

    loyaltyProject.fullRewards = {
      rewards: fullRewards,
    };
    return loyaltyProject;
  } catch (e) {
    log.error(`ERROR: ${e}`);
    return null;
  }
};

export async function getBaseProjectInfo(loyaltyProject: LoyaltyProject, investorId?: number) {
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
    rewards: await getProjectRewards(loyaltyProject),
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
        sortOrder: aTask.sortOrder,
        required: aTask.required,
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

  const rewards: LoyaltyReward[] = await loyaltyRewardModel.getAllByProjectId(loyaltyProject.id);

  const filteredRewards = rewards.filter((item) => item.verified);

  const { rewardsTable, nftOrder } = getRewardsPlacementTable(filteredRewards, loyaltyProject.projectType);

  const investorProgress = await getInvestorProgress(loyaltyProject.id, investorId);

  const currentPrizePool = getCurrentPrizePool({
    rewards: filteredRewards,
    investorPlace: investorProgress.place,
    earnedPoints: investorProgress.earnedPoints,
    questType: loyaltyProject.projectType,
  });

  const nextPrizePool = await getNextPrizePool({
    rewardsTable,
    investorPlace: investorProgress.place,
    questId: loyaltyProject.id,
    questType: loyaltyProject.projectType,
  });

  return {
    earnedPoints: investorProgress.earnedPoints,
    scoreboard: {
      place: investorProgress.place,
      currentPrizePool,
      nextPrizePool,
      rewardsTable,
      nftOrder,
    },
    luckyDraw: {
      isWinner: await getLuckyDrawIsWinner(loyaltyProject.projectType, loyaltyProject.id, investorId),
      eligibleUsersCount: await getLuckyDrawEligibleUsersCount(
        loyaltyProject.projectType,
        loyaltyProject.id,
        loyaltyProject.threshold,
      ),
    },
  };
}

const getInvestorProgress = async (questId: number, investorId?: number) => {
  let investorProgress: {
    place: number;
    earnedPoints: number;
  };

  if (!investorId) {
    investorProgress = { place: 0, earnedPoints: 0 };
  } else {
    investorProgress = await taskProgressModel.getInvestorScoreboardInfo(questId, investorId);
  }

  return investorProgress;
};

const getRewardsPlacementTable = (rewards: LoyaltyReward[], questType: QuestType) => {
  if (questType !== QuestType.Scoreboard) {
    return { rewardsTable: [], nftOrder: {} };
  }

  const rewardsTable: RewardTable[] = [];

  const sortedRewards = [...rewards].sort(function (a, b) {
    if (a.endPlace == b.endPlace) {
      return a.startPlace - b.startPlace;
    }
    return a.endPlace - b.endPlace;
  });

  const nftOrder: Record<number, number> = {};
  let nftLastOrder = 1;

  for (let i = 0; i < sortedRewards.length; i++) {
    const iPrevRewardItem = rewardsTable[i] || {
      rewards: [],
    };

    rewardsTable[i] = {
      ...iPrevRewardItem,
      startPlace: sortedRewards[i].startPlace,
      endPlace: sortedRewards[i].endPlace,
      rewards: [...iPrevRewardItem.rewards, sortedRewards[i]],
    };

    let iSymbol = sortedRewards[i].contract.symbol;

    if (
      sortedRewards[i].contract.standard === TokenStandardDto.ERC1155 ||
      sortedRewards[i].contract.standard === TokenStandardDto.ERC721
    ) {
      const existedOrder = nftOrder[sortedRewards[i].contract.id];

      if (existedOrder) {
        iSymbol += ` #${existedOrder}`;
      } else {
        iSymbol += ` #${nftLastOrder}`;
        nftOrder[sortedRewards[i].contract.id] = nftLastOrder;
        nftLastOrder += 1;
      }
    }

    rewardsTable[i].placeRewards = `${fixNumber(sortedRewards[i].amount)} ${iSymbol}`;

    for (let j = i + 1; j < sortedRewards.length; j++) {
      if (rewardsTable[i].startPlace == sortedRewards[j].startPlace) {
        let jSymbol = sortedRewards[j].contract.symbol;

        if (
          sortedRewards[j].contract.standard === TokenStandardDto.ERC1155 ||
          sortedRewards[j].contract.standard === TokenStandardDto.ERC721
        ) {
          const existedOrder = nftOrder[sortedRewards[j].contract.id];

          if (existedOrder) {
            jSymbol += ` #${existedOrder}`;
          } else {
            jSymbol += ` #${nftLastOrder}`;
            nftOrder[sortedRewards[j].contract.id] = nftLastOrder;
            nftLastOrder += 1;
          }
        }

        rewardsTable[i].placeRewards += ` + ${fixNumber(sortedRewards[j].amount)} ${jSymbol}`;

        rewardsTable[i].rewards.push(sortedRewards[j]);

        sortedRewards[j].startPlace = Number(sortedRewards[i].endPlace) + 1;
      }
    }
  }

  const result: RewardTable[] = [];

  for (const item of rewardsTable) {
    if (item && item.placeRewards && item.startPlace <= item.endPlace) {
      const currElem: RewardTable = {
        startPlace: item.startPlace,
        endPlace: item.endPlace,
        place: `${item.startPlace} - ${item.endPlace}`,
        placeRewards: `${item.placeRewards}`,
        rewards: [],
      };

      const placedRewards: number[] = [];

      for (const reward of item.rewards) {
        if (!placedRewards.includes(reward.id)) {
          currElem.rewards.push(reward);
          placedRewards.push(reward.id);
        }
      }

      if (item.startPlace == item.endPlace) {
        currElem.place = `${item.startPlace}`;
      }

      result.push(currElem);
    }
  }

  return { rewardsTable: result, nftOrder };
};

const getCurrentPrizePool = ({
  rewards,
  investorPlace,
  earnedPoints,
  questType,
}: {
  rewards: LoyaltyReward[];
  investorPlace: number;
  earnedPoints: number;
  questType: QuestType;
}): PrizePool => {
  if (questType !== QuestType.Scoreboard) {
    return {
      rewards: [],
      points: earnedPoints,
    };
  }

  const currentPrizePool: PrizePool = {
    rewards: [],
    points: earnedPoints,
  };

  for (const reward of rewards) {
    if (reward.startPlace && reward.endPlace && reward.startPlace <= investorPlace && reward.endPlace >= investorPlace)
      currentPrizePool.rewards.push(reward);
  }

  return currentPrizePool;
};

const getNextPrizePool = async ({
  rewardsTable,
  investorPlace,
  questId,
  questType,
}: {
  rewardsTable: RewardTable[];
  investorPlace: number;
  questId: number;
  questType: QuestType;
}): Promise<PrizePool> => {
  if (questType !== QuestType.Scoreboard) {
    return {
      rewards: [],
      points: 0,
    };
  }

  let nextRewardLevel: RewardTable | null = null;

  for (const item of rewardsTable) {
    if (item.endPlace < investorPlace && (!nextRewardLevel || item.endPlace > nextRewardLevel.endPlace)) {
      nextRewardLevel = item;
    }
  }

  const minPoints = nextRewardLevel
    ? await taskProgressModel.getMinPlacePoints(questId, nextRewardLevel?.startPlace, nextRewardLevel?.endPlace)
    : 0;

  return {
    rewards: nextRewardLevel?.rewards || [],
    points: minPoints + 1,
  };
};

const getLuckyDrawIsWinner = async (questType: QuestType, questId: number, investorId?: number) => {
  if (questType !== QuestType.LuckyDraw || !investorId) {
    return false;
  }
  return Boolean(await luckyDrawProgressModel.getByInvestorIdAndLoyaltyProjectId(investorId, questId));
};

const getLuckyDrawEligibleUsersCount = (questType: QuestType, questId: number, threshold?: number | null) => {
  if (questType !== QuestType.LuckyDraw || !threshold) return 0;

  return taskProgressModel.getLuckyDrawEligibleUsersCount(questId, threshold);
};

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

export async function getProjectRewards(loyaltyProject: LoyaltyProject) {
  const rewards: Rewards = {
    tokens: [],
  };

  const loyaltyRewards = await loyaltyRewardModel.getAllByProjectId(loyaltyProject.id);
  for (const loyaltyReward of loyaltyRewards) {
    const existingRewardIndex = rewards.tokens.findIndex((token) => token.symbol === loyaltyReward.contract.symbol);
    if (existingRewardIndex !== -1) {
      const count =
        loyaltyReward.endPlace === loyaltyReward.startPlace
          ? 1
          : loyaltyReward?.endPlace - loyaltyReward?.startPlace + 1;
      rewards.tokens[existingRewardIndex].amount += loyaltyReward.amount * count;
    } else {
      rewards.tokens.push({
        symbol: loyaltyReward.contract.symbol,
        amount: loyaltyReward.amount,
        logo: loyaltyReward.contract.logo,
      });
    }
  }

  return rewards;
}
