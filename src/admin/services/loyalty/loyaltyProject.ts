import { LoyaltyProject } from '../../../db/entity/LoyaltyProject';
import { loyaltyProjectModel, partnerProjectModel } from '../../../db/models';
import { WrongParameterError } from '../../errors';
import { createLoyaltyTask } from './loyaltyTask';
import {
  CreateLoyaltyProjectDto,
  UpdateLoyaltyProjectDto,
} from '../../../db/types/interfaces/loyalty/LoyaltyProjectDto';
import { updateEndUnlimitedProgramDate } from './updateProgress/questUnlimitedProgress';
import { QuestType } from '../../../db/types/interfaces/loyalty';
import { getClaimingDates } from '../../../db/helpers/claimingDates';

const dataToLoyaltyProject = async (data: CreateLoyaltyProjectDto) => {
  const project = new LoyaltyProject();
  project.description = data.description;
  project.socialDescription = data.socialDescription;
  project.projectName = data.projectName;
  project.linkTitle = data.linkTitle;
  project.startAt = data.startAt;
  project.endAt = data.endAt;
  project.projectType = data.projectType ?? QuestType.Scoreboard;
  project.visible = !!data.visible;
  project.featured = !!data.featured;
  project.preview_img = data.preview_img || null;

  const claimingDates = getClaimingDates({
    claimingDates: { start: data.claimingStartAt, end: data.claimingEndAt },
    questEndAt: project.endAt,
  });

  project.claimingStartAt = claimingDates.start;

  project.claimingEndAt = claimingDates.end;

  if (data.sortOrder) {
    project.sortOrder = data.sortOrder;
  }

  if (data.title) {
    project.title = data.title;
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
  const savedProject = await loyaltyProjectModel.create(loyaltyProject);
  if (data?.loyaltyTasks && data?.loyaltyTasks.length > 0) {
    data.loyaltyTasks.forEach((taskData) => {
      createLoyaltyTask(savedProject.id, taskData);
    });
  }

  return { projectId: savedProject.id };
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

  const claimingDates = getClaimingDates({
    claimingDates: { start: dataDto.claimingStartAt, end: dataDto.claimingEndAt },
    oldClaimingDates: { start: loyaltyProject.claimingStartAt, end: loyaltyProject.claimingEndAt },
    questEndAt: dataDto.endAt || loyaltyProject.endAt,
  });

  const updatedProject = {
    ...loyaltyProject,
    ...dataDto,
    claimingStartAt: claimingDates.start,
    claimingEndAt: claimingDates.end,
  } as LoyaltyProject;

  if (dataDto.threshold === 0) {
    updatedProject.threshold = dataDto.threshold;
    delete dataDto.threshold;
  }

  await loyaltyProjectModel.update(updatedProject);
  return loyaltyProjectModel.getById(id);
};

export const deleteLoyaltyProject = async (id: LoyaltyProject['id']) => {
  const loyaltyProject = await loyaltyProjectModel.getById(id);

  if (!loyaltyProject) throw new WrongParameterError(`project doesn't exist`);

  return loyaltyProjectModel.delete(id);
};
