import { QuestProject } from '../../../db/entity/QuestProject';
import { questProjectModel, partnerProjectModel } from '../../../db/models';
import { WrongParameterError } from '../../errors';
import { questTaskService } from './questTask';
// import { CreateLoyaltyProjectDto, UpdateLoyaltyProjectDto } from '../../types/dto/loyalty/LoyaltyProjectDto';
import { updateEndUnlimitedProgramDate } from './updateProgress/questUnlimitedProgress';
import { createRewards, createOrReplaceRewards } from './rewards';
import { CreateQuestProjectDto, UpdateQuestProjectDto } from '../../dto/QuestProject.dto';

const dataToLoyaltyProject = async (data: CreateQuestProjectDto) => {
  const project = new QuestProject();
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
    project.tokensAmount = data.tokensAmount;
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
  return await questProjectModel.getAll();
};

export const getLoyaltyProject = async (id: QuestProject['id']) => {
  return await questProjectModel.getById(id);
};

export const createLoyaltyProject = async (data: CreateQuestProjectDto) => {
  if (data.sortOrder) {
    let counter: number = data.sortOrder;
    while (await questProjectModel.getBySortOrder(counter)) {
      counter++;
    }
    const startValue = data.sortOrder;
    const endValue = counter;
    await questProjectModel.incrementSortOrderForLoyaltyProjects(startValue, endValue);
  }

  const loyaltyProject = await dataToLoyaltyProject(data);
  loyaltyProject.localizationId = `${Date.now().toString(36)} - ${Math.random().toString(36).substring(2)}`;
  const savedProject = await questProjectModel.create(loyaltyProject);
  if (data?.tasks && data?.tasks.length > 0) {
    data.tasks.forEach((taskData) => {
      questTaskService.createQuestTask(savedProject.id, taskData);
    });
  }

  if (data?.rewards && data?.rewards.length > 0) {
    await createRewards(data?.rewards, savedProject.id);
  }

  return { projectId: savedProject.id, localizationId: savedProject.localizationId };
};

export const updateLoyaltyProject = async (id: QuestProject['id'], dataDto: UpdateQuestProjectDto) => {
  const loyaltyProject = await questProjectModel.getById(id);

  if (!loyaltyProject) throw new WrongParameterError(`project doesn't exist`);

  if (dataDto.partnerIds && dataDto.partnerIds.length > 0) {
    loyaltyProject.partnerProjects = await partnerProjectModel.getByIds(dataDto.partnerIds);
    delete dataDto.partnerIds;
  }

  if (dataDto.endAt && dataDto.endAt !== loyaltyProject.endAt) {
    const unlimitedTasks =
      loyaltyProject.tasks?.filter(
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

  const updatedProject = { ...loyaltyProject, ...dataDto } as QuestProject;
  await questProjectModel.update(updatedProject);

  if (dataDto?.rewards && dataDto?.rewards.length > 0) {
    await createOrReplaceRewards(id, dataDto?.rewards);
  }
};

export const deleteLoyaltyProject = async (id: QuestProject['id']) => {
  const loyaltyProject = await questProjectModel.getById(id);

  if (!loyaltyProject) throw new WrongParameterError(`project doesn't exist`);

  return questProjectModel.delete(id);
};
