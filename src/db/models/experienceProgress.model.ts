import { getRepository } from 'typeorm';
import { ExperienceProgress } from '../entity';

type ExperienceProgressCreateDto = {
  experieceId: number;
  investorId: number;
  type: string;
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
      where: { params },
    });
  }
}

export const experienceProgressModel = new ExperienceProgressModel();
