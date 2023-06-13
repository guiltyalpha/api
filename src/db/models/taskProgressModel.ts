import { getRepository } from 'typeorm';
import { LoyaltyTask, TaskProgress } from '../entity';
import { TaskProgressBody } from '../types/interfaces/taskProgress';
import { DailyStatus, DailyTaskProgressBody } from '../types/interfaces/taskProgress/dailyTask.types';
import { LoyaltyTaskType } from '../../shared/types/interfaces/loyalty';
import { DailyTaskBody } from '../../shared/types/interfaces/loyalty/tasks';
import { Repository } from 'typeorm/repository/Repository';

interface CreateTaskProgress {
  investorId: number;
  loyaltyProjectId: number;
  loyaltyTaskId: number;
  json: TaskProgressBody;
}

interface UpdateTaskProgress {
  id: number;
  json: TaskProgressBody;
}

interface AddDailyTask {
  id: number;
  json: DailyTaskProgressBody;
}

interface UpdateDailyTask {
  id: number;
  json: DailyTaskProgressBody[];
}

export class TaskProgressModel {
  async findOrCreateTaskProgress(investorId: number, loyaltyTask: LoyaltyTask) {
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
    });
  }

  async findOrCreateTaskProgressForCustomWebhook(investorId: number, loyaltyTask: LoyaltyTask) {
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
      json: loyaltyTask.body as any,
      earnedPoints: loyaltyTask.points,
      earnedAdditionalPoints: 0,
    });
  }

  async completeTask(taskProgress: TaskProgress, loyaltyTask: LoyaltyTask, requestBody: any) {
    const subTask = (loyaltyTask.body as DailyTaskBody).subTasks.find((subTask) => subTask.id === requestBody.id);
    const repository: Repository<TaskProgress> = getRepository(TaskProgress);

    if (loyaltyTask.type === LoyaltyTaskType.Daily) {
      (requestBody as DailyTaskProgressBody).status = DailyStatus.Confirmed;
      taskProgress.json.push({
        ...requestBody,
        status: DailyStatus.Confirmed,
      });
      taskProgress.earnedAdditionalPoints += subTask!.points;
    }

    if (
      (taskProgress.loyaltyTask.body as DailyTaskBody).subTasks.length ===
      taskProgress.json.filter((subTask) => subTask.status === DailyStatus.Confirmed).length
    ) {
      taskProgress.completedAt = new Date();
      taskProgress.earnedPoints = taskProgress.earnedAdditionalPoints;
    }

    await repository.update(taskProgress.id, {
      json: taskProgress.json,
      earnedAdditionalPoints: taskProgress.earnedAdditionalPoints,
      completedAt: taskProgress.completedAt ? taskProgress.completedAt : null,
      earnedPoints: taskProgress.earnedPoints ? taskProgress.earnedPoints : 0,
    });
    return taskProgress;
  }

  async updateOrCreateTaskProgress(
    investorId: number,
    loyaltyTask: LoyaltyTask,
    requestBody: any,
  ) {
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

    const subTask = (loyaltyTask.body as DailyTaskBody).subTasks.find((subTask) => subTask.id === requestBody.id);

    if (taskProgress) {
      if (loyaltyTask.type === LoyaltyTaskType.Daily) {
        (requestBody as DailyTaskProgressBody).status = DailyStatus.Confirmed;
        taskProgress.json.push({
          ...requestBody,
          status: DailyStatus.Confirmed,
        });
        taskProgress.earnedAdditionalPoints += subTask!.points;
      }

      if (
        (taskProgress.loyaltyTask.body as DailyTaskBody).subTasks.length ===
        taskProgress.json.filter((subTask) => subTask.status === DailyStatus.Confirmed).length
      ) {
        taskProgress.completedAt = new Date();
        taskProgress.earnedPoints = taskProgress.earnedAdditionalPoints;
      }

      await repository.update(taskProgress.id, {
        json: taskProgress.json,
        earnedAdditionalPoints: taskProgress.earnedAdditionalPoints,
        // TODO: fix this, completedAt is always null
        completedAt: taskProgress.completedAt ? taskProgress.completedAt : null,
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
    });

    return await newTaskProgress.completedAt;
  }

  getByInvestor(investorId): Promise<TaskProgress[] | undefined> {
    return getRepository(TaskProgress).find({
      where: {
        investorId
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
