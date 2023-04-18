import { getRepository, Repository } from 'typeorm';

import { QuestProject, QuestTask } from '../../../db/entity';
import { twitterApiService } from '../../../shared/services/apis/twitter/twitterApiService';
import { LoyaltyTaskType } from '../../types/interfaces/loyalty';
import { WrongParameterError } from '../../errors';
import { questService, QuestService } from './loyaltyProject';
import { CreateQuestTaskDto, UpdateQuestTaskDto } from '../../dto/questTaskBody.dto';
import { QuestTaskBody } from '../../../db/entity/v2/QuestTaskBody';

export class QuestTaskService {
  constructor(
    private readonly questTaskEntity: Repository<QuestTask>,
    private readonly questProjectEntity: Repository<QuestProject>,
    private readonly questService: QuestService,
  ) {}

  questTaskMapping(task: QuestTask, data) {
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

  questTaskBodyMapping(aTask: QuestTask) {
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

  bodyMapping(type: LoyaltyTaskType, data): QuestTaskBody | undefined {
    switch (type) {
      case LoyaltyTaskType.VisitLink:
        // case QuestTaskType.Medium:
        return {
          link: data.link,
        };
      case LoyaltyTaskType.ReferralLink:
        return {
          redirectLink: data.redirectLink,
        };
      case LoyaltyTaskType.OpenQuiz:
        return {
          answers: data.answers,
        };
      case LoyaltyTaskType.FollowTwitter:
        return {
          username: data.username,
          userId: data.userId,
        };
      case LoyaltyTaskType.MentionTwitter:
        return {
          userId: data.mentionUserId,
          username: data.mentionUserName,
          additionalProgram: data.additionalProgram || null,
        };
      case LoyaltyTaskType.ReTweetTwitter:
        return {
          tweetId: data.tweetId,
        };
      case LoyaltyTaskType.QuoteReTweetTwitter:
        return {
          tweetId: data.tweetId,
          additionalProgram: data.additionalProgram || null,
        };
      case LoyaltyTaskType.JoinDiscord:
        return {
          chatId: data.serverId,
          inviteLink: data.inviteLink,
        };
      case LoyaltyTaskType.RoleDiscord:
        return {
          serverId: data.serverId,
          roleId: data.roleId,
          roleName: data.roleName,
        };
      case LoyaltyTaskType.JoinTelegram:
        return {
          chatId: data.chatId,
          inviteLink: data.inviteLink,
        };
      case LoyaltyTaskType.SignUp:
        return {
          isOnboardingTask: data.isOnboardingTask,
          onboardingTitle: data.onboardingTitle,
          onboardingDescription: data.onboardingDescription,
        };
      case LoyaltyTaskType.WatchVideo:
        return {
          videoId: data.videoId,
          onboardingTitle: data.onboardingTitle,
          onboardingDescription: data.onboardingDescription,
          isOnboardingTask: data.isOnboardingTask,
        };
      case LoyaltyTaskType.CompletedOnboarding:
        return {
          isOnboardingTask: true,
          buttonText: data.buttonText,
          linkTitle: data.linkTitle,
        };
    }
  }

  async createQuestTask(questProjectId: QuestProject['id'], createTaskDto: CreateQuestTaskDto) {
    const questProject = await this.questService.getQuestProject(questProjectId);
    if (!questProject) throw new WrongParameterError(`questProject doesn't exist`);

    if (createTaskDto.type === LoyaltyTaskType.MentionTwitter && !createTaskDto.userId) {
      createTaskDto.userId = await twitterApiService.fetchTwitterIdByUsername(createTaskDto.username);
    }

    if (createTaskDto.type === LoyaltyTaskType.FollowTwitter && !createTaskDto.userId) {
      createTaskDto.userId = await twitterApiService.fetchTwitterIdByUsername(createTaskDto.username);
    }

    if (createTaskDto.type === LoyaltyTaskType.PartnerQuest && !createTaskDto.projectLink) {
      createTaskDto.projectLink = await this.getPartnerLinkTitle(createTaskDto.projectId);
    }
    if (createTaskDto.type === LoyaltyTaskType.CompletedOnboarding) {
      createTaskDto.points = 0;
    }

    const questTask = this.dataToquestTask(createTaskDto);
    questTask.projectId = questProjectId;
    const savedLoyaltyProject = await this.questTaskEntity.save(questTask);

    return { taskId: savedLoyaltyProject.id };
  }

  async getPartnerLinkTitle(partnerId: number) {
    const questProject = await this.questProjectEntity.findOne(partnerId);
    if (!questProject) throw new WrongParameterError(`questProject doesn't exist`);
    return questProject.linkTitle;
  }

  dataToquestTask(createTaskDto: CreateQuestTaskDto) {
    return this.questTaskMapping(new QuestTask(), createTaskDto);
  }

  async updateQuestTask(
    questProjectId: QuestProject['id'],
    questTasId: QuestProject['id'],
    updateTaskDto: UpdateQuestTaskDto,
  ) {
    const questTask = await this.getQuestTaskWithBody(questProjectId, questTasId);

    if (updateTaskDto.type === LoyaltyTaskType.MentionTwitter && !updateTaskDto.userId && updateTaskDto.username) {
      updateTaskDto.userId = await twitterApiService.fetchTwitterIdByUsername(updateTaskDto.username);
    }

    if (updateTaskDto.type === LoyaltyTaskType.FollowTwitter && !updateTaskDto.userId && updateTaskDto.username) {
      updateTaskDto.userId = await twitterApiService.fetchTwitterIdByUsername(updateTaskDto.username);
    }
    if (updateTaskDto.type && updateTaskDto.type !== questTask.type && !this.isBodyValid(updateTaskDto))
      throw new WrongParameterError(`body doesn't have required fields with this type`);

    const updatedquestTask = this.questTaskMapping(questTask, { ...questTask, ...questTask.body, ...updateTaskDto });

    return this.questTaskEntity.save(updatedquestTask);
  }

  async getQuestTasks(questProjectId: QuestProject['id']) {
    const questProject = await this.questService.getQuestProject(questProjectId);
    if (!questProject) throw new WrongParameterError(`questProject doesn't exist`);

    const questTass = await this.questTaskEntity.find({
      where: {
        questProjectId,
      },
    });

    return questTass.map((aTask) => this.questTaskBodyMapping(aTask));
  }

  async getQuestTask(questProjectId: QuestProject['id'], questTaskId: QuestProject['id']) {
    const questTask = await this.getQuestTaskWithBody(questProjectId, questTaskId);

    return this.questTaskBodyMapping(questTask);
  }

  async getQuestTaskWithBody(questProjectId: QuestProject['id'], questTasId: QuestProject['id']): Promise<QuestTask> {
    const questProject = await this.questService.getQuestProject(questProjectId);
    if (!questProject) throw new WrongParameterError(`questProject doesn't exist`);

    const questTas = await this.questTaskEntity.findOne({
      where: {
        questProjectId,
        id: questTasId,
      },
    });

    if (!questTas) throw new WrongParameterError(`questTas doesn't exist`);

    return questTas;
  }

  isBodyValid(updateTaskDto: CreateQuestTaskDto) {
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

  async deleteQuestTask(questProjectId: QuestProject['id'], questTaskId: QuestProject['id']) {
    const questTas = await this.getQuestTask(questProjectId, questTaskId);
    return this.questTaskEntity.delete(questTas.id);
  }
}

export const questTaskService = new QuestTaskService(
  getRepository(QuestTask),
  getRepository(QuestProject),
  questService,
);
