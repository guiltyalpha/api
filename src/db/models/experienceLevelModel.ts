import { ExperienceLevel } from '../entity';
import { BaseRepositoryService } from './BaseRepository';

export class ExperienceLevelModel extends BaseRepositoryService<ExperienceLevel> {
  constructor() {
    super(ExperienceLevel);
  }
}

export const experienceLevelModel = new ExperienceLevelModel();
