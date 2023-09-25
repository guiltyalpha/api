import { getRepository } from 'typeorm';
import { Experience } from '../../db/entity';
import { createExperienceDto } from '../../db/types/interfaces/ExperienceDto';

export const createExperience = async (experienceDto: createExperienceDto) => {
  const experienceRepository = getRepository(Experience);
  const experience = new Experience();
  experience.name = experienceDto.name;
  experience.points = experienceDto.points;
  experience.type = experienceDto.type;
  experience.body = experienceDto.body;

  return await experienceRepository.save(experience);
};
