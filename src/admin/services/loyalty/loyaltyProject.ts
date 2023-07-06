import { LoyaltyProject } from '../../../db/entity/LoyaltyProject';
import { loyaltyProjectModel, partnerProjectModel } from '../../../db/models';
import { WrongParameterError } from '../../errors';
import { createLoyaltyTask } from './loyaltyTask';
import { CreateLoyaltyProjectDto, UpdateLoyaltyProjectDto } from '../../types/dto/loyalty/LoyaltyProjectDto';
import { updateEndUnlimitedProgramDate } from './updateProgress/questUnlimitedProgress';
import { createOrReplaceRewards, createRewards } from './rewards';
import { QuestType } from '../../types/interfaces/loyalty';

const dataToLoyaltyProject = async (data: CreateLoyaltyProjectDto) => {
  const project = new LoyaltyProject();
  project.projectDescription = data.projectDescription;
  project.shortDescription = data.shortDescription;
  project.socialDescription = data.socialDescription;
  project.projectName = data.projectName;
  project.linkTitle = data.linkTitle;
  project.startAt = data.startAt;
  project.endAt = data.endAt;
  project.visible = !!data.visible;
  project.featured = !!data.featured;
  project.preview_img = data.preview_img || null;
  project.body = {
    scoreboardRewards: {
      rewards: (data.scoreboardRewards as any) || [],
      minTokenAmount: data.tokensAmount || 0,
    },
    luckyDrawRewards: {
      rewards: (data.luckyDrawRewards as any) || [],
      minTokenAmount: data.tokensAmount || 0,
      eligibleUsersCount: data.eligibleUsersCount || 0,
      luckyDrawThreshold: data.luckyDrawThreshold || 0,
    },
    guaranteedRewards: {
      rewards: (data.guaranteedRewards as any) || [],
      minTokenAmount: data.tokensAmount || 0,
      guaranteedThreshold: data.guaranteedThreshold || 0,
    },
  };

  if (data.sortOrder) {
    project.sortOrder = data.sortOrder;
  }

  if (data.claimingStartAt) {
    project.claimingStartAt = data.claimingStartAt;
  }

  if (data.title) {
    project.title = data.title;
  }

  if (data.tokensAmount) {
    project.body.minTokenAmount = data.tokensAmount;
  }

  if (data.claimingStartAt) {
    project.claimingStartAt = data.claimingStartAt;
  }

  if (data.claimingEndAt) {
    project.claimingEndAt = data.claimingEndAt;
  }

  if (data.partnerIds.length > 0) {
    project.partnerProjects = await partnerProjectModel.getByIds(data.partnerIds);
  }

  return project;
};

export const getLoyaltyProjects = async () => {
  return await loyaltyProjectModel.getAll();
};

export const getLoyaltyProject = async (id: LoyaltyProject['id']) => {
  return await loyaltyProjectModel.getById(id);
};

export const createLoyaltyProject = async (data: CreateLoyaltyProjectDto) => {
  if (data.sortOrder) {
    let counter: number = data.sortOrder;
    while (await loyaltyProjectModel.getBySortOrder(counter)) {
      counter++;
    }
    const startValue = data.sortOrder;
    const endValue = counter;
    await loyaltyProjectModel.incrementSortOrderForLoyaltyProjects(startValue, endValue);
  }

  const loyaltyProject = await dataToLoyaltyProject(data);
  loyaltyProject.localizationId = `${Date.now().toString(36)} - ${Math.random().toString(36).substring(2)}`;
  const savedProject = await loyaltyProjectModel.create(loyaltyProject);
  if (data?.loyaltyTasks && data?.loyaltyTasks.length > 0) {
    data.loyaltyTasks.forEach((taskData) => {
      createLoyaltyTask(savedProject.id, taskData);
    });
  }

  if (data?.scoreboardRewards && data?.scoreboardRewards.length > 0) {
    await createRewards(data?.scoreboardRewards, savedProject.id);
  }

  if (data?.luckyDrawRewards && data?.luckyDrawRewards.length > 0) {
    await createRewards(data?.luckyDrawRewards, savedProject.id);
  }

  if (data?.guaranteedRewards && data?.guaranteedRewards.length > 0) {
    await createRewards(data?.guaranteedRewards, savedProject.id);
  }

  return { projectId: savedProject.id, localizationId: savedProject.localizationId };
};

export const updateLoyaltyProject = async (id: LoyaltyProject['id'], dataDto: UpdateLoyaltyProjectDto) => {
  const loyaltyProject = await loyaltyProjectModel.getById(id);

  if (!loyaltyProject) throw new WrongParameterError(`project doesn't exist`);

  if (dataDto.partnerIds && dataDto.partnerIds.length > 0) {
    loyaltyProject.partnerProjects = await partnerProjectModel.getByIds(dataDto.partnerIds);
    delete dataDto.partnerIds;
  }

  if (dataDto.endAt && dataDto.endAt !== loyaltyProject.endAt) {
    const unlimitedTasks =
      loyaltyProject.loyaltyTasks?.filter(
        (aLoyaltyTask) =>
          'additionalProgram' in aLoyaltyTask.body &&
          aLoyaltyTask.body.additionalProgram &&
          !aLoyaltyTask.body.additionalProgram.individualDuration,
      ) || [];

    if (unlimitedTasks.length) {
      await updateEndUnlimitedProgramDate(
        unlimitedTasks.map((task) => task.id),
        dataDto.endAt,
      );
    }
  }

  const updatedProject = { ...loyaltyProject, ...dataDto } as LoyaltyProject;

  if (dataDto.luckyDrawThreshold || dataDto.luckyDrawThreshold === 0) {
    updatedProject.body.luckyDrawRewards.luckyDrawThreshold = dataDto.luckyDrawThreshold;
    delete dataDto.luckyDrawThreshold;
  }

  if (dataDto.eligibleUsersCount || dataDto.eligibleUsersCount === 0) {
    updatedProject.body.luckyDrawRewards.eligibleUsersCount = dataDto.eligibleUsersCount;
    delete dataDto.eligibleUsersCount;
  }

  if (dataDto.minTokenAmount || dataDto.minTokenAmount === 0) {
    const type = dataDto.projectType ?? loyaltyProject.projectType;
    if (type === QuestType.Scoreboard) {
      updatedProject.body['scoreboardRewards'].minTokenAmount = dataDto.minTokenAmount;
    } else if (type === QuestType.LuckyDraw) {
      updatedProject.body['luckyDrawRewards'].minTokenAmount = dataDto.minTokenAmount;
    } else if (type === QuestType.Guaranteed) {
      updatedProject.body['guaranteedRewards'].minTokenAmount = dataDto.minTokenAmount;
    }
    delete dataDto.minTokenAmount;
  }

  await loyaltyProjectModel.update(updatedProject);

  if (dataDto?.scoreboardRewards && dataDto?.scoreboardRewards.length > 0) {
    await createOrReplaceRewards(id, dataDto?.scoreboardRewards);
  }

  if (dataDto?.luckyDrawRewards && dataDto?.luckyDrawRewards.length > 0) {
    await createOrReplaceRewards(id, dataDto?.luckyDrawRewards);
  }

  if (dataDto?.guaranteedRewards && dataDto?.guaranteedRewards.length > 0) {
    await createOrReplaceRewards(id, dataDto?.guaranteedRewards);
  }
  return loyaltyProjectModel.getById(id);
};

export const deleteLoyaltyProject = async (id: LoyaltyProject['id']) => {
  const loyaltyProject = await loyaltyProjectModel.getById(id);

  if (!loyaltyProject) throw new WrongParameterError(`project doesn't exist`);

  return loyaltyProjectModel.delete(id);
};
