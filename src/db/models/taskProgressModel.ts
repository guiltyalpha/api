import { getRepository } from 'typeorm';
import { LoyaltyTask, TaskProgress } from '../entity';
import { TaskProgressBody } from '../types/interfaces/taskProgress';
import { DailyTaskProgressBody } from '../types/interfaces/taskProgress/dailyTask.types';
import { SuggestionStatus } from '../../shared/types/interfaces/loyalty';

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
TaskProgress;
export class TaskProgressModel {
  async findOrCreateTaskProgress(
    investorId: number,
    loyaltyTask: LoyaltyTask,
    requestBody: any,
  ): Promise<TaskProgress> {
    console.log('loyaltyTask', loyaltyTask);
    const taskProgress = await getRepository(TaskProgress).findOne({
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

    if (taskProgress) {
      if (loyaltyTask.type === 'daily') {
        (requestBody as DailyTaskProgressBody).status = SuggestionStatus.OnReview;
        taskProgress.json = [
          ...taskProgress.json,
          {
            ...requestBody,
            status: SuggestionStatus.OnReview,
          },
        ];
      }
      return taskProgress;
    }

    if (loyaltyTask.type === 'daily') {
      (requestBody as DailyTaskProgressBody).status = SuggestionStatus.OnReview;
    }

    const taskProgressNew: any = await getRepository(TaskProgress).save({
      investorId,
      loyaltyTaskId: loyaltyTask.id,
      loyaltyProjectId: loyaltyTask.loyaltyProjectId,
      json: [requestBody],
    });

    return taskProgressNew;
  }

  getByInvestorIdAndTaskId(investorId: number, loyaltyTaskId: number) {
    return getRepository(TaskProgress).findOne({
      where: {
        investorId,
        loyaltyTaskId,
      },
    });
  }

  getByInvestorAndProjectId(investorId, loyaltyProjectId): Promise<TaskProgress | undefined> {
    return getRepository(TaskProgress).findOne({
      where: {
        investorId,
        loyaltyProjectId,
      },
    });
  }

  findById(id: number) {
    return getRepository(TaskProgress).findOne(id);
  }

  create({ loyaltyProjectId, loyaltyTaskId, investorId, json }: CreateTaskProgress) {
    return getRepository(TaskProgress).save({
      loyaltyProjectId,
      loyaltyTaskId,
      investorId,
      json,
    });
  }

  update({ id, json }: UpdateTaskProgress) {
    return getRepository(TaskProgress).update(id, { json });
  }

  async addDailyTask({ id, json }: AddDailyTask) {
    const getAllDailyTasks = await getRepository(TaskProgress).findOne(id);
    return getRepository(TaskProgress).update(id, { json: [...getAllDailyTasks!.json, json] });
  }

  async updateDailyTask({ id, json }: UpdateDailyTask) {
    return getRepository(TaskProgress).update(id, {
      json,
    });
  }
}

export const taskProgressModel = new TaskProgressModel();
