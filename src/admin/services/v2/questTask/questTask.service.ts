import { QuestTaskBody } from '../../../../db/entity/v2/QuestTaskBody';
import { QuestTask } from '../../../../db/entity/QuestTask';
import { WrongParameterError } from '../../../errors';
import { getRepository } from 'typeorm';
import { Repository } from 'typeorm/repository/Repository';
import { twitterApiService } from '../../../../shared/services/apis/twitter/twitterApiService';
import { QuestProject } from '../../../../db/entity/QuestProject';
import { CreateQuestTaskDto } from '../../../dto/questTaskBody.dto';
import { questService, QuestService } from '../quest/quest.service';
import { QuestTaskType } from '../../../types/interfaces/loyalty';

export class QuestTaskService {
  constructor(
    private readonly QuestTask: Repository<QuestTask>,
    private readonly QuestProject: Repository<QuestProject>,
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

  bodyMapping(type: QuestTaskType, data): QuestTaskBody | undefined {
    switch (type) {
      case QuestTaskType.VisitLink:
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
      case QuestTaskType.QuoteReTweetTwitter:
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

  async createQuestTask(questProjectId: QuestProject['id'], createTaskDto: CreateQuestTaskDto) {
    const questProject = await this.questService.getQuestProject(questProjectId);
    if (!questProject) throw new WrongParameterError(`questProject doesn't exist`);

    if (createTaskDto.type === QuestTaskType.MentionTwitter && !createTaskDto.userId) {
      createTaskDto.userId = await twitterApiService.fetchTwitterIdByUsername(createTaskDto.username);
    }

    if (createTaskDto.type === QuestTaskType.FollowTwitter && !createTaskDto.userId) {
      createTaskDto.userId = await twitterApiService.fetchTwitterIdByUsername(createTaskDto.username);
    }

    if (createTaskDto.type === QuestTaskType.PartnerQuest && !createTaskDto.projectLink) {
      createTaskDto.projectLink = await this.getPartnerLinkTitle(createTaskDto.projectId);
    }
    if (createTaskDto.type === QuestTaskType.CompletedOnboarding) {
      createTaskDto.points = 0;
    }

    const questTask = this.dataToquestTask(createTaskDto);
    questTask.projectId = questProjectId;
    const savedLoyaltyProject = await this.QuestTask.save(questTask);

    return { taskId: savedLoyaltyProject.id };
  }

  async getPartnerLinkTitle(partnerId: number) {
    const questProject = await this.QuestProject.findOne(partnerId);
    if (!questProject) throw new WrongParameterError(`questProject doesn't exist`);
    return questProject.linkTitle;
  }

  dataToquestTask(createTaskDto: CreateQuestTaskDto) {
    return this.questTaskMapping(new QuestTask(), createTaskDto);
  }

  async updateQuestTask(
    questProjectId: QuestProject['id'],
    questTasId: QuestTask['id'],
    updateTaskDto: CreateQuestTaskDto,
  ) {
    const questTas = await this.getQuestTaskWithBody(questProjectId, questTasId);

    if (updateTaskDto.type === QuestTaskType.MentionTwitter && !updateTaskDto.userId && updateTaskDto.username) {
      updateTaskDto.userId = await twitterApiService.fetchTwitterIdByUsername(updateTaskDto.username);
    }

    if (updateTaskDto.type === QuestTaskType.FollowTwitter && !updateTaskDto.userId && updateTaskDto.username) {
      updateTaskDto.userId = await twitterApiService.fetchTwitterIdByUsername(updateTaskDto.username);
    }
    if (updateTaskDto.type && updateTaskDto.type !== questTas.type && !this.isBodyValid(updateTaskDto))
      throw new WrongParameterError(`body doesn't have required fields with this type`);

    const updatedquestTask = this.questTaskMapping(questTas, { ...questTas, ...questTas.body, ...updateTaskDto });

    return this.QuestTask.save(updatedquestTask);
  }

  async getQuestTasks(questProjectId: QuestProject['id']) {
    const questProject = await this.questService.getQuestProject(questProjectId);
    if (!questProject) throw new WrongParameterError(`questProject doesn't exist`);

    const questTass = await this.QuestTask.find({
      where: {
        questProjectId,
      },
    });

    return questTass.map((aTask) => this.questTaskBodyMapping(aTask));
  }

  async getQuestTask(questProjectId: QuestProject['id'], questTasId: QuestTask['id']) {
    const questTas = await this.getQuestTaskWithBody(questProjectId, questTasId);

    return this.questTaskBodyMapping(questTas);
  }

  async getQuestTaskWithBody(questProjectId: QuestProject['id'], questTaskId: QuestTask['id']) {
    const questProject = await this.questService.getQuestProject(questProjectId);
    if (!questProject) throw new WrongParameterError(`questProject doesn't exist`);

    const questTas = await this.QuestTask.findOne({
      where: {
        questProjectId,
        id: questTaskId,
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

  async deleteQuestTask(questProjectId: QuestProject['id'], questTaskId: QuestTask['id']) {
    const questTas = await this.getQuestTask(questProjectId, questTaskId);
    return this.QuestTask.delete(questTas.id);
  }
}

export const questTaskService = new QuestTaskService(
  getRepository(QuestTask),
  getRepository(QuestProject),
  questService,
);
