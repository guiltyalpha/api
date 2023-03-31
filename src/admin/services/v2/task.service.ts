import { QuestTaskBody } from '../../../db/entity/v2/QuestTaskBody';
import { LoyaltyProject, LoyaltyTask } from '../../../db/entity';
import { QuestTaskEntity } from '../../../db/entity/v2/QuestTask.entity';
import { CreateLoyaltyTaskDto, UpdateLoyaltyTaskDto } from '../../types/dto/loyalty/LoyaltyTaskDto';
import { getLoyaltyProject } from '../loyalty/loyaltyProject';
import { WrongParameterError } from '../../errors';
import { getRepository } from 'typeorm';
import { Repository } from 'typeorm/repository/Repository';
import { twitterApiService } from '../../../shared/services/apis/twitter/twitterApiService';
import { QuestProjectEntity } from '../../../db/entity/v2/QuestProject.entity';
import { QuestTaskType } from '../../types/interfaces/v2/quest.types';

class TaskService {
  constructor(
    private readonly questTaskEntity: Repository<QuestTaskEntity>,
    private readonly questProjectEntity: Repository<QuestProjectEntity>,
  ) {}

  questTaskMapping(task: QuestTaskEntity, data) {
    task.title = data.title;
    task.points = data.points;
    task.startAt = data.startAt || null;
    task.endAt = data.endAt || null;
    task.type = data.type;
    const body = this.bodyMapping(data.type, data);
    if (body) {
      task.body = body;
    }
    task.description = data.description;

    return task;
  }

  questTaskBodyMapping(aTask: QuestTaskEntity) {
    const fields = this.bodyMapping(aTask.type, aTask.body);

    return {
      id: aTask.id,
      title: aTask.title,
      points: aTask.points,
      startAt: aTask.startAt,
      endAt: aTask.endAt,
      type: aTask.type,
      ...fields,
    };
  }

  bodyMapping(type: QuestTaskType, data): QuestTaskBody | undefined {
    switch (type) {
      case QuestTaskType.VisitLink:
        // case QuestTaskType.Medium:
        return {
          link: data.link,
        };
      case QuestTaskType.ReferralLink:
        return {
          redirectLink: data.redirectLink,
        };
      case QuestTaskType.OpenQuiz:
        return {
          answers: data.answers,
        };
      case QuestTaskType.FollowTwitter:
        return {
          username: data.username,
          userId: data.userId,
        };
      case QuestTaskType.MentionTwitter:
        return {
          userId: data.mentionUserId,
          username: data.mentionUserName,
          additionalProgram: data.additionalProgram || null,
        };
      case QuestTaskType.ReTweetTwitter:
        return {
          tweetId: data.tweetId,
        };
      case QuestTaskType.ReTweetQuoteTwitter:
        return {
          tweetId: data.tweetId,
          additionalProgram: data.additionalProgram || null,
        };
      case QuestTaskType.JoinDiscord:
        return {
          chatId: data.serverId,
          inviteLink: data.inviteLink,
        };
      case QuestTaskType.RoleDiscord:
        return {
          serverId: data.serverId,
          roleId: data.roleId,
          roleName: data.roleName,
        };
      case QuestTaskType.JoinTelegram:
        return {
          chatId: data.chatId,
          inviteLink: data.inviteLink,
        };
      case QuestTaskType.SignUp:
        return {
          isOnboardingTask: data.isOnboardingTask,
          onboardingTitle: data.onboardingTitle,
          onboardingDescription: data.onboardingDescription,
        };
      case QuestTaskType.WatchVideo:
        return {
          videoId: data.videoId,
          onboardingTitle: data.onboardingTitle,
          onboardingDescription: data.onboardingDescription,
          isOnboardingTask: data.isOnboardingTask,
        };
      case QuestTaskType.CompletedOnboarding:
        return {
          isOnboardingTask: true,
          buttonText: data.buttonText,
          linkTitle: data.linkTitle,
        };
    }
  }

  async createLoyaltyTask(loyaltyProjectId: QuestProjectEntity['id'], createTaskDto: CreateLoyaltyTaskDto) {
    const loyaltyProject = await getLoyaltyProject(loyaltyProjectId);
    if (!loyaltyProject) throw new WrongParameterError(`loyaltyProject doesn't exist`);

    if (createTaskDto.type === QuestTaskType.MentionTwitter && !createTaskDto.mentionUserId) {
      createTaskDto.mentionUserId = await twitterApiService.fetchTwitterIdByUsername(createTaskDto.mentionUserName);
    }

    if (createTaskDto.type === QuestTaskType.FollowTwitter && !createTaskDto.userId) {
      createTaskDto.userId = await twitterApiService.fetchTwitterIdByUsername(createTaskDto.username);
    }

    if (createTaskDto.type === QuestTaskType.Partner && !createTaskDto.partnerTask.projectLink) {
      createTaskDto.partnerTask.projectLink = await this.getPartnerLinkTitle(createTaskDto.partnerTask.projectId);
    }
    if (createTaskDto.type === QuestTaskType.CompletedOnboarding) {
      createTaskDto.points = 0;
    }

    const questTask = this.dataToLoyaltyTask(createTaskDto);
    questTask.projectId = loyaltyProjectId;
    const savedLoyaltyProject = await this.questTaskEntity.save(questTask);

    return { taskId: savedLoyaltyProject.id };
  }

  async getPartnerLinkTitle(partnerId: number) {
    const loyaltyProject = await getRepository(LoyaltyProject).findOne(partnerId);
    if (!loyaltyProject) throw new WrongParameterError(`loyaltyProject doesn't exist`);
    return loyaltyProject.linkTitle;
  }

  dataToLoyaltyTask(createTaskDto: CreateLoyaltyTaskDto) {
    return this.questTaskMapping(new QuestTaskEntity(), createTaskDto);
  }

  async updateLoyaltyTask(
    loyaltyProjectId: QuestProjectEntity['id'],
    questTasId: QuestTaskEntity['id'],
    updateTaskDto: UpdateLoyaltyTaskDto,
  ) {
    const questTas = await this.getLoyaltyTaskWithBody(loyaltyProjectId, questTasId);

    if (
      updateTaskDto.type === QuestTaskType.MentionTwitter &&
      !updateTaskDto.mentionUserId &&
      updateTaskDto.mentionUserName
    ) {
      updateTaskDto.mentionUserId = await twitterApiService.fetchTwitterIdByUsername(updateTaskDto.mentionUserName);
    }

    if (updateTaskDto.type === QuestTaskType.FollowTwitter && !updateTaskDto.userId && updateTaskDto.username) {
      updateTaskDto.userId = await twitterApiService.fetchTwitterIdByUsername(updateTaskDto.username);
    }
    if (updateTaskDto.type && updateTaskDto.type !== questTas.type && !this.isBodyValid(updateTaskDto))
      throw new WrongParameterError(`body doesn't have required fields with this type`);

    const updatedLoyaltyTask = this.questTaskMapping(questTas, { ...questTas, ...questTas.body, ...updateTaskDto });

    return this.questTaskEntity.save(updatedLoyaltyTask);
  }

  async getLoyaltyTasks(loyaltyProjectId: QuestProjectEntity['id']) {
    const loyaltyProject = await getLoyaltyProject(loyaltyProjectId);
    if (!loyaltyProject) throw new WrongParameterError(`loyaltyProject doesn't exist`);

    const questTass = await this.questTaskEntity.find({
      where: {
        loyaltyProjectId,
      },
    });

    return questTass.map((aTask) => this.questTaskBodyMapping(aTask));
  }

  async getLoyaltyTask(loyaltyProjectId: LoyaltyProject['id'], questTasId: LoyaltyTask['id']) {
    const questTas = await this.getLoyaltyTaskWithBody(loyaltyProjectId, questTasId);

    return this.questTasBodyMapping(questTas);
  }

  async getLoyaltyTaskWithBody(loyaltyProjectId: QuestProjectEntity['id'], questTasId: QuestTaskEntity['id']) {
    const loyaltyProject = await getLoyaltyProject(loyaltyProjectId);
    if (!loyaltyProject) throw new WrongParameterError(`loyaltyProject doesn't exist`);

    const questTas = await this.questTaskEntity.findOne({
      where: {
        loyaltyProjectId,
        id: questTasId,
      },
    });

    if (!questTas) throw new WrongParameterError(`questTas doesn't exist`);

    return questTas;
  }

  questTasBodyMapping(aTask: QuestTaskEntity) {
    const fields = this.bodyMapping(aTask.type, aTask.body);

    return {
      id: aTask.id,
      title: aTask.title,
      points: aTask.points,
      startAt: aTask.startAt,
      endAt: aTask.endAt,
      type: aTask.type,
      ...fields,
    };
  }

  isBodyValid(updateTaskDto: UpdateLoyaltyTaskDto) {
    if (!updateTaskDto.type) return false;

    let isValidBody = true;
    const newBody = this.bodyMapping(updateTaskDto.type, updateTaskDto);

    if (newBody) {
      Object.keys(newBody).forEach((aKey) => {
        if (newBody[aKey] === undefined) isValidBody = false;
      });
    }

    return isValidBody;
  }

  async deleteLoyaltyTask(loyaltyProjectId: LoyaltyProject['id'], questTasId: LoyaltyTask['id']) {
    const questTas = await this.getLoyaltyTask(loyaltyProjectId, questTasId);
    return getRepository(LoyaltyTask).delete(questTas.id);
  }
}

export const taskService = new TaskService(getRepository(QuestTaskEntity), getRepository(QuestProjectEntity));
