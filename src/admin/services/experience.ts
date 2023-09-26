import { getRepository } from 'typeorm';
import { ExperienceTask } from '../../db/entity';
import { createExperienceDto } from '../../db/types/interfaces/ExperienceDto';

export const createExperience = async (experienceDto: createExperienceDto) => {
  const experienceRepository = getRepository(ExperienceTask);
  const experience = new ExperienceTask();
  experience.name = experienceDto.name;
  experience.points = experienceDto.points;
  experience.type = experienceDto.type;
  experience.body = experienceDto.body;

  return await experienceRepository.save(experience);
};
