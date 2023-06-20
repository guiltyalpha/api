import { getRepository } from 'typeorm';
import { LoyaltyTask, TaskProgress } from '../entity';
import { DailyStatus, DailyTaskProgressBody } from '../types/interfaces/taskProgress/dailyTask.types';
import { LoyaltyTaskType } from '../../shared/types/interfaces/loyalty';
import { DailyTaskBody, FulfilledLoyaltyTaskBody } from '../../shared/types/interfaces/loyalty/tasks';
import { Repository } from 'typeorm/repository/Repository';
import {
  OpenQuizProgressBody,
  OpenQuizTypesStatus,
} from '../../server/types/interfaces/loyalty/taskProgress/taskProgress.types';
import { TaskProgressType } from '../types/interfaces/taskProgress';

export interface IUpdateOrCreateOpenQuizTaskProgress {
  taskProgress: TaskProgress;
  completed: boolean;
}

export class TaskProgressModel {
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
        taskProgress.json.push({
          ...requestBody,
          status: DailyStatus.Confirmed,
        });
        taskProgress.earnedAdditionalPoints += subTask!.points;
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
      earnedAdditionalPoints: subTask!.points,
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
      id: taskProgress && taskProgress.json ? taskProgress.json.length : 0,
      answer: requestBody.answer,
      loyaltyTaskId: loyaltyTask.id,
      status: (loyaltyTask.body as FulfilledLoyaltyTaskBody).answers
        .map((a) => a.toLowerCase())
        .includes(requestBody.answer.toLowerCase())
        ? OpenQuizTypesStatus.COMPLETED
        : OpenQuizTypesStatus.INVALID,
    } as OpenQuizProgressBody;

    const completed = bodyItem.status === OpenQuizTypesStatus.COMPLETED;
    console.log('taskProgress', taskProgress);
    console.log('taskProgress', taskProgress);
    console.log('taskProgress', taskProgress);
    console.log('taskProgress', taskProgress);
    console.log('taskProgress', taskProgress);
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
    }

    (taskProgress.json as OpenQuizProgressBody[]).push(bodyItem);
    console.log('taskProgress', taskProgress.json);
    await repository.save(taskProgress);
    return { taskProgress, completed };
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
}

export const taskProgressModel = new TaskProgressModel();
