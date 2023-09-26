import { getRepository } from 'typeorm';
import { ExperienceTask } from '../entity';

export class ExperienceModel {
  findOneByType(experienceType: string) {
    return getRepository(ExperienceTask).findOne({
      where: { type: experienceType },
    });
  }
}

export const experienceModel = new ExperienceModel();
