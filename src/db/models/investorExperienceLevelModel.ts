import { getRepository } from 'typeorm';
import { ExperienceTask, InvestorExperienceLevel } from '../entity';
import { BaseRepositoryService } from './BaseRepository';

export class InvestorExperienceLevelModel extends BaseRepositoryService<InvestorExperienceLevel> {
  constructor() {
    super(InvestorExperienceLevel);
  }

  findByParams(params: { investorId?: number; experienceLevelId?: string }, relations?: string[]) {
    return getRepository(InvestorExperienceLevel).find({
      where: { ...params },
      relations,
    });
  }
}

export const investorExperienceLevelModel = new InvestorExperienceLevelModel();
