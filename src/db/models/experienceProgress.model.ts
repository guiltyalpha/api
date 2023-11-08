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

  findByParams({
    params,
    relations,
    take,
    skip,
  }: {
    params: Partial<ExperienceProgress>;
    relations?: string[];
    take?: number;
    skip?: number;
  }) {
    return getRepository(ExperienceProgress).find({
      where: { ...params },
      take,
      skip,
      relations,
      order: { createdAt: 'DESC' },
    });
  }

  getCountByParams(params: Partial<ExperienceProgress>) {
    return getRepository(ExperienceProgress).count(params);
  }

  deleteByParams(params: { experieceTaskId?: number; investorId?: number; type?: ExperienceTaskType }) {
    const criteria: any = {};

    if (params.experieceTaskId !== undefined) {
      criteria.experieceTaskId = params.experieceTaskId;
    }

    if (params.investorId !== undefined) {
      criteria.investorId = params.investorId;
    }

    if (params.type !== undefined) {
      criteria.type = params.type;
    }

    return getRepository(ExperienceProgress).delete(criteria);
  }

  async getByInvestorAndTypes(investorId: number, types: ExperienceTaskType[]) {
    const taskProgresses = await getRepository(ExperienceProgress)
      .createQueryBuilder('experieceProgress')
      .where('experieceProgress.type IN (:...types)', { types })
      .andWhere('taskProgress.investorId = :investorId', { investorId })
      .getMany();

    return taskProgresses;
  }
}

export const experienceProgressModel = new ExperienceProgressModel();
