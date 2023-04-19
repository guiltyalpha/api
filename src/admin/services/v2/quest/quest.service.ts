import { WrongParameterError } from '../../../errors';
import { QuestProjectModel, questProjectModel } from '../../../../db/models/v2/questProjectModel.model';
import { CreateQuestProjectDto, UpdateQuestProjectDto } from '../../../dto/QuestProject.dto';
import { updateEndUnlimitedProgramDate } from '../../loyalty/updateProgress/questUnlimitedProgress';
import { createOrReplaceRewards, createRewards } from '../../loyalty/rewards';
import { QuestTaskService, questTaskService } from '../questTask/questTask.service';
import { questPartnerProjectModel, QuestPartnerProjectModel } from '../../../../db/models/v2/questPartnerProject.model';
import { QuestProject } from '../../../../db/entity';

export class QuestService {
  constructor(
    private readonly questTaskService: QuestTaskService,
    private readonly questProjectModel: QuestProjectModel,
    private readonly questPartnerProjectModel: QuestPartnerProjectModel,
  ) {}

  private async dataToQuestProjectEntity(data: CreateQuestProjectDto): Promise<QuestProject> {
    const project = new QuestProject();
    project.projectDescription = data.projectDescription;
    project.shortDescription = data.shortDescription;
    project.socialDescription = data.socialDescription;
    project.projectName = data.projectName;
    project.linkTitle = data.linkTitle;
    project.startAt = data.startAt;
    project.endAt = data.endAt;
    project.visible = data.visible === false ? false : true;
    project.featured = data.featured === true ? true : data.featured;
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
      project.partnerProjects = await this.questPartnerProjectModel.getByIds(data.partnerIds);
    }

    return project;
  }

  public async getQuestProjects() {
    return await questProjectModel.getAll();
  }

  public async getQuestProject(id: QuestProject['id']) {
    return await questProjectModel.getById(id);
  }

  public async createQuestProjectEntity(data: CreateQuestProjectDto) {
    if (data.sortOrder) {
      let counter: number = data.sortOrder;
      while (await questProjectModel.getBySortOrder(counter)) {
        counter++;
      }
      const startValue = data.sortOrder;
      const endValue = counter;
      await questProjectModel.incrementSortOrderForQuestProjects(startValue, endValue);
    }

    const questProjectEntity = await this.dataToQuestProjectEntity(data);
    questProjectEntity.localizationId = `${Date.now().toString(36)} - ${Math.random().toString(36).substring(2)}`;
    const savedProject = await questProjectModel.create(questProjectEntity);
    if (data?.tasks && data?.tasks.length > 0) {
      data.tasks.forEach((taskData) => {
        questTaskService.createQuestTask(savedProject.id, taskData);
      });
    }

    if (data?.rewards && data?.rewards.length > 0) {
      await createRewards(data?.rewards, savedProject.id);
    }

    return { projectId: savedProject.id, localizationId: savedProject.localizationId };
  }

  async updateQuestProject(id: QuestProject['id'], dataDto: UpdateQuestProjectDto) {
    const loyaltyProject = await this.questProjectModel.getById(id);

    if (!loyaltyProject) throw new WrongParameterError(`project doesn't exist`);

    if (dataDto.partnerIds && dataDto.partnerIds.length > 0) {
      loyaltyProject.partnerProjects = await this.questPartnerProjectModel.getByIds(dataDto.partnerIds);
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
    await this.questProjectModel.update(updatedProject);

    if (dataDto?.rewards && dataDto?.rewards.length > 0) {
      await createOrReplaceRewards(id, dataDto?.rewards);
    }
  }

  public async deleteQuestProjectEntity(id: QuestProject['id']) {
    const questProjectEntity = await questProjectModel.getById(id);

    if (!questProjectEntity) throw new WrongParameterError(`project doesn't exist`);

    return questProjectModel.delete(id);
  }
}

export const questService = new QuestService(questTaskService, questProjectModel, questPartnerProjectModel);
