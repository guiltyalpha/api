import { getRepository } from 'typeorm';
import { ExperienceProgress } from '../entity';
import { ExperienceTaskType } from '../types/interfaces/ExperienceDto';
import { BaseRepositoryService } from './BaseRepository';

type ExperienceProgressCreateDto = {
  experienceTaskId: number;
  investorId: number;
  type: ExperienceTaskType;
  earnedPoints: number;
  body?: any;
};

export class ExperienceProgressModel extends BaseRepositoryService<ExperienceProgress> {
  constructor() {
    super(ExperienceProgress);
  }

  findOneByParams(params: { experieceTaskId?: number; investorId?: number; type?: string }) {
    return getRepository(ExperienceProgress).findOne({
      where: { ...params },
    });
  }

  findByParams(params: { experieceTaskId?: number; investorId?: number; type?: string }) {
    return getRepository(ExperienceProgress).find({
      where: { ...params },
    });
  }
}

export const experienceProgressModel = new ExperienceProgressModel();
