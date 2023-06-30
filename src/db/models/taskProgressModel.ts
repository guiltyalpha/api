import { FindConditions, FindOneOptions, ObjectLiteral, getRepository } from 'typeorm';
import { LoyaltyTask, TaskProgress } from '../entity';
import { DailyStatus, DailyTaskProgressBody } from '../types/interfaces/taskProgress/dailyTask.types';
import { LoyaltyTaskType, SuggestionStatus } from '../types/interfaces/loyalty';
import { DailyTaskBody, FulfilledLoyaltyTaskBody } from '../types/interfaces/loyalty/tasks';
import { Repository } from 'typeorm/repository/Repository';
import { TaskProgressType } from '../types/interfaces/taskProgress';
import { OpenQuizProgressBody, OpenQuizTypesStatus } from '../types/interfaces/taskProgress/openQuizProgressBody';

export interface IUpdateOrCreateOpenQuizTaskProgress {
  taskProgress: TaskProgress;
  completed: boolean;
}

export class TaskProgressModel {
  async findOrCreateInviteTaskProgress(investorId: number, loyaltyTask: LoyaltyTask, body) {
    const repository: Repository<TaskProgress> = getRepository(TaskProgress);

    const taskProgress = await repository.findOne({
      where: {
        investorId,
        loyaltyTaskId: loyaltyTask.id,
      },
    });

    if (taskProgress) return taskProgress;

    return await repository.save({
      investorId,
      loyaltyTaskId: loyaltyTask.id,
      loyaltyProjectId: loyaltyTask.loyaltyProjectId,
      json: body,
      earnedAdditionalPoints: 0,
      type: TaskProgressType.INVITE,
    });
  }
  async findOrCreateDailyTaskProgress(investorId: number, loyaltyTask: LoyaltyTask) {
    const repository: Repository<TaskProgress> = getRepository(TaskProgress);

    const taskProgress = await repository.findOne({
      where: {
        investorId,
        loyaltyTaskId: loyaltyTask.id,
      },
    });

    if (taskProgress) return taskProgress;

    return await repository.save({
      investorId,
      loyaltyTaskId: loyaltyTask.id,
      loyaltyProjectId: loyaltyTask.loyaltyProjectId,
      json: [],
      earnedAdditionalPoints: 0,
      type: TaskProgressType.DAILY,
    });
  }
  async findOrCreateTaskProgressForCustomWebhook(investorId: number, loyaltyTask: LoyaltyTask, requestBody) {
    const repository: Repository<TaskProgress> = getRepository(TaskProgress);

    const taskProgress = await repository.findOne({
      where: {
        investorId,
        loyaltyTaskId: loyaltyTask.id,
      },
    });

    if (taskProgress) return taskProgress;

    return await repository.save({
      investorId,
      loyaltyTaskId: loyaltyTask.id,
      loyaltyProjectId: loyaltyTask.loyaltyProjectId,
      json: requestBody,
      earnedPoints: loyaltyTask.points,
      earnedAdditionalPoints: 0,
      type: TaskProgressType.CUSTOM_WEBHOOK,
    });
  }
  async updateOrCreateDailyTaskProgress(investorId: number, loyaltyTask: LoyaltyTask, requestBody: any) {
    const repository: Repository<TaskProgress> = getRepository(TaskProgress);

    const taskProgress = await repository.findOne({
      where: {
        investorId,
        loyaltyTaskId: loyaltyTask.id,
      },
      join: {
        alias: 'taskProgress',
        leftJoinAndSelect: {
          loyaltyTask: 'taskProgress.loyaltyTask',
        },
      },
    });

    const subTask = (loyaltyTask.body as DailyTaskBody).subTasks.find(
      (subTask) =>
        new Date(subTask.startAt).getTime() <= new Date().getTime() &&
        new Date().getTime() <= new Date(subTask.endAt).getTime(),
    );
    if (!subTask) return null;

    if (taskProgress) {
      if (loyaltyTask.type === LoyaltyTaskType.Daily) {
        (requestBody as DailyTaskProgressBody).status = DailyStatus.Confirmed;
        (taskProgress.json as OpenQuizProgressBody[]).push({
          ...requestBody,
          status: DailyStatus.Confirmed,
        });
        taskProgress.earnedAdditionalPoints += subTask?.points || 0;
        taskProgress.completedAt = new Date();
      }

      await repository.update(taskProgress.id, {
        json: taskProgress.json,
        earnedAdditionalPoints: taskProgress.earnedAdditionalPoints,
        completedAt: taskProgress.completedAt ? taskProgress.completedAt : new Date(),
        earnedPoints: taskProgress.earnedPoints ? taskProgress.earnedPoints : 0,
      });
      return taskProgress.completedAt;
    }

    if (loyaltyTask.type === LoyaltyTaskType.Daily) {
      (requestBody as DailyTaskProgressBody).status = DailyStatus.Confirmed;
    }

    const newTaskProgress: any = await repository.save({
      investorId,
      loyaltyTaskId: loyaltyTask.id,
      loyaltyProjectId: loyaltyTask.loyaltyProjectId,
      json: [requestBody],
      earnedAdditionalPoints: subTask?.points || 0,
      type: TaskProgressType.DAILY,
    });

    return await newTaskProgress.completedAt;
  }

  async updateOrCreateOpenQuizTaskProgress(
    investorId: number,
    loyaltyTask: LoyaltyTask,
    requestBody: any,
  ): Promise<IUpdateOrCreateOpenQuizTaskProgress> {
    const repository: Repository<TaskProgress> = getRepository(TaskProgress);
    let taskProgress = await repository.findOne({ investorId, loyaltyTaskId: loyaltyTask.id });

    const bodyItem = {
      questProgressId: loyaltyTask.loyaltyProjectId,
      id: taskProgress && taskProgress.json ? (taskProgress.json as OpenQuizProgressBody[]).length : 0,
      answer: requestBody.answer,
      loyaltyTaskId: loyaltyTask.id,
      status: (loyaltyTask.body as FulfilledLoyaltyTaskBody).answers
        .map((a) => a.toLowerCase())
        .includes(requestBody.answer.toLowerCase())
        ? OpenQuizTypesStatus.COMPLETED
        : OpenQuizTypesStatus.INVALID,
    } as OpenQuizProgressBody;

    const completed = bodyItem.status === OpenQuizTypesStatus.COMPLETED;
    if (!taskProgress) {
      taskProgress = await repository.save({
        investorId,
        loyaltyTaskId: loyaltyTask.id,
        loyaltyProjectId: loyaltyTask.loyaltyProjectId,
        json: [bodyItem],
        earnedPoints: completed ? loyaltyTask.points : 0,
        completedAt: completed ? new Date() : null,
        type: TaskProgressType.OPEN_QUIZ,
      });
      return { taskProgress, completed };
    }

    if (completed) {
      taskProgress.earnedPoints += loyaltyTask.points;
      taskProgress.completedAt = new Date();
    }

    (taskProgress.json as OpenQuizProgressBody[]).push(bodyItem);
    await repository.save(taskProgress);
    return { taskProgress, completed };
  }

  async createImageUploadTaskProgress(investorId: number, loyaltyTask: LoyaltyTask, imgSrc: any) {
    const repository: Repository<TaskProgress> = getRepository(TaskProgress);
    return repository.save({
      investorId,
      loyaltyTaskId: loyaltyTask.id,
      loyaltyProjectId: loyaltyTask.loyaltyProjectId,
      json: {
        imgSrc,
      },
      earnedPoints: loyaltyTask.points,
      completedAt: new Date(),
      type: TaskProgressType.IMAGE_UPLOAD,
    });
  }

  getSuggestionsByStatus(status: SuggestionStatus) {
    return getRepository(TaskProgress)
      .createQueryBuilder('taskProgress')
      .leftJoinAndSelect('taskProgress.loyaltyTask', 'loyaltyTask')
      .leftJoinAndSelect('taskProgress.investor', 'investor')
      .leftJoinAndSelect('loyaltyTask.loyaltyProject', 'loyaltyProject')
      .where('loyaltyTask.type = :type', { type: LoyaltyTaskType.Suggestion })
      .andWhere('taskProgress.json ::jsonb @> :json', { json: { status } })
      .getMany();
  }

  getSuggestionsByStatusAndIds(status: SuggestionStatus, ids: number[]) {
    return getRepository(TaskProgress)
      .createQueryBuilder('taskProgress')
      .leftJoinAndSelect('taskProgress.loyaltyTask', 'loyaltyTask')
      .where('loyaltyTask.type = :type', { type: LoyaltyTaskType.Suggestion })
      .andWhereInIds(ids)
      .andWhere('taskProgress.json ::jsonb @> :json', { json: { status } })
      .getMany();
  }

  // Base Methods
  getByConditionsWithRelations(
    conditions?: string | ObjectLiteral | FindConditions<TaskProgress> | FindConditions<TaskProgress>[],
    relations?: string[],
  ) {
    return getRepository(TaskProgress).find({ where: conditions, relations });
  }

  getByInvestor(investorId): Promise<TaskProgress[] | undefined> {
    return getRepository(TaskProgress).find({
      where: {
        investorId,
      },
    });
  }

  getByInvestorAndProjectId(investorId, loyaltyProjectId): Promise<TaskProgress[] | undefined> {
    return getRepository(TaskProgress).find({
      where: {
        investorId,
        loyaltyProjectId,
      },
    });
  }

  getByInvestorAndTaskId(investorId, loyaltyTaskId): Promise<TaskProgress | undefined> {
    return getRepository(TaskProgress).findOne({
      where: {
        investorId,
        loyaltyTaskId,
      },
    });
  }

  findById(id: number) {
    return getRepository(TaskProgress).findOne(id);
  }

  save(progresses: TaskProgress[]) {
    return getRepository(TaskProgress).save(progresses);
  }

  getCount(
    conditions?: string | ObjectLiteral | FindConditions<TaskProgress> | FindConditions<TaskProgress>[],
    relations?: string[],
  ) {
    return getRepository(TaskProgress).count({ where: conditions, relations });
  }
}

export const taskProgressModel = new TaskProgressModel();
