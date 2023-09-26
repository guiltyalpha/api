import { getRepository } from 'typeorm';
import { ExperienceProgress } from '../entity';
import { ExperienceTaskType } from '../types/interfaces/ExperienceDto';

type ExperienceProgressCreateDto = {
  experienceTaskId: number;
  investorId: number;
  type: ExperienceTaskType;
  earnedPoints: number;
  body?: any;
};

export class ExperienceProgressModel {
  create(createExperienceProgressData: ExperienceProgressCreateDto) {
    const experienceProgress = getRepository(ExperienceProgress).create(createExperienceProgressData);
    return getRepository(ExperienceProgress).save(experienceProgress);
  }

  findOneByParams(params: { experieceTaskId?: number; investorId?: number; type?: string }) {
    return getRepository(ExperienceProgress).findOne({
      where: { ...params },
    });
  }
}

export const experienceProgressModel = new ExperienceProgressModel();
