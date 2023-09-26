import { getRepository } from 'typeorm';
import { ExperienceTask } from '../entity';
import { BaseRepositoryService } from './BaseRepository';

export class ExperienceModel extends BaseRepositoryService<ExperienceTask> {
  constructor() {
    super(ExperienceTask);
  }

  findOneByType(experienceType: string) {
    return getRepository(ExperienceTask).findOne({
      where: { type: experienceType },
    });
  }
}

export const experienceModel = new ExperienceModel();
