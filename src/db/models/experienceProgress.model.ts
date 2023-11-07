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

  findByParams(params: { experieceTaskId?: number; investorId?: number; type?: string }, relations?: string[]) {
    return getRepository(ExperienceProgress).find({
      where: { ...params },
      relations,
    });
  }

  async getEarnedExPointsByInvestor(investorId): Promise<number> {
    const result = await getRepository(ExperienceProgress)
      .createQueryBuilder('experienceProgress')
      .select('experienceProgress.investorId', 'investorId')
      .addSelect('SUM(experienceProgress.earnedPoints)', 'totalEarnedPoints')
      .where('experienceProgress.investorId = :investorId', { investorId })
      .groupBy('experienceProgress.investorId')
      .getRawMany();

    return result[0].totalEarnedPoints;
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
